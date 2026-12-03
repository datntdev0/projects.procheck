//! Requests of a run's agents settled without the user: reading in the worktree, editing below the
//! paths the agent owns and running build or test commands are allowed; editing anything else and
//! git commands that change the repository are denied with the reason, so the agent changes course.
//! Everything else goes to the user.
use std::path::{Component, Path, PathBuf};

use serde_json::Value;

const EDIT_TOOLS: [&str; 4] = ["Edit", "Write", "MultiEdit", "NotebookEdit"];
const READ_TOOLS: [&str; 3] = ["Read", "Glob", "Grep"];
const PATH_KEYS: [&str; 3] = ["file_path", "notebook_path", "path"];
const BUILD_COMMANDS: [&str; 17] = [
    "npm", "npx", "pnpm", "yarn", "node", "mvn", "mvnw", "./mvnw", "gradle", "gradlew", "./gradlew", "dotnet", "cargo", "go", "pytest", "tsc", "make",
];
const GIT_WRITES: [&str; 17] = [
    "add", "commit", "push", "pull", "reset", "checkout", "switch", "merge", "rebase", "stash", "tag", "branch", "restore", "clean", "worktree", "cherry-pick", "revert",
];
const CHAINING: [&str; 6] = ["&&", "||", ";", "|", ">", "`"];

pub const READ_REASON: &str = "Reading inside the worktree and the approved documents is allowed";
pub const EDIT_REASON: &str = "Edits below the paths the agent owns are allowed";
pub const BUILD_REASON: &str = "Build and test commands in the worktree are allowed";
pub const GIT_DENIED: &str = "Procheck commits each task for you. Do not run git commands that change the repository.";

#[derive(Debug, Clone, PartialEq)]
pub struct Ruling {
    pub allow: bool,
    pub reason: String,
}

impl Ruling {
    fn allow(reason: &str) -> Self {
        Self { allow: true, reason: reason.to_owned() }
    }

    fn deny(reason: String) -> Self {
        Self { allow: false, reason }
    }
}

pub fn evaluate(worktree: &Path, readable: &[PathBuf], owns: &[String], tool: &str, input: &Value) -> Option<Ruling> {
    let target = PATH_KEYS.iter().find_map(|key| input.get(*key).and_then(Value::as_str));
    if READ_TOOLS.contains(&tool) {
        return target.is_none_or(|t| may_read(worktree, readable, t)).then(|| Ruling::allow(READ_REASON));
    }
    if EDIT_TOOLS.contains(&tool) {
        let inside = target.and_then(|t| relative(worktree, t)).is_some_and(|rel| owns.iter().any(|o| contains(o, &rel)));
        return Some(if inside { Ruling::allow(EDIT_REASON) } else { Ruling::deny(edit_denied(owns)) });
    }
    if tool == "Bash" {
        return input.get("command").and_then(Value::as_str).and_then(command_ruling);
    }
    None
}

pub fn contains(outer: &str, inner: &str) -> bool {
    let outer = normalized(outer);
    let inner = normalized(inner);
    !outer.is_empty() && (outer == inner || outer == "." || inner.starts_with(&format!("{outer}/")))
}

pub fn overlap(a: &[String], b: &[String]) -> Option<String> {
    a.iter().find_map(|x| b.iter().find(|y| contains(x, y) || contains(y, x)).map(|_| x.clone()))
}

fn may_read(worktree: &Path, readable: &[PathBuf], target: &str) -> bool {
    relative(worktree, target).is_some() || (Path::new(target).is_absolute() && readable.iter().any(|dir| relative(dir, target).is_some()))
}

fn command_ruling(command: &str) -> Option<Ruling> {
    let mut words = command.split_whitespace();
    let first = words.next()?.to_lowercase();
    if first == "git" && words.next().is_some_and(|w| GIT_WRITES.contains(&w.to_lowercase().as_str())) {
        return Some(Ruling::deny(GIT_DENIED.to_owned()));
    }
    let chained = CHAINING.iter().any(|c| command.contains(c));
    (BUILD_COMMANDS.contains(&first.as_str()) && !chained).then(|| Ruling::allow(BUILD_REASON))
}

fn edit_denied(owns: &[String]) -> String {
    if owns.is_empty() {
        return "You do not own any path in this run, so you cannot change files. Ask the master or an agent that owns the path.".to_owned();
    }
    format!("You may only change files below: {}. Ask the master if another path must change.", owns.join(", "))
}

