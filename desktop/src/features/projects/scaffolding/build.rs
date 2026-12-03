//! The Build and Verify stages: orchestrator runs whose master builds the approved plan in the
//! worktree of the target repository (one commit per task), then checks the definition of done and
//! gets the failing rows fixed. Finishing Verify hands the branch over and removes the worktree.
use std::path::PathBuf;
use std::sync::Arc;

use super::plan::{DodResult, TaskState};
use super::prompt::{self, RunInput};
use super::session::{require_plan_ready, scaffolding_customization};
use super::state::{self, Approval, Handoff};
use super::target::{self, Target};
use super::workspace::BuildWorkspace;
use super::{ScaffoldingError, Stage, plan_dir, read_plan, require_open};
use crate::agents::usage::now;
use crate::features::orchestrator::run::{HostFactory, Notify};
use crate::features::orchestrator::{Launch, Orchestrator};
use crate::features::projects::artifacts::{self, Loaded, history};
use crate::features::projects::registry::ProjectRegistry;

pub struct BuildContext<'a> {
    pub registry: &'a ProjectRegistry,
    pub orchestrator: &'a Arc<Orchestrator>,
    pub factory: Arc<dyn HostFactory>,
    pub notify: Notify,
    pub model: Option<String>,
}

pub fn start(ctx: &BuildContext<'_>, project_id: &str, stage: Stage) -> Result<String, ScaffoldingError> {
    let (loaded, target) = open_run_stage(ctx.registry, project_id, stage)?;
    if state::read(&loaded.dirs)?.record(stage).session.is_some() {
        return Err(ScaffoldingError::InvalidStage);
    }
    let input = RunInput {
        stage,
        language: language(&loaded)?,
        project: &loaded.manifest.name,
        client: loaded.manifest.client.as_deref(),
        phase: scaffolding_customization(&loaded)?,
        project_dir: &loaded.dirs.root,
        target: &target,
    };
    let kickoff = prompt::run_kickoff(&input);
    let run = launch(ctx, &loaded, &target, stage, kickoff, None)?;
    state::update_record(&loaded.dirs, stage, |record| record.session = Some(run.clone()))?;
    Ok(run)
}

pub fn resume(ctx: &BuildContext<'_>, project_id: &str, stage: Stage) -> Result<String, ScaffoldingError> {
    let (loaded, target) = open_run_stage(ctx.registry, project_id, stage)?;
    let run = state::read(&loaded.dirs)?.record(stage).session.ok_or(ScaffoldingError::InvalidStage)?;
    let kickoff = prompt::resume(language(&loaded)?, &loaded.dirs.root);
    launch(ctx, &loaded, &target, stage, kickoff, Some(run))
}

pub fn finish(registry: &ProjectRegistry, orchestrator: &Orchestrator, project_id: &str, stage: Stage) -> Result<(), ScaffoldingError> {
    let loaded = artifacts::load(registry, project_id)?;
    require_open(&loaded)?;
    let state = state::read(&loaded.dirs)?;
    if state.stage != stage || !matches!(stage, Stage::Build | Stage::Verify) {
        return Err(ScaffoldingError::InvalidStage);
    }
    let plan = read_plan(&loaded)?.ok_or(ScaffoldingError::PlanInvalid)?;
    let complete = match stage {
        Stage::Build => plan.tasks.iter().all(|t| t.state == TaskState::Done),
        _ => plan.dod.iter().all(|d| d.result == Some(DodResult::Pass)),
    };
    if !complete {
        return Err(ScaffoldingError::Unfinished);
    }
    if let Some(run) = state.record(stage).session {
        orchestrator.finish(&run);
    }
    let handoff = match (stage, &state.target) {
        (Stage::Verify, Some(target)) => Some(hand_over(target)?),
        _ => None,
    };
    history::ensure(&loaded.dirs)?;
    history::commit(&loaded.dirs, &[super::SCAFFOLDING_DIR], &format!("scaffolding/{}: done", stage.key()), &[("Procheck-Stage", stage.key())])?;
    let commit = history::head(&loaded.dirs).map(|h| history::short(&h).to_owned());
    state::update(&loaded.dirs, |state| {
        state.stages.entry(stage).or_default().approved = Some(Approval { at: now(), commit });
        state.stage = stage.next();
        if handoff.is_some() {
            state.handoff = handoff;
        }
    })?;
    Ok(())
}

fn hand_over(target: &Target) -> Result<Handoff, ScaffoldingError> {
    let commits = target::commits(target)?;
    target::remove_worktree(target)?;
    Ok(Handoff { at: now(), repository: target.path.clone(), branch: target.branch.clone(), base: target.base.clone(), commits })
}

fn open_run_stage(registry: &ProjectRegistry, project_id: &str, stage: Stage) -> Result<(Loaded, Target), ScaffoldingError> {
    let loaded = artifacts::load(registry, project_id)?;
    require_open(&loaded)?;
    let state = state::read(&loaded.dirs)?;
    if !matches!(stage, Stage::Build | Stage::Verify) || state.stage != stage {
        return Err(ScaffoldingError::Locked);
    }
    if state.record(Stage::Plan).approved.is_none() {
        return Err(ScaffoldingError::Locked);
    }
    require_plan_ready(&loaded)?;
    let target = state.target.ok_or(ScaffoldingError::NoTarget)?;
    Ok((loaded, target))
}

fn launch(ctx: &BuildContext<'_>, loaded: &Loaded, target: &Target, stage: Stage, kickoff: String, resume: Option<String>) -> Result<String, ScaffoldingError> {
    let workspace = Arc::new(BuildWorkspace::new(PathBuf::from(&target.worktree), plan_dir(loaded)));
    let launch = Launch {
        runs_dir: loaded.dirs.scaffolding_runs_dir(),
        stage: stage.key().to_owned(),
        workspace,
        factory: Arc::clone(&ctx.factory),
        notify: Arc::clone(&ctx.notify),
        model: ctx.model.clone(),
        kickoff,
        resume,
    };
    let run = ctx.orchestrator.launch(launch).map_err(ScaffoldingError::Build)?;
    Ok(run.id.clone())
}

fn language(loaded: &Loaded) -> Result<crate::features::projects::DocumentLanguage, ScaffoldingError> {
    Ok(loaded.manifest.document_language.ok_or(artifacts::ArtifactsError::NotSupported)?)
}
