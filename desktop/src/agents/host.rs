//! A long-lived agent session: it takes one prompt after another, asks for permission and
//! answers, and can be interrupted without ending the session.
use std::path::{Path, PathBuf};
use std::time::Duration;

use super::asks::{AskRequest, Verdict};
use super::claude::args::McpServer;
use super::cli::{AgentError, AgentId};
use super::events::HostEvent;
use super::usage::ToolAccess;

pub trait AgentHost: Send + Sync {
    fn prompt(&self, text: &str) -> Result<(), AgentError>;
    fn next_event(&self, timeout: Duration) -> Option<HostEvent>;
    fn respond(&self, request: &AskRequest, verdict: &Verdict) -> Result<(), AgentError>;
    fn interrupt(&self) -> Result<(), AgentError>;
    fn stop(&self);
    fn is_alive(&self) -> bool;
}

#[derive(Debug, Clone, PartialEq)]
pub struct HostKey {
    pub agent: AgentId,
    pub model: Option<String>,
    pub cwd: PathBuf,
    pub access: ToolAccess,
}

pub struct HostConfig<'a> {
    pub key: &'a HostKey,
    pub bin: Option<&'a Path>,
    pub home: &'a Path,
    pub session: Option<&'a str>,
    pub mcp: Option<McpServer<'a>>,
}
