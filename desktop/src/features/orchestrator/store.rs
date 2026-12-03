//! `.procheck\runs\<run id>\`: `run.json` (the run and its agents), `events.jsonl` (what every
//! agent did, appended as it happens) and `mcp.json` (how the master reaches Procheck's tools).
use std::fs::{self, OpenOptions};
use std::io::{ErrorKind, Write};
use std::path::{Path, PathBuf};

use serde::{Deserialize, Serialize};

use crate::infra::storage::{StorageResult, json_file};

const RUN_FILE: &str = "run.json";
const EVENTS_FILE: &str = "events.jsonl";
const MCP_FILE: &str = "mcp.json";
const ASKS_FILE: &str = "asks.jsonl";
const VERIFY_DIR: &str = "verify";

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum RunStatus {
    Running,
    Paused,
    Interrupted,
    Stopped,
    Done,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum AgentState {
    Starting,
    Working,
    Asking,
    Idle,
    Done,
    Exited,
}

impl AgentState {
    pub fn is_live(self) -> bool {
        !matches!(self, Self::Done | Self::Exited)
    }

    pub fn is_settled(self) -> bool {
        !matches!(self, Self::Starting | Self::Working)
    }
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AgentRecord {
    pub name: String,
    pub role: String,
    pub model: Option<String>,
    pub owns: Vec<String>,
    pub task: Option<u32>,
    pub state: AgentState,
    pub session_id: Option<String>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RunRecord {
    pub id: String,
    pub stage: String,
    pub worktree: String,
    pub status: RunStatus,
    #[serde(default)]
    pub pause_after_task: bool,
    pub agents: Vec<AgentRecord>,
    pub started_at: String,
    pub ended_at: Option<String>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(tag = "type", rename_all = "camelCase", rename_all_fields = "camelCase")]
pub enum EventKind {
    Spawned { role: String, owns: Vec<String> },
    State { state: AgentState },
    Prompt { text: String, by: String },
    Tool { name: String, path: Option<String> },
    ToolResult { is_error: bool },
    Ask { ask_id: Option<String>, tool: String, allowed: bool, by: String, reason: Option<String> },
    TurnEnded { text: String, error: Option<String> },
    Verify { task: u32, passed: bool, log: String },
    Commit { task: Option<u32>, sha: String },
    Tick { task: u32 },
    Dod { row: usize, result: String },
    Run { status: RunStatus },
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RunEvent {
    pub at: String,
    pub agent: String,
    #[serde(flatten)]
    pub kind: EventKind,
}

#[derive(Debug, Clone)]
pub struct RunStore {
    dir: PathBuf,
}

impl RunStore {
    pub fn new(runs_dir: &Path, run_id: &str) -> Self {
        Self { dir: runs_dir.join(run_id) }
    }

    pub fn mcp_file(&self) -> PathBuf {
        self.dir.join(MCP_FILE)
    }

    pub fn asks_file(&self) -> PathBuf {
        self.dir.join(ASKS_FILE)
    }

    pub fn verify_dir(&self) -> PathBuf {
        self.dir.join(VERIFY_DIR)
    }

    pub fn read(&self) -> StorageResult<Option<RunRecord>> {
        json_file::read(&self.dir.join(RUN_FILE))
    }

    pub fn write(&self, record: &RunRecord) -> StorageResult<()> {
        fs::create_dir_all(&self.dir)?;
        json_file::write(&self.dir.join(RUN_FILE), record)
    }

    pub fn append(&self, event: &RunEvent) {
        let result = fs::create_dir_all(&self.dir).and_then(|()| {
            let mut file = OpenOptions::new().create(true).append(true).open(self.dir.join(EVENTS_FILE))?;
            let line = serde_json::to_string(event).map_err(std::io::Error::other)?;
            writeln!(file, "{line}")
        });
        if let Err(e) = result {
            log::warn!("could not record an event of run {}: {e}", self.dir.display());
        }
    }

    pub fn events(&self) -> StorageResult<Vec<RunEvent>> {
        let text = match fs::read_to_string(self.dir.join(EVENTS_FILE)) {
            Ok(text) => text,
            Err(e) if e.kind() == ErrorKind::NotFound => return Ok(Vec::new()),
            Err(e) => return Err(e.into()),
        };
        Ok(text.lines().filter_map(|l| serde_json::from_str(l).ok()).collect())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn runs_and_their_events_round_trip() {
        let dir = std::env::temp_dir().join(format!("procheck-runs-{}", std::process::id()));
        let _ = fs::remove_dir_all(&dir);
        let store = RunStore::new(&dir, "run-1");
        let record = RunRecord {
            id: "run-1".into(),
            stage: "build".into(),
            worktree: "w".into(),
            status: RunStatus::Running,
            pause_after_task: false,
            agents: Vec::new(),
            started_at: "2026-12-03T10:00:00+07:00".into(),
            ended_at: None,
        };
        store.write(&record).unwrap();
        store.append(&RunEvent { at: "t".into(), agent: "master".into(), kind: EventKind::Tick { task: 1 } });
        assert_eq!(store.read().unwrap(), Some(record));
        assert_eq!(store.events().unwrap()[0].kind, EventKind::Tick { task: 1 });
        fs::remove_dir_all(&dir).unwrap();
    }
}
