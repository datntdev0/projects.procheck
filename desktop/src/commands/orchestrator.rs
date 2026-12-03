//! Runs of the orchestrator: what a run did, and the user's interventions (answer a request, talk
//! to an agent, interrupt it, pause after the current task, stop the run). Everything a running
//! run does reaches the UI as `orchestrator:notice` events.
use std::sync::Arc;

use serde::Serialize;
use tauri::{AppHandle, Emitter, Manager, Runtime};

use super::{CommandError, CommandResult, blocking};
use crate::agents::asks::AskAnswer;
use crate::features::orchestrator::Orchestrator;
use crate::features::orchestrator::run::{AgentAsk, Notify, RunNotice};
use crate::features::orchestrator::store::{RunEvent, RunRecord, RunStatus, RunStore};
use crate::features::projects::artifacts;
use crate::features::projects::registry::ProjectRegistry;

pub const NOTICE_EVENT: &str = "orchestrator:notice";
const ORCHESTRATOR_ERROR: &str = "orchestrator";

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct RunSnapshot {
    record: RunRecord,
    events: Vec<RunEvent>,
    asks: Vec<AgentAsk>,
    live: bool,
}

#[tauri::command]
pub async fn orchestrator_run<R: Runtime>(app: AppHandle<R>, id: String, run: String) -> CommandResult<Option<RunSnapshot>> {
    blocking(move || {
        if let Some(open) = app.state::<Arc<Orchestrator>>().get(&run) {
            let events = open.store.events().map_err(failed)?;
            return Ok(Some(RunSnapshot { record: open.record(), events, asks: open.pending_asks(), live: true }));
        }
        let loaded = artifacts::load(&app.state::<ProjectRegistry>(), &id)?;
        let store = RunStore::new(&loaded.dirs.scaffolding_runs_dir(), &run);
        let Some(mut record) = store.read().map_err(failed)? else {
            return Ok(None);
        };
        if matches!(record.status, RunStatus::Running | RunStatus::Paused) {
            record.status = RunStatus::Interrupted;
        }
        Ok(Some(RunSnapshot { record, events: store.events().map_err(failed)?, asks: Vec::new(), live: false }))
    })
    .await?
}

#[tauri::command]
pub async fn orchestrator_answer<R: Runtime>(app: AppHandle<R>, run: String, agent: String, ask_id: String, answer: AskAnswer) -> CommandResult<bool> {
    blocking(move || app.state::<Arc<Orchestrator>>().answer(&run, &agent, &ask_id, answer).map_err(failed)).await?
}

#[tauri::command]
pub async fn orchestrator_prompt<R: Runtime>(app: AppHandle<R>, run: String, agent: String, text: String) -> CommandResult<()> {
    blocking(move || app.state::<Arc<Orchestrator>>().prompt(&run, &agent, &text).map_err(failed)).await?
}

#[tauri::command]
pub async fn orchestrator_interrupt<R: Runtime>(app: AppHandle<R>, run: String, agent: String) -> CommandResult<()> {
    blocking(move || app.state::<Arc<Orchestrator>>().interrupt(&run, &agent).map_err(failed)).await?
}

#[tauri::command]
pub async fn orchestrator_pause<R: Runtime>(app: AppHandle<R>, run: String, pause: bool) -> CommandResult<()> {
    blocking(move || app.state::<Arc<Orchestrator>>().pause(&run, pause).map_err(failed)).await?
}

#[tauri::command]
pub async fn orchestrator_stop<R: Runtime>(app: AppHandle<R>, run: String) -> CommandResult<()> {
    blocking(move || app.state::<Arc<Orchestrator>>().stop(&run).map_err(failed)).await?
}

pub fn notifier<R: Runtime>(app: &AppHandle<R>) -> Notify {
    let app = app.clone();
    Arc::new(move |notice: RunNotice| {
        if let Err(e) = app.emit(NOTICE_EVENT, notice) {
            log::debug!("orchestrator notice not delivered: {e}");
        }
    })
}

fn failed(e: impl ToString) -> CommandError {
    CommandError::new(ORCHESTRATOR_ERROR, e)
}
