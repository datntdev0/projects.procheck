//! One orchestrated run: a master agent that spawns and steers subagents through Procheck's tools,
//! the workspace it builds in, and what every agent did (kept in the run store and pushed to the UI).
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex, MutexGuard};
use std::thread;

use serde::Serialize;

use crate::agents::AgentError;
use crate::agents::asks::{AskBroker, PendingAsk};
use crate::agents::host::AgentHost;
use crate::agents::usage::now;

use super::agent::{self, AgentSpec, RunAgent};
use super::store::{AgentRecord, AgentState, EventKind, RunEvent, RunRecord, RunStatus, RunStore};

pub const MASTER: &str = "master";

pub trait Workspace: Send + Sync {
    fn worktree(&self) -> PathBuf;
    fn readable(&self) -> Vec<PathBuf>;
    fn verify(&self, task: u32, log_dir: &Path) -> Result<VerifyOutcome, String>;
    fn commit(&self, task: Option<u32>, message: Option<&str>) -> Result<String, String>;
    fn tick(&self, task: u32) -> Result<(), String>;
    fn dod_set(&self, row: usize, passed: bool, evidence: &str) -> Result<(), String>;
    fn task_started(&self, task: u32) -> Result<bool, String>;
    fn start_task(&self, task: u32) -> Result<(), String>;
}

#[derive(Debug, Clone, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct VerifyOutcome {
    pub passed: bool,
    pub exit_code: Option<i32>,
    pub log: String,
    pub tail: String,
}

pub trait HostFactory: Send + Sync {
    fn start(&self, spec: &HostSpec) -> Result<Arc<dyn AgentHost>, AgentError>;
}

pub struct HostSpec {
    pub model: Option<String>,
    pub cwd: PathBuf,
    pub session: Option<String>,
    pub mcp_config: Option<PathBuf>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(tag = "type", rename_all = "camelCase", rename_all_fields = "camelCase")]
pub enum RunNotice {
    Event { run: String, event: RunEvent },
    Ask { run: String, agent: String, ask: PendingAsk },
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AgentAsk {
    pub agent: String,
    pub ask: PendingAsk,
}

pub type Notify = Arc<dyn Fn(RunNotice) + Send + Sync>;

pub struct Run {
    pub id: String,
    pub token: String,
    pub worktree: PathBuf,
    pub readable: Vec<PathBuf>,
    pub store: RunStore,
    pub broker: Arc<AskBroker>,
    pub workspace: Arc<dyn Workspace>,
    factory: Arc<dyn HostFactory>,
    notify: Notify,
    agents: Mutex<Vec<Arc<RunAgent>>>,
    history: Vec<AgentRecord>,
    record: Mutex<RunRecord>,
}

pub struct RunParts {
    pub id: String,
    pub token: String,
    pub record: RunRecord,
    pub store: RunStore,
    pub broker: Arc<AskBroker>,
    pub workspace: Arc<dyn Workspace>,
    pub factory: Arc<dyn HostFactory>,
    pub notify: Notify,
}

impl Run {
    pub fn new(parts: RunParts) -> Self {
        Self {
            worktree: parts.workspace.worktree(),
            readable: parts.workspace.readable(),
            id: parts.id,
            token: parts.token,
            store: parts.store,
            broker: parts.broker,
            workspace: parts.workspace,
            factory: parts.factory,
            notify: parts.notify,
            agents: Mutex::new(Vec::new()),
            history: parts.record.agents.iter().cloned().map(ended).collect(),
            record: Mutex::new(parts.record),
        }
    }

    pub fn owner(&self, agent: &str) -> String {
        format!("run:{}/{agent}", self.id)
    }

    pub fn agent(&self, name: &str) -> Option<Arc<RunAgent>> {
        lock(&self.agents).iter().find(|a| a.name == name).cloned()
    }

    pub fn agents(&self) -> Vec<Arc<RunAgent>> {
        lock(&self.agents).clone()
    }

