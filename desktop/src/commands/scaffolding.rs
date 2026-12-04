//! The Scaffolding phase page: its stage, whether the Initial phase has opened it, and the agent
//! sessions of its document stages. A turn streams its events over a channel and resolves with the
//! recorded answer; stopping it and answering its requests go through `chats_stop` / `chats_answer`
//! with the session id.
use std::path::Path;
use std::sync::Arc;

use tauri::ipc::Channel;
use tauri::{AppHandle, Manager, Runtime};

use super::{CommandError, CommandResult, blocking};
use super::orchestrator::notifier;
use super::projects::open_in_vscode;
use crate::agents::asks::AskBroker;
use crate::agents::cli::AgentId;
use crate::features::orchestrator::Orchestrator;
use crate::features::orchestrator::hosts::ClaudeFactory;
use crate::features::projects::scaffolding::build::{self, BuildContext};
use crate::agents::registry::HostRegistry;
use crate::container::AppDirectories;
use crate::features::chats::ChatMessage;
use crate::features::chats::runner::{ChatEvent, ChatRuns, TurnResult};
use crate::features::projects::registry::ProjectRegistry;
use crate::features::projects::scaffolding::preparation;
use crate::features::projects::terminal;
use crate::features::projects::scaffolding::session::{self, SessionStores, StageContext, StageDocument};
use crate::features::projects::scaffolding::{self, ScaffoldingError, ScaffoldingView, Stage};
use crate::features::settings::SettingsStore;

impl From<ScaffoldingError> for CommandError {
    fn from(e: ScaffoldingError) -> Self {
        CommandError::new(e.code(), e)
    }
}

#[tauri::command]
pub async fn projects_scaffolding_get<R: Runtime>(app: AppHandle<R>, id: String) -> CommandResult<ScaffoldingView> {
    blocking(move || view(&app, &id)).await?
}

#[tauri::command]
pub async fn projects_scaffolding_start<R: Runtime>(
    app: AppHandle<R>,
    id: String,
    stage: Stage,
    inputs: Vec<String>,
    notes: Option<String>,
) -> CommandResult<ScaffoldingView> {
    blocking(move || {
        with_context(&app, |ctx| session::start(ctx, &id, stage, &inputs, notes.as_deref()))?;
        view(&app, &id)
    })
    .await?
}

#[tauri::command]
pub async fn projects_scaffolding_send<R: Runtime>(
    app: AppHandle<R>,
    id: String,
    stage: Stage,
    text: Option<String>,
    on_event: Channel<ChatEvent>,
) -> CommandResult<TurnResult> {
    blocking(move || {
        let mut emit = |event: ChatEvent| {
            if let Err(e) = on_event.send(event) {
                log::debug!("scaffolding event not delivered: {e}");
            }
        };
        with_context(&app, |ctx| session::send(ctx, &id, stage, text.as_deref(), &mut emit))
    })
    .await?
}

#[tauri::command]
pub async fn projects_scaffolding_messages<R: Runtime>(app: AppHandle<R>, id: String, stage: Stage) -> CommandResult<Vec<ChatMessage>> {
    blocking(move || with_context(&app, |ctx| session::messages(ctx, &id, stage))).await?
}

#[tauri::command]
pub async fn projects_scaffolding_document<R: Runtime>(app: AppHandle<R>, id: String, stage: Stage) -> CommandResult<StageDocument> {
    blocking(move || session::document(&app.state::<ProjectRegistry>(), &id, stage).map_err(Into::into)).await?
}

#[tauri::command]
pub async fn projects_scaffolding_approve<R: Runtime>(app: AppHandle<R>, id: String, stage: Stage) -> CommandResult<ScaffoldingView> {
    blocking(move || {
        let running = app.state::<ChatRuns>().running();
        session::approve(&app.state::<ProjectRegistry>(), &id, stage, &running)?;
        view(&app, &id)
    })
    .await?
}

#[tauri::command]
pub async fn projects_scaffolding_target<R: Runtime>(app: AppHandle<R>, id: String, path: Option<String>) -> CommandResult<ScaffoldingView> {
    blocking(move || {
        preparation::set_target(&app.state::<ProjectRegistry>(), &id, path.as_deref().map(Path::new))?;
        view(&app, &id)
    })
    .await?
}

