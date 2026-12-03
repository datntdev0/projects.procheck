//! The Build stage: an orchestrator run whose master builds the approved plan in the worktree of
//! the target repository, one commit per task.
use std::path::PathBuf;
use std::sync::Arc;

use super::prompt::{self, BuildInput};
use super::session::{require_plan_ready, scaffolding_customization};
use super::state;
use super::workspace::BuildWorkspace;
use super::{ScaffoldingError, Stage, plan_dir, require_open};
use crate::features::orchestrator::run::{HostFactory, Notify};
use crate::features::orchestrator::{Launch, Orchestrator};
use crate::features::projects::artifacts;
use crate::features::projects::registry::ProjectRegistry;

pub struct BuildContext<'a> {
    pub registry: &'a ProjectRegistry,
    pub orchestrator: &'a Arc<Orchestrator>,
    pub factory: Arc<dyn HostFactory>,
    pub notify: Notify,
    pub model: Option<String>,
}

pub fn start(ctx: &BuildContext<'_>, project_id: &str) -> Result<String, ScaffoldingError> {
    let loaded = artifacts::load(ctx.registry, project_id)?;
    require_open(&loaded)?;
    let state = state::read(&loaded.dirs)?;
    if state.stage < Stage::Build || state.record(Stage::Plan).approved.is_none() {
        return Err(ScaffoldingError::Locked);
    }
    require_plan_ready(&loaded)?;
    let target = state.target.ok_or(ScaffoldingError::NoTarget)?;
    let language = loaded.manifest.document_language.ok_or(artifacts::ArtifactsError::NotSupported)?;
    let kickoff = prompt::build_kickoff(&BuildInput {
        language,
        project: &loaded.manifest.name,
        client: loaded.manifest.client.as_deref(),
        phase: scaffolding_customization(&loaded)?,
        project_dir: &loaded.dirs.root,
        target: &target,
    });
    let workspace = Arc::new(BuildWorkspace::new(PathBuf::from(&target.worktree), plan_dir(&loaded)));
    let launch = Launch {
        runs_dir: loaded.dirs.scaffolding_runs_dir(),
        stage: Stage::Build.key().to_owned(),
        workspace,
        factory: Arc::clone(&ctx.factory),
        notify: Arc::clone(&ctx.notify),
        model: ctx.model.clone(),
        kickoff,
    };
    let run = ctx.orchestrator.launch(launch).map_err(ScaffoldingError::Build)?;
    state::update_record(&loaded.dirs, Stage::Build, |record| record.session = Some(run.id.clone()))?;
    Ok(run.id.clone())
}