    pub fn record(&self) -> RunRecord {
        let mut record = lock(&self.record).clone();
        let live: Vec<AgentRecord> = self.agents().iter().map(|a| a.record()).collect();
        let mut agents: Vec<AgentRecord> = self.history.iter().filter(|h| !live.iter().any(|a| a.name == h.name)).cloned().collect();
        agents.extend(live);
        record.agents = agents;
        record
    }

    pub fn status(&self) -> RunStatus {
        lock(&self.record).status
    }

    pub fn pause_requested(&self) -> bool {
        lock(&self.record).pause_after_task
    }

    pub fn set_pause(&self, pause: bool) {
        lock(&self.record).pause_after_task = pause;
        self.save();
    }

    pub fn set_status(&self, status: RunStatus) {
        {
            let mut record = lock(&self.record);
            record.status = status;
            if !matches!(status, RunStatus::Running | RunStatus::Paused) {
                record.ended_at = Some(now());
            }
        }
        self.publish(agent::event(MASTER, EventKind::Run { status }));
        self.save();
    }

    pub fn spawn(self: &Arc<Self>, spec: AgentSpec, mcp_config: Option<PathBuf>, brief: &str) -> Result<Arc<RunAgent>, String> {
        if self.agent(&spec.name).is_some() {
            return Err(format!("an agent named {} already exists in this run", spec.name));
        }
        let host = self
            .factory
            .start(&HostSpec { model: spec.model.clone(), cwd: self.worktree.clone(), session: spec.session.clone(), mcp_config })
            .map_err(|e| e.to_string())?;
        let agent = Arc::new(RunAgent::new(spec, host));
        lock(&self.agents).push(Arc::clone(&agent));
        self.record_event(&agent, EventKind::Spawned { role: agent.role.clone(), owns: agent.owns.clone() });
        let (run, pumped) = (Arc::clone(self), Arc::clone(&agent));
        thread::spawn(move || agent::pump(run, pumped));
        agent.prompt(self, brief, MASTER)?;
        Ok(agent)
    }

    pub fn live_agents(&self) -> Vec<Arc<RunAgent>> {
        self.agents().into_iter().filter(|a| a.name != MASTER && a.state().is_live()).collect()
    }

    pub fn end(&self, status: RunStatus) {
        for agent in self.agents() {
            if agent.state().is_live() {
                agent.stop(self);
            }
        }
        self.set_status(status);
    }

    pub fn record_event(&self, agent: &RunAgent, kind: EventKind) {
        let event = agent::event(&agent.name, kind);
        agent.push_event(event.clone());
        self.publish(event);
    }

    pub fn publish(&self, event: RunEvent) {
        self.store.append(&event);
        (self.notify)(RunNotice::Event { run: self.id.clone(), event });
    }

    pub fn notify_ask(&self, agent: &RunAgent, ask: &PendingAsk) {
        (self.notify)(RunNotice::Ask { run: self.id.clone(), agent: agent.name.clone(), ask: ask.clone() });
    }

    pub fn save(&self) {
        if let Err(e) = self.store.write(&self.record()) {
            log::warn!("could not save run {}: {e}", self.id);
        }
    }

    pub fn pending_asks(&self) -> Vec<AgentAsk> {
        self.agents().iter().filter_map(|a| a.pending_ask().map(|ask| AgentAsk { agent: a.name.clone(), ask })).collect()
    }

    pub fn states(&self, names: &[String]) -> Vec<(String, Option<AgentState>)> {
        names.iter().map(|n| (n.clone(), self.agent(n).map(|a| a.state()))).collect()
    }
}

fn ended(mut agent: AgentRecord) -> AgentRecord {
    if agent.state.is_live() {
        agent.state = AgentState::Exited;
    }
    agent
}

fn lock<T>(mutex: &Mutex<T>) -> MutexGuard<'_, T> {
    mutex.lock().unwrap_or_else(|e| e.into_inner())
}
