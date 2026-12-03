//! One CLI invocation that answers one prompt and exits: Codex chats and artifact generation.
//! Chats with Claude Code run in a long-lived session instead (`agents::claude::host`).
use std::path::Path;
use std::sync::Arc;

use super::cli::{self, AgentError, AgentId};
use super::events::{Signal, TurnOutcome};
use super::usage::{ToolAccess, TurnError};
use super::{claude, codex};
use crate::infra::process::{self, KillSwitch, StreamingChild};

pub struct CliRun<'a> {
    pub agent: AgentId,
    pub bin: Option<&'a Path>,
    pub home: &'a Path,
    pub cwd: &'a Path,
    pub model: Option<&'a str>,
    pub session: Option<&'a str>,
    pub access: ToolAccess,
    pub prompt: &'a str,
    pub require_text: bool,
}

pub struct Execution {
    pub outcome: TurnOutcome,
    pub killed: bool,
    pub failure: Option<TurnError>,
}

impl Execution {
    pub fn failed(error: AgentError) -> Self {
        Self {
            outcome: TurnOutcome::default(),
            killed: false,
            failure: Some(turn_error(&error)),
        }
    }
}

enum Parser {
    Claude(claude::stream::ClaudeTurn),
    Codex(codex::exec::CodexTurn),
}

impl Parser {
    fn for_agent(agent: AgentId) -> Self {
        match agent {
            AgentId::Claude => Self::Claude(Default::default()),
            AgentId::Codex => Self::Codex(Default::default()),
        }
    }

    fn feed(&mut self, line: &str) -> Vec<Signal> {
        match self {
            Self::Claude(turn) => turn.feed(line),
            Self::Codex(turn) => {
                let signal = turn.feed(line);
                signal.into_iter().chain(turn.take_tools()).collect()
            }
        }
    }

    fn finish(self, home: &Path) -> TurnOutcome {
        match self {
            Self::Claude(turn) => turn.finish(),
            Self::Codex(turn) => {
                let mut outcome = turn.finish();
                codex::exec::apply_rollout(&mut outcome, home);
                outcome
            }
        }
    }
}

/// Runs the CLI once, streaming what it does to `emit`. `attach` receives the kill switch as soon
/// as the process runs, so the caller can stop it.
pub fn run_cli(run: &CliRun<'_>, attach: &mut dyn FnMut(Arc<KillSwitch>), emit: &mut dyn FnMut(Signal)) -> Execution {
    let bin = match run.bin.map(Path::to_owned).map_or_else(|| cli::require_binary(run.agent), Ok) {
        Ok(bin) => bin,
        Err(e) => return Execution::failed(e),
    };
    let launch = match cli::launch(run.agent, run.home, Some(run.cwd)) {
        Ok(launch) => launch,
        Err(e) => return Execution::failed(e),
    };
    let args = match run.agent {
        AgentId::Claude => claude::args::oneshot(run.model, run.session, run.access, run.cwd),
        AgentId::Codex => codex::exec::args(run.model, run.session, run.access),
    };
    let child = match process::spawn_streaming(&bin, &args, &launch, run.prompt) {
        Ok(child) => child,
        Err(e) => return Execution::failed(e.into()),
    };
    attach(child.kill_switch());
    stream(child, run, emit)
}

fn stream(mut child: StreamingChild, run: &CliRun<'_>, emit: &mut dyn FnMut(Signal)) -> Execution {
    let mut parser = Parser::for_agent(run.agent);
    while let Some(line) = child.next_line() {
        parser.feed(&line).into_iter().for_each(&mut *emit);
    }
    let end = child.finish();
    let outcome = parser.finish(run.home);
    let (killed, failure) = match end {
        Err(e) => (false, Some(turn_error(&e.into()))),
        Ok(end) if end.killed => (true, None),
        Ok(end) => (false, failure_of(&outcome, end.status.success(), &end.stderr, run.require_text)),
    };
    Execution { outcome, killed, failure }
}

pub fn failure_of(outcome: &TurnOutcome, success: bool, stderr: &str, require_text: bool) -> Option<TurnError> {
    if let Some(error) = &outcome.error {
        return Some(classify(error));
    }
    if success && (!require_text || !outcome.text.trim().is_empty()) {
        return None;
    }
    let reason = stderr
        .lines()
        .rev()
        .map(str::trim)
        .find(|l| !l.is_empty())
        .map(str::to_owned)
        .unwrap_or_else(|| "the CLI returned no answer".into());
    Some(classify(&reason))
}

pub fn classify(reason: &str) -> TurnError {
    let error = if cli::looks_signed_out(reason) {
        AgentError::SignedOut
    } else {
        AgentError::Failed(reason.to_owned())
    };
    turn_error(&error)
}

pub fn turn_error(error: &AgentError) -> TurnError {
    TurnError {
        code: error.code().to_owned(),
        message: error.to_string(),
    }
}
