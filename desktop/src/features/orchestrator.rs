//! Runs of a master agent that builds with subagents (Scaffolding ▸ Build). The master steers the
//! subagents through Procheck's MCP tools; their permission requests are settled by the `owns`
//! policy or by the user, never by the master.
pub mod agent;
pub mod bridge;
pub mod hosts;
pub mod mcp;
pub mod owns;
pub mod run;
pub mod store;
pub mod tools;

#[cfg(test)]
mod tests;

use std::collections::HashMap;
use std::net::SocketAddr;
use std::path::PathBuf;
use std::sync::{Arc, Mutex, MutexGuard};

use crate::agents::asks::{AskAnswer, AskBroker};
use crate::agents::usage::now;
use crate::infra::storage::json_file;

use agent::AgentSpec;
use run::{HostFactory, MASTER, Notify, Run, RunParts, Workspace};
use store::{AgentState, RunRecord, RunStatus, RunStore};

const USER: &str = "user";
const MASTER_ROLE: &str = "master";

pub struct Launch {
    pub runs_dir: PathBuf,
    pub stage: String,
    pub workspace: Arc<dyn Workspace>,
    pub factory: Arc<dyn HostFactory>,
    pub notify: Notify,
    pub model: Option<String>,
    pub kickoff: String,
    pub resume: Option<String>,
}

#[derive(Default)]
pub struct Orchestrator {
    runs: Mutex<HashMap<String, Arc<Run>>>,
    bridge: Mutex<Option<SocketAddr>>,
    broker: Arc<AskBroker>,
}

impl Orchestrator {
    pub fn get(&self, id: &str) -> Option<Arc<Run>> {
        lock(&self.runs).get(id).cloned()
    }

    pub fn active_in(&self, worktree: &std::path::Path) -> Option<Arc<Run>> {
        lock(&self.runs)
            .values()
            .find(|r| r.worktree == worktree && matches!(r.status(), RunStatus::Running | RunStatus::Paused))
            .cloned()
    }

    pub fn launch(self: &Arc<Self>, launch: Launch) -> Result<Arc<Run>, String> {
        let worktree = launch.workspace.worktree();
        if self.active_in(&worktree).is_some() {
            return Err("a run is already building in this worktree".into());
        }
        let (record, session) = match &launch.resume {
            Some(id) => resumed(&launch.runs_dir, id)?,
            None => (fresh(&launch.stage, &worktree), None),
        };
        let addr = self.bridge().map_err(|e| format!("could not open the orchestrator bridge: {e}"))?;
        let id = record.id.clone();
        let token = uuid::Uuid::new_v4().simple().to_string();
        let store = RunStore::new(&launch.runs_dir, &id);
        let exe = std::env::current_exe().map_err(|e| e.to_string())?;
        json_file::write(&store.mcp_file(), &mcp::config(&exe, &id, &addr.to_string(), &token)).map_err(|e| e.to_string())?;
        let parts = RunParts {
            id: id.clone(),
            token,
            record,
            store,
            broker: Arc::clone(&self.broker),
            workspace: launch.workspace,
            factory: launch.factory,
            notify: launch.notify,
        };
        let run = Arc::new(Run::new(parts));
        lock(&self.runs).insert(id, Arc::clone(&run));
        run.save();
        let master = AgentSpec { name: MASTER.into(), role: MASTER_ROLE.into(), model: launch.model, owns: Vec::new(), task: None, session };
        let mcp_file = run.store.mcp_file();
        if let Err(e) = run.spawn(master, Some(mcp_file), &launch.kickoff) {
            run.end(RunStatus::Stopped);
            return Err(e);
        }
        Ok(run)
    }

    pub fn finish(&self, run_id: &str) {
        if let Some(run) = self.get(run_id).filter(|r| matches!(r.status(), RunStatus::Running | RunStatus::Paused)) {
            run.end(RunStatus::Done);
        }
    }

    pub fn answer(&self, run_id: &str, agent: &str, ask_id: &str, answer: AskAnswer) -> Result<bool, String> {
        let run = self.require(run_id)?;
        let answered = self.broker.answer(&run.owner(agent), ask_id, answer);
        if let Some(asking) = run.agent(agent).filter(|a| answered && a.state() == AgentState::Asking) {
            asking.set_state(&run, AgentState::Working);
        }
        Ok(answered)
    }

    pub fn prompt(&self, run_id: &str, agent: &str, text: &str) -> Result<(), String> {
        let run = self.require(run_id)?;
        let agent = run.agent(agent).ok_or_else(|| format!("no agent named {agent} in this run"))?;
        agent.prompt(&run, text, USER)
    }

    pub fn interrupt(&self, run_id: &str, agent: &str) -> Result<(), String> {
        let run = self.require(run_id)?;
        let agent = run.agent(agent).ok_or_else(|| format!("no agent named {agent} in this run"))?;
        agent.host.interrupt().map_err(|e| e.to_string())
    }

    pub fn pause(&self, run_id: &str, pause: bool) -> Result<(), String> {
        let run = self.require(run_id)?;
        run.set_pause(pause);
        if !pause && run.status() == RunStatus::Paused {
            run.set_status(RunStatus::Running);
        }
        Ok(())
    }

    pub fn stop(&self, run_id: &str) -> Result<(), String> {
        self.require(run_id)?.end(RunStatus::Stopped);
        Ok(())
    }

    pub fn shutdown(&self) {
        let runs: Vec<Arc<Run>> = lock(&self.runs).values().cloned().collect();
        for run in runs.iter().filter(|r| matches!(r.status(), RunStatus::Running | RunStatus::Paused)) {
            run.end(RunStatus::Interrupted);
        }
    }

    fn require(&self, run_id: &str) -> Result<Arc<Run>, String> {
        self.get(run_id).ok_or_else(|| format!("no run {run_id} is open"))
    }

    fn bridge(self: &Arc<Self>) -> std::io::Result<SocketAddr> {
        let mut bridge = lock(&self.bridge);
        if let Some(addr) = *bridge {
            return Ok(addr);
        }
        let addr = bridge::start(Arc::clone(self))?;
        *bridge = Some(addr);
        Ok(addr)
    }
}

fn fresh(stage: &str, worktree: &std::path::Path) -> RunRecord {
    RunRecord {
        id: run_id(),
        stage: stage.to_owned(),
        worktree: worktree.display().to_string(),
        status: RunStatus::Running,
        pause_after_task: false,
        agents: Vec::new(),
        started_at: now(),
        ended_at: None,
    }
}

fn resumed(runs_dir: &std::path::Path, id: &str) -> Result<(RunRecord, Option<String>), String> {
    let mut record = RunStore::new(runs_dir, id).read().map_err(|e| e.to_string())?.ok_or_else(|| format!("no run {id} to resume"))?;
    if record.status == RunStatus::Done {
        return Err("the run is already done".into());
    }
    let session = record.agents.iter().find(|a| a.name == MASTER).and_then(|a| a.session_id.clone());
    record.status = RunStatus::Running;
    record.pause_after_task = false;
    record.ended_at = None;
    Ok((record, session))
}

fn run_id() -> String {
    let stamp = chrono::Local::now().format("%Y%m%d-%H%M%S");
    let suffix = uuid::Uuid::new_v4().simple().to_string();
    format!("{stamp}-{}", &suffix[..6])
}

fn lock<T>(mutex: &Mutex<T>) -> MutexGuard<'_, T> {
    mutex.lock().unwrap_or_else(|e| e.into_inner())
}
