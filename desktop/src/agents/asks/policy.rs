//! Requests settled without asking: reading files inside the project, editing files inside the
//! folder the agent may write to and running commands. Anything else goes to the user.
use std::path::{Component, Path, PathBuf};

use serde_json::Value;

const EDIT_TOOLS: [&str; 4] = ["Edit", "Write", "MultiEdit", "NotebookEdit"];
const READ_TOOLS: [&str; 3] = ["Read", "Glob", "Grep"];
const PATH_KEYS: [&str; 3] = ["file_path", "notebook_path", "path"];
const EDIT_REASON: &str = "Edits inside the project are allowed";
const COMMAND_REASON: &str = "Commands are allowed";
const READ_REASON: &str = "Reading inside the project is allowed";
const GRANT_WORDS: usize = 2;

#[derive(Debug, Clone, PartialEq)]
pub struct Ruling {
    pub allow: bool,
    pub reason: &'static str,
}

#[derive(Debug, Clone, Copy)]
pub struct PolicyDirs<'a> {
    pub read: &'a Path,
    pub write: &'a Path,
}

pub fn evaluate(dirs: Option<PolicyDirs<'_>>, tool: &str, input: &Value) -> Option<Ruling> {
    let dirs = dirs?;
    if tool == "Bash" {
        return Some(Ruling { allow: true, reason: COMMAND_REASON });
    }
    let (root, reason) = if EDIT_TOOLS.contains(&tool) {
        (dirs.write, EDIT_REASON)
    } else if READ_TOOLS.contains(&tool) {
        (dirs.read, READ_REASON)
    } else {
        return None;
    };
    let target = PATH_KEYS.iter().find_map(|key| input.get(*key).and_then(Value::as_str));
    let inside = match target {
        Some(target) => is_inside(dirs.read, root, target),
        None => READ_TOOLS.contains(&tool),
    };
    inside.then_some(Ruling { allow: true, reason })
}

pub fn grant_key(tool: &str, input: &Value) -> String {
    match input.get("command").and_then(Value::as_str) {
        Some(command) if tool == "Bash" => {
            let words: Vec<&str> = command.split_whitespace().take(GRANT_WORDS).collect();
            format!("Bash({})", words.join(" "))
        }
        _ => tool.to_owned(),
    }
}

fn is_inside(base: &Path, root: &Path, target: &str) -> bool {
    let path = Path::new(target);
    let joined = if path.is_absolute() { path.to_owned() } else { base.join(path) };
    let (Some(root), Some(path)) = (normalized(root), normalized(&joined)) else {
        return false;
    };
    path.starts_with(&root) || lowercase(&path).starts_with(lowercase(&root))
}

fn normalized(path: &Path) -> Option<PathBuf> {
    let mut out = PathBuf::new();
    for component in path.components() {
        match component {
            Component::ParentDir => {
                if !out.pop() {
                    return None;
                }
            }
            Component::CurDir => {}
            other => out.push(other),
        }
    }
    Some(out)
}

fn lowercase(path: &Path) -> PathBuf {
    PathBuf::from(path.to_string_lossy().to_lowercase())
}

#[cfg(test)]
mod tests {
    use serde_json::json;

    use super::*;

    const ROOT: &str = r"C:\Work\billing";

    fn project(root: &Path) -> Option<PolicyDirs<'_>> {
        Some(PolicyDirs { read: root, write: root })
    }

    #[test]
    fn edits_inside_the_project_are_allowed() {
        let root = Path::new(ROOT);
        let ruling = evaluate(project(root), "Edit", &json!({ "file_path": r"C:\Work\billing\src\routes.ts" })).unwrap();
        assert!(ruling.allow);
        assert_eq!(ruling.reason, EDIT_REASON);
        assert!(evaluate(project(root), "Write", &json!({ "file_path": r"src\new.ts" })).is_some());
        assert!(evaluate(project(root), "Edit", &json!({ "file_path": r"c:\work\BILLING\a.ts" })).is_some());
    }

    #[test]
    fn an_agent_reads_the_whole_project_but_edits_only_its_folder() {
        let root = Path::new(ROOT);
        let write = root.join("artifacts").join("scaffolding");
        let dirs = Some(PolicyDirs { read: root, write: &write });
        assert!(evaluate(dirs, "Read", &json!({ "file_path": r"sources\brief.md" })).is_some());
        assert!(evaluate(dirs, "Write", &json!({ "file_path": r"artifacts\scaffolding\overview.md" })).is_some());
        assert_eq!(evaluate(dirs, "Write", &json!({ "file_path": r"artifacts\initial\scope\a.md" })), None);
        assert_eq!(evaluate(dirs, "Edit", &json!({ "file_path": r"C:\Work\billing\procheck.json" })), None);
    }

    #[test]
    fn edits_outside_the_project_go_to_the_user() {
        let root = Path::new(ROOT);
        assert_eq!(evaluate(project(root), "Edit", &json!({ "file_path": r"C:\Work\other\a.ts" })), None);
        assert_eq!(evaluate(project(root), "Write", &json!({ "file_path": r"..\..\Windows\x.dll" })), None);
        assert_eq!(evaluate(project(root), "Edit", &json!({})), None);
        assert_eq!(evaluate(None, "Edit", &json!({ "file_path": r"C:\Work\billing\a.ts" })), None);
    }

    #[test]
    fn commands_are_allowed_when_the_agent_has_project_access() {
        assert!(evaluate(project(Path::new(ROOT)), "Bash", &json!({ "command": "pnpm test" })).unwrap().allow);
        assert_eq!(evaluate(None, "Bash", &json!({ "command": "pnpm test" })), None);
    }

    #[test]
    fn command_grants_cover_the_first_two_words() {
        assert_eq!(grant_key("Bash", &json!({ "command": "pnpm  test --filter server" })), "Bash(pnpm test)");
        assert_eq!(grant_key("Bash", &json!({ "command": "ls" })), "Bash(ls)");
        assert_eq!(grant_key("Edit", &json!({ "file_path": "a" })), "Edit");
    }
}