#[tauri::command]
pub async fn projects_scaffolding_recheck<R: Runtime>(app: AppHandle<R>, id: String) -> CommandResult<ScaffoldingView> {
    blocking(move || {
        with_context(&app, |ctx| preparation::recheck_with_agent(ctx, &id))?;
        view(&app, &id)
    })
    .await?
}

#[tauri::command]
pub async fn projects_scaffolding_confirm_tool<R: Runtime>(app: AppHandle<R>, id: String, tool: String, confirmed: bool) -> CommandResult<ScaffoldingView> {
    blocking(move || {
        preparation::confirm_tool(&app.state::<ProjectRegistry>(), &id, &tool, confirmed)?;
        view(&app, &id)
    })
    .await?
}

#[tauri::command]
pub async fn projects_scaffolding_build<R: Runtime>(app: AppHandle<R>, id: String, stage: Stage) -> CommandResult<String> {
    blocking(move || with_build_context(&app, |ctx| build::start(ctx, &id, stage))).await?
}

#[tauri::command]
pub async fn projects_scaffolding_resume<R: Runtime>(app: AppHandle<R>, id: String, stage: Stage) -> CommandResult<String> {
    blocking(move || with_build_context(&app, |ctx| build::resume(ctx, &id, stage))).await?
}

#[tauri::command]
pub async fn projects_scaffolding_finish<R: Runtime>(app: AppHandle<R>, id: String, stage: Stage) -> CommandResult<ScaffoldingView> {
    blocking(move || {
        build::finish(&app.state::<ProjectRegistry>(), &app.state::<Arc<Orchestrator>>(), &id, stage)?;
        view(&app, &id)
    })
    .await?
}

/// Opens a terminal on the scaffold: the build worktree, else the target repository, else the project.
#[tauri::command]
pub async fn projects_scaffolding_open_terminal<R: Runtime>(app: AppHandle<R>, id: String) -> CommandResult<()> {
    blocking(move || {
        let folder = scaffolding::workspace_folder(&app.state::<ProjectRegistry>(), &id)?;
        terminal::open(&folder).map_err(|e| CommandError::new("terminal", e))
    })
    .await?
}

/// Opens the scaffold in VS Code: the build worktree, else the target repository, else the project.
#[tauri::command]
pub async fn projects_scaffolding_open_in_vscode<R: Runtime>(app: AppHandle<R>, id: String) -> CommandResult<()> {
    let handle = app.clone();
    let folder = blocking(move || scaffolding::workspace_folder(&handle.state::<ProjectRegistry>(), &id)).await??;
    open_in_vscode(&app, folder).await
}

fn with_build_context<R: Runtime, T>(app: &AppHandle<R>, job: impl FnOnce(&BuildContext<'_>) -> Result<T, ScaffoldingError>) -> CommandResult<T> {
    let model = app.state::<SettingsStore>().get().agents.claude.model;
    let factory = ClaudeFactory { bin: None, home: app.state::<AppDirectories>().cli_dir().join(AgentId::Claude.key()) };
    let ctx = BuildContext {
        registry: &app.state::<ProjectRegistry>(),
        orchestrator: &app.state::<Arc<Orchestrator>>(),
        factory: Arc::new(factory),
        notify: notifier(app),
        model,
    };
    Ok(job(&ctx)?)
}

fn view<R: Runtime>(app: &AppHandle<R>, id: &str) -> CommandResult<ScaffoldingView> {
    let running = app.state::<ChatRuns>().running();
    Ok(scaffolding::view(&app.state::<ProjectRegistry>(), id, &running)?)
}

fn with_context<R: Runtime, T>(app: &AppHandle<R>, job: impl FnOnce(&StageContext<'_>) -> Result<T, ScaffoldingError>) -> CommandResult<T> {
    let agents = app.state::<SettingsStore>().get().agents;
    let ctx = StageContext {
        registry: &app.state::<ProjectRegistry>(),
        stores: &app.state::<SessionStores>(),
        runs: &app.state::<ChatRuns>(),
        hosts: &app.state::<HostRegistry>(),
        asks: &app.state::<AskBroker>(),
        claude: agents.claude,
        codex: agents.codex,
        cli_dir: app.state::<AppDirectories>().cli_dir(),
    };
    Ok(job(&ctx)?)
}
