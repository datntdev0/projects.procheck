//! Command lines of Claude Code: one-shot `-p` runs and long-lived hosted sessions that take
//! prompts, permission answers and interrupts on stdin (`--input-format stream-json`).
use std::path::Path;

use crate::agents::usage::ToolAccess;

const STREAM_ARGS: [&str; 5] = ["-p", "--output-format", "stream-json", "--verbose", "--include-partial-messages"];
const PROJECT_TOOLS: &str = "Read,Edit,Write,Glob,Grep,Bash";
const AGENT_TOOLS: &str = "Read,Glob,Grep,Write,Edit,Bash";
const READ_TOOLS: &str = "Read,Glob,Grep";
const ASK_TOOL: &str = "AskUserQuestion";

pub fn oneshot(model: Option<&str>, session_id: Option<&str>, access: ToolAccess, cwd: &Path) -> Vec<String> {
    let mut args: Vec<String> = STREAM_ARGS.map(String::from).into();
    args.extend(oneshot_tools(access, cwd));
    args.extend(common(model, session_id));
    args
}

pub fn hosted(model: Option<&str>, session_id: Option<&str>, access: ToolAccess) -> Vec<String> {
    let mut args: Vec<String> = STREAM_ARGS.map(String::from).into();
    args.extend(["--input-format", "stream-json", "--permission-prompt-tool", "stdio", "--permission-mode", "default"].map(String::from));
    args.extend(hosted_tools(access));
    args.extend(common(model, session_id));
    args
}

fn common(model: Option<&str>, session_id: Option<&str>) -> Vec<String> {
    let mut args = vec!["--strict-mcp-config".to_owned()];
    if let Some(model) = model {
        args.extend(["--model".into(), model.into()]);
    }
    if let Some(session_id) = session_id {
        args.extend(["--resume".into(), session_id.into()]);
    }
    args
}

fn oneshot_tools(access: ToolAccess, cwd: &Path) -> Vec<String> {
    match access {
        ToolAccess::None => vec!["--tools".into(), String::new()],
        ToolAccess::ProjectFiles => ["--tools", PROJECT_TOOLS, "--allowedTools", PROJECT_TOOLS, "--permission-mode", "acceptEdits"]
            .map(String::from)
            .into(),
        // No `acceptEdits`: in a non-interactive run every tool use the rules do not allow is denied,
        // so writes outside `write_dir` fail. The rule is absolute: a relative one follows the shell's
        // `cd`, and `Edit` rules also cover `Write`.
        ToolAccess::Agent { write_dir } => vec![
            "--tools".into(),
            AGENT_TOOLS.into(),
            "--allowedTools".into(),
            format!("Read,Glob,Grep,Bash,Edit({}/{write_dir}/**)", rule_path(cwd)),
        ],
    }
}

fn hosted_tools(access: ToolAccess) -> Vec<String> {
    let tools = match access {
        ToolAccess::None => ASK_TOOL.to_owned(),
        ToolAccess::ProjectFiles | ToolAccess::Agent { .. } => format!("{PROJECT_TOOLS},{ASK_TOOL}"),
    };
    let mut args = vec!["--tools".to_owned(), tools];
    if access != ToolAccess::None {
        args.extend(["--allowedTools".into(), READ_TOOLS.into()]);
    }
    args
}

/// An absolute path in Claude Code's rule syntax: `//` then the POSIX form (`C:\a` → `//c/a`).
fn rule_path(path: &Path) -> String {
    let text = path.display().to_string().replace('\\', "/");
    let text = text.strip_prefix("//?/").unwrap_or(&text).trim_end_matches('/');
    match text.as_bytes() {
        [drive, b':', rest @ ..] if drive.is_ascii_alphabetic() => {
            format!("//{}{}", char::from(drive.to_ascii_lowercase()), String::from_utf8_lossy(rest))
        }
        _ => format!("/{text}"),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const PROJECT_DIR: &str = r"C:\Data\black-creek";

    #[test]
    fn args_resume_the_session_and_disable_tools() {
        let first = oneshot(None, None, ToolAccess::None, Path::new(PROJECT_DIR));
        assert!(first.windows(2).any(|w| w == ["--tools", ""]));
        assert!(!first.contains(&"--permission-mode".to_owned()));
        assert!(!first.contains(&"--resume".to_owned()));
        let next = oneshot(Some("haiku"), Some("ses-1"), ToolAccess::None, Path::new(PROJECT_DIR));
        assert!(next.windows(2).any(|w| w == ["--model", "haiku"]));
        assert!(next.windows(2).any(|w| w == ["--resume", "ses-1"]));
    }

    #[test]
    fn project_chats_may_read_edit_and_run_commands() {
        let args = oneshot(None, None, ToolAccess::ProjectFiles, Path::new(PROJECT_DIR));
        assert!(args.windows(2).any(|w| w == ["--tools", PROJECT_TOOLS]));
        assert!(args.windows(2).any(|w| w == ["--allowedTools", PROJECT_TOOLS]));
        assert!(args.windows(2).any(|w| w == ["--permission-mode", "acceptEdits"]));
    }

    #[test]
    fn artifact_agents_may_run_commands_but_write_only_their_folder() {
        let args = oneshot(None, None, ToolAccess::Agent { write_dir: "artifacts/initial" }, Path::new(PROJECT_DIR));
        assert!(args.windows(2).any(|w| w == ["--tools", AGENT_TOOLS]));
        assert!(args.windows(2).any(|w| w[0] == "--allowedTools"
            && w[1] == "Read,Glob,Grep,Bash,Edit(//c/Data/black-creek/artifacts/initial/**)"));
        assert!(!args.contains(&"--permission-mode".to_owned()));
    }

    #[test]
    fn hosted_sessions_ask_before_edits_and_commands() {
        let args = hosted(Some("sonnet"), Some("ses-1"), ToolAccess::ProjectFiles);
        assert!(args.windows(2).any(|w| w == ["--input-format", "stream-json"]));
        assert!(args.windows(2).any(|w| w == ["--permission-prompt-tool", "stdio"]));
        assert!(args.windows(2).any(|w| w == ["--permission-mode", "default"]));
        assert!(args.windows(2).any(|w| w == ["--tools", "Read,Edit,Write,Glob,Grep,Bash,AskUserQuestion"]));
        assert!(args.windows(2).any(|w| w == ["--allowedTools", READ_TOOLS]));
        assert!(args.windows(2).any(|w| w == ["--resume", "ses-1"]));
    }

    #[test]
    fn hosted_general_chats_may_only_ask_questions() {
        let args = hosted(None, None, ToolAccess::None);
        assert!(args.windows(2).any(|w| w == ["--tools", ASK_TOOL]));
        assert!(!args.contains(&"--allowedTools".to_owned()));
    }

    #[test]
    fn rule_paths_are_absolute_in_posix_form() {
        assert_eq!(rule_path(Path::new(r"C:\Users\me\Data.Procheck\p\")), "//c/Users/me/Data.Procheck/p");
        assert_eq!(rule_path(Path::new(r"\\?\D:\work\p")), "//d/work/p");
        assert_eq!(rule_path(Path::new("/home/me/p")), "//home/me/p");
    }
}