fn relative(worktree: &Path, target: &str) -> Option<String> {
    let path = Path::new(target);
    let joined = if path.is_absolute() { path.to_owned() } else { worktree.join(path) };
    let mut parts: Vec<String> = Vec::new();
    for component in joined.components() {
        match component {
            Component::ParentDir => {
                parts.pop()?;
            }
            Component::CurDir => {}
            other => parts.push(other.as_os_str().to_string_lossy().into_owned()),
        }
    }
    let root: Vec<String> = worktree.components().map(|c| c.as_os_str().to_string_lossy().to_lowercase()).collect();
    let lowered: Vec<String> = parts.iter().map(|p| p.to_lowercase()).collect();
    if lowered.len() < root.len() || lowered[..root.len()] != root[..] {
        return None;
    }
    Some(parts[root.len()..].join("/"))
}

fn normalized(path: &str) -> String {
    path.trim().replace('\\', "/").trim_start_matches("./").trim_end_matches('/').to_lowercase()
}

#[cfg(test)]
mod tests {
    use serde_json::json;

    use super::*;

    fn worktree() -> &'static Path {
        Path::new("C:/p/.procheck/worktrees/scaffold")
    }

    fn owns() -> Vec<String> {
        vec!["apps/web/".into()]
    }

    #[test]
    fn edits_are_allowed_below_owned_paths_only() {
        let inside = evaluate(worktree(), &[], &owns(), "Write", &json!({ "file_path": "C:/p/.procheck/worktrees/scaffold/apps/web/index.ts" })).unwrap();
        assert!(inside.allow);
        let relative = evaluate(worktree(), &[], &owns(), "Edit", &json!({ "file_path": "apps/web/../web/a.ts" })).unwrap();
        assert!(relative.allow);
        let outside = evaluate(worktree(), &[], &owns(), "Edit", &json!({ "file_path": "apps/api/main.ts" })).unwrap();
        assert!(!outside.allow && outside.reason.contains("apps/web/"));
        let escape = evaluate(worktree(), &[], &owns(), "Write", &json!({ "file_path": "../../../x.ts" })).unwrap();
        assert!(!escape.allow);
    }

    #[test]
    fn git_writes_are_denied_and_build_commands_allowed() {
        assert!(!evaluate(worktree(), &[], &owns(), "Bash", &json!({ "command": "git commit -m x" })).unwrap().allow);
        assert!(evaluate(worktree(), &[], &owns(), "Bash", &json!({ "command": "pnpm test --filter web" })).unwrap().allow);
        assert_eq!(evaluate(worktree(), &[], &owns(), "Bash", &json!({ "command": "pnpm test && rm -rf /" })), None);
        assert_eq!(evaluate(worktree(), &[], &owns(), "Bash", &json!({ "command": "curl example.com" })), None);
        assert_eq!(evaluate(worktree(), &[], &owns(), "Bash", &json!({ "command": "git status" })), None);
    }

    #[test]
    fn reads_inside_the_worktree_are_allowed_and_outside_go_to_the_user() {
        let docs = [PathBuf::from("C:/p/artifacts/scaffolding")];
        assert!(evaluate(worktree(), &[], &[], "Read", &json!({ "file_path": "README.md" })).unwrap().allow);
        assert!(evaluate(worktree(), &docs, &[], "Read", &json!({ "file_path": "C:/p/artifacts/scaffolding/plan.json" })).unwrap().allow);
        assert_eq!(evaluate(worktree(), &docs, &[], "Read", &json!({ "file_path": "C:/p/sources/secret.md" })), None);
        assert_eq!(evaluate(worktree(), &[], &[], "Read", &json!({ "file_path": "C:/Windows/win.ini" })), None);
        assert_eq!(evaluate(worktree(), &[], &[], "WebFetch", &json!({})), None);
    }

    #[test]
    fn owned_paths_cover_their_subfolders_only() {
        assert!(contains("src/", "src/app.ts"));
        assert!(contains("./src", "SRC/App.ts"));
        assert!(!contains("src", "srcx/app.ts"));
        assert!(contains(".", "anything"));
        assert_eq!(overlap(&["docs/".into()], &["docs/readme.md".into()]).as_deref(), Some("docs/"));
        assert_eq!(overlap(&["docs/".into()], &["src/".into()]), None);
    }
}
