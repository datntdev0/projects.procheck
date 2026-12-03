//! The Scaffolding phase: the stage it is at (`.procheck\scaffolding.json`) and the gate that opens
//! it. A project that starts at Scaffolding is open from the start; one that starts at Initial opens
//! once every artifact of the sign-off step is approved. A project that starts at SDLC skipped it.
use serde::{Deserialize, Serialize};

use super::ProjectPhase;
use super::artifacts::catalog::{self, ReviewStatus, StepArtifact, StepState, StepStatus};
use super::artifacts::{self, ArtifactsError, Loaded};
use super::customization::{self, CustomizationError};
use super::layout::ProjectDirectories;
use super::registry::ProjectRegistry;
use crate::infra::storage::{StorageError, json_file};

const GATE_STEP: &str = "signoff";

#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Stage {
    #[default]
    Design,
    Plan,
    Build,
    Verify,
    Done,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum Access {
    Open,
    Locked,
    Skipped,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct State {
    stage: Stage,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Prerequisite {
    pub step_id: String,
    pub status: StepStatus,
    pub approved: usize,
    pub artifacts: usize,
    pub gate: bool,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ScaffoldingView {
    pub access: Access,
    pub stage: Stage,
    pub prerequisites: Vec<Prerequisite>,
}

#[derive(Debug)]
pub enum ScaffoldingError {
    Artifacts(ArtifactsError),
    Customization(CustomizationError),
    Storage(StorageError),
}

impl ScaffoldingError {
    pub fn code(&self) -> &'static str {
        match self {
            Self::Artifacts(e) => e.code(),
            Self::Customization(e) => e.code(),
            Self::Storage(_) => "storage",
        }
    }
}

impl std::fmt::Display for ScaffoldingError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            Self::Artifacts(e) => write!(f, "{e}"),
            Self::Customization(e) => write!(f, "{e}"),
            Self::Storage(e) => write!(f, "{e}"),
        }
    }
}

impl std::error::Error for ScaffoldingError {}

impl From<ArtifactsError> for ScaffoldingError {
    fn from(e: ArtifactsError) -> Self {
        Self::Artifacts(e)
    }
}

impl From<CustomizationError> for ScaffoldingError {
    fn from(e: CustomizationError) -> Self {
        Self::Customization(e)
    }
}

impl From<StorageError> for ScaffoldingError {
    fn from(e: StorageError) -> Self {
        Self::Storage(e)
    }
}

pub fn view(registry: &ProjectRegistry, id: &str) -> Result<ScaffoldingView, ScaffoldingError> {
    let loaded = artifacts::load(registry, id)?;
    let phase = loaded.manifest.phase;
    if phase == ProjectPhase::Sdlc {
        return Ok(ScaffoldingView {
            access: Access::Skipped,
            stage: Stage::default(),
            prerequisites: Vec::new(),
        });
    }
    let language = loaded.manifest.document_language.ok_or(CustomizationError::NotSupported)?;
    customization::ensure_scaffolding(&loaded.dirs, language)?;
    let prerequisites = if phase == ProjectPhase::Initial { initial_prerequisites(&loaded)? } else { Vec::new() };
    Ok(ScaffoldingView {
        access: access(phase, &prerequisites),
        stage: read_stage(&loaded.dirs)?,
        prerequisites,
    })
}

fn read_stage(dirs: &ProjectDirectories) -> Result<Stage, StorageError> {
    let state: Option<State> = json_file::read(&dirs.scaffolding_state_file())?;
    Ok(state.map(|s| s.stage).unwrap_or_default())
}

fn initial_prerequisites(loaded: &Loaded) -> Result<Vec<Prerequisite>, ArtifactsError> {
    let initial = loaded.settings.as_ref().and_then(|s| s.customization.as_ref()).map(|c| &c.phases.initial);
    let overview = catalog::overview(&loaded.dirs, None, loaded.manifest.document_language, initial, None)?;
    Ok(overview.steps.iter().map(prerequisite).collect())
}

fn prerequisite(step: &StepState) -> Prerequisite {
    Prerequisite {
        step_id: step.step_id.clone(),
        status: step.status,
        approved: step.artifacts.iter().filter(|a| is_approved(a)).count(),
        artifacts: step.artifacts.len(),
        gate: step.step_id == GATE_STEP,
    }
}

fn is_approved(artifact: &StepArtifact) -> bool {
    !artifact.files.is_empty() && artifact.files.iter().all(|f| f.status == ReviewStatus::Approved)
}

fn access(phase: ProjectPhase, prerequisites: &[Prerequisite]) -> Access {
    match phase {
        ProjectPhase::Sdlc => Access::Skipped,
        ProjectPhase::Release => Access::Open,
        ProjectPhase::Initial if prerequisites.iter().any(|p| p.gate && p.status == StepStatus::Done) => Access::Open,
        ProjectPhase::Initial => Access::Locked,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn step(step_id: &str, status: StepStatus) -> Prerequisite {
        Prerequisite {
            step_id: step_id.to_owned(),
            status,
            approved: 0,
            artifacts: 1,
            gate: step_id == GATE_STEP,
        }
    }

    #[test]
    fn a_project_started_at_scaffolding_is_open_and_one_started_at_sdlc_skipped_it() {
        assert_eq!(access(ProjectPhase::Release, &[]), Access::Open);
        assert_eq!(access(ProjectPhase::Sdlc, &[]), Access::Skipped);
    }

    #[test]
    fn the_initial_phase_opens_scaffolding_only_once_the_sign_off_step_is_done() {
        let signed = [step("scope", StepStatus::Review), step(GATE_STEP, StepStatus::Done)];
        let unsigned = [step("scope", StepStatus::Done), step(GATE_STEP, StepStatus::Review)];
        assert_eq!(access(ProjectPhase::Initial, &signed), Access::Open);
        assert_eq!(access(ProjectPhase::Initial, &unsigned), Access::Locked);
        assert_eq!(access(ProjectPhase::Initial, &[]), Access::Locked);
    }

    #[test]
    fn a_missing_state_file_means_the_design_stage() {
        let dir = std::env::temp_dir().join(format!("procheck-scaffolding-{}", std::process::id()));
        let dirs = ProjectDirectories::new(&dir);
        assert_eq!(read_stage(&dirs).unwrap(), Stage::Design);

        std::fs::create_dir_all(dirs.procheck_dir()).unwrap();
        std::fs::write(dirs.scaffolding_state_file(), r#"{ "stage": "build" }"#).unwrap();
        assert_eq!(read_stage(&dirs).unwrap(), Stage::Build);
        std::fs::remove_dir_all(&dir).unwrap();
    }
}
