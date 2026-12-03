//! What an agent reports while it works, the same for every CLI and for one-shot and hosted runs.
use serde_json::Value;

use super::asks::AskRequest;
use super::usage::{ContextUsage, TokenTotals, UsageLimits};

#[derive(Debug, Clone, PartialEq)]
pub struct ToolCall {
    pub id: Option<String>,
    pub name: String,
    pub path: Option<String>,
    pub input: Value,
}

#[derive(Debug, Clone, PartialEq)]
pub enum Signal {
    Session { id: String, model: Option<String> },
    Delta(String),
    Tool(ToolCall),
    ToolResult { id: String, output: String, is_error: bool },
}

#[derive(Debug, Default)]
pub struct TurnOutcome {
    pub session_id: Option<String>,
    pub model: Option<String>,
    pub text: String,
    pub context: Option<ContextUsage>,
    pub totals: TokenTotals,
    pub cost_usd: Option<f64>,
    pub limits: Option<UsageLimits>,
    pub error: Option<String>,
}

#[derive(Debug)]
pub enum HostEvent {
    Ready,
    Stream(Signal),
    Ask(AskRequest),
    TurnEnded(TurnOutcome),
    Exited { stderr: String },
}
