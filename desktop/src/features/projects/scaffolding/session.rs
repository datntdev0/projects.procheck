//! The agent session of a document stage. It is a chat kept in the project
//! (`.procheck\chats\scaffolding\`), run in the project directory with writes limited to
//! `artifacts\scaffolding\`. The first turn sends the kickoff; later turns carry the user's replies and
//! change requests. A turn that changed the document is committed as a new round; approving the
//! document moves the phase to the next stage.
use std::collections::HashMap;
use std::path::PathBuf;
use std::sync::{Arc, Mutex};

use serde::Serialize;

use super::prompt::{self, KickoffInput};
use super::target::{self, Target};
use super::{environment, plan, preparation};
use super::state::{self, Approval, StageRecord};
use super::{SCAFFOLDING_DIR, ScaffoldingError, Stage, document_version, require_open};
use crate::agents::asks::AskBroker;
use crate::agents::registry::HostRegistry;
use crate::agents::usage::{ToolAccess, now};
use crate::features::chats::runner::{self, ChatEvent, ChatRuns, TurnContext, TurnResult};
use crate::features::chats::store::ChatStore;
use crate::features::chats::{ChatMessage, MessageStatus};
use crate::features::projects::artifacts::history;
use crate::features::projects::artifacts::{self, Loaded};
use crate::features::projects::customization::ScaffoldingCustomization;
use crate::features::projects::layout::ProjectDirectories;
use crate::features::projects::registry::ProjectRegistry;
use crate::features::settings::AgentSettings;
use crate::infra::storage::StorageResult;

const STATE_FILE: &str = ".procheck/scaffolding.json";

/// The session stores of the open projects, one per project directory, so every command of a
/// project writes through the same store.
#[derive(Default)]
pub struct SessionStores {
    stores: Mutex<HashMap<PathBuf, Arc<ChatStore>>>,
}

impl SessionStores {
    pub fn open(&self, dirs: &ProjectDirectories) -> StorageResult<Arc<ChatStore>> {
        let mut stores = self.stores.lock().unwrap_or_else(|e| e.into_inner());
        let dir = dirs.scaffolding_sessions_dir();
        if let Some(store) = stores.get(&dir) {
            return Ok(Arc::clone(store));
        }
        let store = Arc::new(ChatStore::open(dir.clone())?);
        stores.insert(dir, Arc::clone(&store));
        Ok(store)
    }
}

/// What a stage session needs from the application.
pub struct StageContext<'a> {
    pub registry: &'a ProjectRegistry,
    pub stores: &'a SessionStores,
    pub runs: &'a ChatRuns,
    pub hosts: &'a HostRegistry,
    pub asks: &'a AskBroker,
    pub claude: AgentSettings,
    pub codex: AgentSettings,
    pub cli_dir: PathBuf,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct StageDocument {
    pub path: String,
    pub content: String,
    pub version: u32,
    pub modified_at: Option<String>,
}

/// Opens the session of a document stage with the inputs the user chose.
pub fn start(ctx: &StageContext<'_>, project_id: &str, stage: Stage, chosen: &[String], notes: Option<&str>) -> Result<(), ScaffoldingError> {
    let loaded = open_stage(ctx.registry, project_id, stage)?;
    if state::read(&loaded.dirs)?.record(stage).session.is_some() {
        return Err(ScaffoldingError::InvalidStage);
    }
    if stage == Stage::Plan && !state::read(&loaded.dirs)?.target.as_ref().is_some_and(target::worktree_ready) {
        return Err(ScaffoldingError::NoTarget);
    }
    let candidates = super::inputs::candidates(&loaded)?;
    let inputs = super::inputs::choose(&candidates, chosen, stage == Stage::Design).ok_or(ScaffoldingError::InvalidInputs)?;
    let settings = loaded.settings.as_ref().ok_or(artifacts::ArtifactsError::NotReady)?;
    let store = ctx.stores.open(&loaded.dirs)?;
    let chat = store.create(settings.cli, settings.model.clone(), Some(project_id.to_owned()))?;
    store.update(&chat.id, |c| c.title = format!("scaffolding/{}", stage.key()))?;
    state::update_record(&loaded.dirs, stage, |record| {
        record.session = Some(chat.id.clone());
        record.inputs = inputs;
        record.notes = notes.map(str::trim).filter(|n| !n.is_empty()).map(str::to_owned);
    })?;
    history::ensure(&loaded.dirs)?;
    history::commit(&loaded.dirs, &[STATE_FILE], &format!("scaffolding/{}: inputs", stage.key()), &[("Procheck-By", "user")])?;
    log::info!("scaffolding {}: session {} opened for project {project_id}", stage.key(), chat.id);
    Ok(())
}

