//! What a CLI reports about a turn and its account: tokens, context window, usage limits, errors.
use serde::{Deserialize, Serialize};

use super::cli::AgentId;

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TurnError {
    pub code: String,
    pub message: String,
}

#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct ContextUsage {
    pub cache_read: u64,
    pub new_input: u64,
    pub output: u64,
    pub window: Option<u64>,
    pub at: Option<String>,
}

#[derive(Debug, Clone, Copy, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct TokenTotals {
    pub input: u64,
    pub output: u64,
    pub cache_read: u64,
}

impl TokenTotals {
    pub fn add(&mut self, other: TokenTotals) {
        self.input += other.input;
        self.output += other.output;
        self.cache_read += other.cache_read;
    }
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UsageLimits {
    pub agent: AgentId,
    pub plan: Option<String>,
    pub at: String,
    pub windows: Vec<LimitWindow>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LimitWindow {
    pub kind: LimitKind,
    pub used_percent: f64,
    pub resets_at: Option<String>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum LimitKind {
    FiveHour,
    Weekly,
    Monthly,
    Other,
}

impl LimitKind {
    pub fn from_minutes(minutes: u64) -> Self {
        match minutes {
            300 => Self::FiveHour,
            10_080 => Self::Weekly,
            43_200 => Self::Monthly,
            _ => Self::Other,
        }
    }
}

/// What the CLI may do during a turn.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ToolAccess {
    None,
    ProjectFiles,
    /// An artifact agent: reads the whole project and writes only below `write_dir` (relative to
    /// the project directory, forward slashes). No shell and no web.
    Agent { write_dir: &'static str },
}

pub fn now() -> String {
    chrono::Local::now().to_rfc3339_opts(chrono::SecondsFormat::Secs, false)
}

pub fn from_epoch_seconds(seconds: i64) -> Option<String> {
    chrono::DateTime::from_timestamp(seconds, 0)
        .map(|t| t.with_timezone(&chrono::Local).to_rfc3339_opts(chrono::SecondsFormat::Secs, false))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn limit_kinds_follow_the_window_length() {
        assert_eq!(LimitKind::from_minutes(300), LimitKind::FiveHour);
        assert_eq!(LimitKind::from_minutes(10_080), LimitKind::Weekly);
        assert_eq!(LimitKind::from_minutes(43_200), LimitKind::Monthly);
        assert_eq!(LimitKind::from_minutes(60), LimitKind::Other);
    }
}