/// One turn of the stage session: the kickoff when `text` is `None`, else the user's message.
pub fn send(
    ctx: &StageContext<'_>,
    project_id: &str,
    stage: Stage,
    text: Option<&str>,
    emit: &mut dyn FnMut(ChatEvent),
) -> Result<TurnResult, ScaffoldingError> {
    let loaded = open_stage(ctx.registry, project_id, stage)?;
    let state = state::read(&loaded.dirs)?;
    let record = state.record(stage);
    let session = record.session.clone().ok_or(ScaffoldingError::InvalidStage)?;
    let store = ctx.stores.open(&loaded.dirs)?;
    let message = match text {
        Some(text) => text.to_owned(),
        None if store.get(&session)?.message_count == 0 => kickoff(&loaded, stage, &record, state.target.as_ref())?,
        None => return Err(ScaffoldingError::InvalidStage),
    };

    commit_user_edits(&loaded.dirs, stage)?;

    let turn = TurnContext {
        store: &store,
        runs: ctx.runs,
        hosts: ctx.hosts,
        asks: ctx.asks,
        claude: ctx.claude.clone(),
        codex: ctx.codex.clone(),
        cli_dir: ctx.cli_dir.clone(),
        cwd: loaded.dirs.root.clone(),
        access: ToolAccess::Agent { write_dir: SCAFFOLDING_DIR },
        bin: None,
    };
    let result = runner::send(&turn, &session, &message, emit)?;
    if result.message.status == MessageStatus::Complete {
        record_round(&loaded, stage, &result)?;
    }
    Ok(result)
}

pub fn messages(ctx: &StageContext<'_>, project_id: &str, stage: Stage) -> Result<Vec<ChatMessage>, ScaffoldingError> {
    let loaded = artifacts::load(ctx.registry, project_id)?;
    let Some(session) = state::read(&loaded.dirs)?.record(stage).session else {
        return Ok(Vec::new());
    };
    Ok(ctx.stores.open(&loaded.dirs)?.messages(&session)?)
}

pub fn document(registry: &ProjectRegistry, project_id: &str, stage: Stage) -> Result<StageDocument, ScaffoldingError> {
    let loaded = artifacts::load(registry, project_id)?;
    let path = stage.document_path().ok_or(ScaffoldingError::InvalidStage)?;
    let file = loaded.dirs.root.join(&path);
    let content = std::fs::read_to_string(&file).map_err(|_| artifacts::ArtifactsError::NotFound)?;
    let version = document_version(&loaded, &path);
    let modified_at = crate::features::projects::sources::modified_at(&file).ok();
    Ok(StageDocument { path, content, version, modified_at })
}

/// Approves the stage's document; when the phase is at this stage it moves to the next one.
pub fn approve(registry: &ProjectRegistry, project_id: &str, stage: Stage, running: &[String]) -> Result<(), ScaffoldingError> {
    let loaded = open_stage(registry, project_id, stage)?;
    let record = state::read(&loaded.dirs)?.record(stage);
    if record.session.as_ref().is_some_and(|s| running.contains(s)) {
        return Err(ScaffoldingError::Busy);
    }
    let path = stage.document_path().ok_or(ScaffoldingError::InvalidStage)?;
    if record.session.is_none() || !loaded.dirs.root.join(&path).is_file() {
        return Err(ScaffoldingError::InvalidStage);
    }
    commit_user_edits(&loaded.dirs, stage)?;
    if stage == Stage::Plan {
        require_plan_ready(&loaded)?;
    }
    let commit = history::head(&loaded.dirs).map(|h| history::short(&h).to_owned());
    state::update(&loaded.dirs, |state| {
        state.stages.entry(stage).or_default().approved = Some(Approval { at: now(), commit });
        if state.stage == stage {
            state.stage = stage.next();
        }
    })?;
    history::commit(&loaded.dirs, &[STATE_FILE], &format!("scaffolding/{}: approved", stage.key()), &[("Procheck-By", "user"), ("Procheck-Stage", stage.key())])?;
    log::info!("scaffolding {}: approved for project {project_id}", stage.key());
    Ok(())
}

/// A ready project whose phase is open, at or past `stage`, and `stage` is a document stage.
fn open_stage(registry: &ProjectRegistry, project_id: &str, stage: Stage) -> Result<Loaded, ScaffoldingError> {
    let loaded = artifacts::load(registry, project_id)?;
    require_open(&loaded)?;
    if stage.document().is_none() {
        return Err(ScaffoldingError::InvalidStage);
    }
    if state::read(&loaded.dirs)?.stage < stage {
        return Err(ScaffoldingError::Locked);
    }
    Ok(loaded)
}

fn kickoff(loaded: &Loaded, stage: Stage, record: &StageRecord, target: Option<&Target>) -> Result<String, ScaffoldingError> {
    let language = loaded.manifest.document_language.ok_or(artifacts::ArtifactsError::NotSupported)?;
    let phase = scaffolding_customization(loaded)?;
    let previous: Vec<String> = super::STAGES[..stage.index()]
        .iter()
        .filter_map(|s| s.document_path())
        .filter(|path| loaded.dirs.root.join(path).is_file())
        .collect();
    Ok(prompt::kickoff(&KickoffInput {
        language,
        project: &loaded.manifest.name,
        client: loaded.manifest.client.as_deref(),
        phase,
        stage,
        inputs: &record.inputs,
        notes: record.notes.as_deref(),
        previous: &previous,
        target,
    }))
}

pub(super) fn scaffolding_customization(loaded: &Loaded) -> Result<&ScaffoldingCustomization, ScaffoldingError> {
    loaded
        .settings
        .as_ref()
        .and_then(|s| s.customization.as_ref())
        .and_then(|c| c.phases.scaffolding.as_ref())
        .ok_or(ScaffoldingError::Artifacts(artifacts::ArtifactsError::NotSupported))
}

/// Commits the document as a new round when the turn changed it; a new round needs a new approval.
fn record_round(loaded: &Loaded, stage: Stage, result: &TurnResult) -> Result<(), ScaffoldingError> {
    let changed = history::status(&loaded.dirs, &[SCAFFOLDING_DIR])?;
    if changed.is_empty() {
        return Ok(());
    }
    let round = state::update_record(&loaded.dirs, stage, |record| {
        record.rounds += 1;
        record.approved = None;
        record.rounds
    })?;
    let cli = result.chat.agent.key();
    let model = result.chat.model.clone().unwrap_or_else(|| "default".into());
    let round_text = round.to_string();
    let subject = format!("scaffolding/{}: {cli} · {model} · round {round}", stage.key());
    let trailers = [
        ("Procheck-By", "agent"),
        ("Procheck-Stage", stage.key()),
        ("Procheck-Round", round_text.as_str()),
        ("Procheck-Cli", cli),
        ("Procheck-Model", model.as_str()),
    ];
    if stage == Stage::Plan {
        preparation::store_environment(loaded)?;
    }
    history::commit(&loaded.dirs, &[SCAFFOLDING_DIR, STATE_FILE], &subject, &trailers)?;
    log::info!("scaffolding {}: round {round} committed", stage.key());
    Ok(())
}

/// The plan can be approved: its file has no issues, every tool is there and the worktree exists.
pub(super) fn require_plan_ready(loaded: &Loaded) -> Result<(), ScaffoldingError> {
    let plan = super::read_plan(loaded)?.ok_or(ScaffoldingError::PlanInvalid)?;
    if !plan::validate(&plan).is_empty() {
        return Err(ScaffoldingError::PlanInvalid);
    }
    if !state::read(&loaded.dirs)?.target.as_ref().is_some_and(target::worktree_ready) {
        return Err(ScaffoldingError::NoTarget);
    }
    if !environment::ready(&preparation::current_environment(loaded)?) {
        return Err(ScaffoldingError::EnvironmentNotReady);
    }
    Ok(())
}

/// Hand edits of the stage's documents are the user's: committed before the agent or an approval.
fn commit_user_edits(dirs: &ProjectDirectories, stage: Stage) -> Result<(), ScaffoldingError> {
    history::ensure(dirs)?;
    history::commit(dirs, &[SCAFFOLDING_DIR], &format!("scaffolding/{}: edits by the user", stage.key()), &[("Procheck-By", "user")])?;
    Ok(())
}
