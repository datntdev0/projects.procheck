//! The Scaffolding phase: the stage it is at (`.procheck\scaffolding.json`) and the gate that opens
//! it. A project that starts at Scaffolding is open from the start; one that starts at Initial opens
//! once every artifact of the sign-off step is approved. A project that starts at SDLC skipped it.
//! The document stages (Design, Plan) each run one agent session that writes their document into
//! `artifacts\scaffolding\`; the user reviews and approves it to move on.
pub mod build;
pub mod design;
pub mod environment;
pub mod inputs;
pub mod plan;
pub mod preparation;
pub mod prompt;
pub mod session;
pub mod state;
pub mod target;
pub mod workspace;

use serde::{Deserialize, Serialize};

use super::ProjectPhase;
use super::artifacts::catalog::{self, ReviewStatus, StepArtifact, StepState, StepStatus};
use super::artifacts::history::{self, HistoryError};
use super::artifacts::{self, ArtifactsError, Loaded};
use super::customization::{self, CustomizationError};
use super::registry::ProjectRegistry;
use crate::agents::AgentId;
use crate::features::chats::runner::ChatRunError;
use crate::features::chats::store::ChatStoreError;
use crate::infra::storage::StorageError;
use design::Design;
use environment::ToolCheck;
use inputs::InputCandidate;
use plan::{Plan, PlanIssue};
use state::{Approval, Handoff, StageRecord};
use target::{Target, TargetError};

/// Where the documents of the Scaffolding phase live, relative to the project directory.
pub const SCAFFOLDING_DIR: &str = "artifacts/scaffolding";

const GATE_STEP: &str = "signoff";
const STAGES: [Stage; 4] = [Stage::Design, Stage::Plan, Stage::Build, Stage::Verify];

#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Stage {
    #[default]
    Design,
    Plan,
    Build,
    Verify,
    Done,
}

impl Stage {
    pub fn key(self) -> &'static str {
        match self {
            Self::Design => "design",
            Self::Plan => "plan",
            Self::Build => "build",
            Self::Verify => "verify",
            Self::Done => "done",
        }
    }

    pub fn index(self) -> usize {
        STAGES.iter().position(|s| *s == self).unwrap_or(STAGES.len() - 1)
    }

    pub fn next(self) -> Self {
        STAGES.get(self.index() + 1).copied().unwrap_or(Self::Done)
    }

    /// The document the stage's agent writes into `artifacts\scaffolding\`; `None` for the stages
    /// that are not a document session.
    pub fn document(self) -> Option<&'static str> {
        match self {
            Self::Design => Some("architecture-overview.md"),
            Self::Plan => Some("scaffolding-plan.md"),
            _ => None,
        }
    }

    pub fn document_path(self) -> Option<String> {
        self.document().map(|d| format!("{SCAFFOLDING_DIR}/{d}"))
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum Access {
    Open,
    Locked,
    Skipped,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum StageStatus {
    /// No session yet: the user picks the inputs.
    Setup,
    /// The session runs or ran, and the document does not exist yet.
    Working,
    Review,
    Approved,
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

#[derive(Debug, Clone, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct StageView {
    pub id: Stage,
    pub status: StageStatus,
    pub session: Option<String>,
    pub running: bool,
    pub inputs: Vec<String>,
    pub rounds: u32,
    pub document: Option<String>,
    pub approved: Option<Approval>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ScaffoldingView {
    pub access: Access,
    pub stage: Stage,
    pub agent: Option<AgentId>,
    pub prerequisites: Vec<Prerequisite>,
    pub stages: Vec<StageView>,
    pub candidates: Vec<InputCandidate>,
    pub target: Option<Target>,
    pub plan: Option<PlanView>,
    pub design: Option<Design>,
    pub diagram: Option<String>,
    pub environment: Vec<ToolCheck>,
    pub handoff: Option<Handoff>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PlanView {
    pub plan: Plan,
    pub issues: Vec<PlanIssue>,
}

#[derive(Debug)]
pub enum ScaffoldingError {
    Artifacts(ArtifactsError),
    Customization(CustomizationError),
    Storage(StorageError),
    Chat(ChatStoreError),
    Run(ChatRunError),
    /// The phase is locked or skipped, or the stage is not open yet.
    Locked,
    /// The stage is not a document session, or is not in the state the action needs.
    InvalidStage,
    /// The chosen inputs are empty or not inputs this stage may take.
    InvalidInputs,
    /// The stage's agent is answering.
    Busy,
    Target(TargetError),
    /// The Plan stage needs the target repository and its worktree first.
    NoTarget,
    /// `plan.json` is missing or has issues.
    PlanInvalid,
    /// A tool the plan needs is missing or too old.
    EnvironmentNotReady,
    Build(String),
    Unfinished,
}

impl ScaffoldingError {
    pub fn code(&self) -> &'static str {
        match self {
            Self::Artifacts(e) => e.code(),
            Self::Customization(e) => e.code(),
            Self::Storage(_) => "storage",
            Self::Chat(e) => e.code(),
            Self::Run(e) => e.code(),
            Self::Locked => "locked",
            Self::InvalidStage => "invalidStage",
            Self::InvalidInputs => "invalidInputs",
            Self::Busy => "busy",
            Self::Target(e) => e.code(),
            Self::NoTarget => "noTarget",
            Self::PlanInvalid => "planInvalid",
            Self::EnvironmentNotReady => "environmentNotReady",
            Self::Build(_) => "build",
            Self::Unfinished => "unfinished",
        }
    }
}

impl std::fmt::Display for ScaffoldingError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            Self::Artifacts(e) => write!(f, "{e}"),
            Self::Customization(e) => write!(f, "{e}"),
            Self::Storage(e) => write!(f, "{e}"),
            Self::Chat(e) => write!(f, "{e}"),
            Self::Run(e) => write!(f, "{e}"),
            Self::Locked => write!(f, "the Scaffolding phase or this stage is not open"),
            Self::InvalidStage => write!(f, "the stage cannot do this now"),
            Self::InvalidInputs => write!(f, "choose at least one input from the project"),
            Self::Busy => write!(f, "the agent of this stage is still answering"),
            Self::Target(e) => write!(f, "{e}"),
            Self::NoTarget => write!(f, "link or create the target repository first"),
            Self::PlanInvalid => write!(f, "the plan is missing or has issues"),
            Self::EnvironmentNotReady => write!(f, "a tool the plan needs is missing or too old"),
            Self::Build(e) => write!(f, "the build could not start: {e}"),
            Self::Unfinished => write!(f, "the stage has tasks or checks that are not done yet"),
        }
    }
}

impl std::error::Error for ScaffoldingError {}

impl From<ArtifactsError> for ScaffoldingError {
    fn from(e: ArtifactsError) -> Self {
        Self::Artifacts(e)
    }
}

impl From<HistoryError> for ScaffoldingError {
    fn from(e: HistoryError) -> Self {
        Self::Artifacts(e.into())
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

impl From<ChatStoreError> for ScaffoldingError {
    fn from(e: ChatStoreError) -> Self {
        Self::Chat(e)
    }
}

impl From<TargetError> for ScaffoldingError {
    fn from(e: TargetError) -> Self {
        Self::Target(e)
    }
}

impl From<ChatRunError> for ScaffoldingError {
    fn from(e: ChatRunError) -> Self {
        Self::Run(e)
    }
}

/// `running` lists the sessions that are answering.
pub fn view(registry: &ProjectRegistry, id: &str, running: &[String]) -> Result<ScaffoldingView, ScaffoldingError> {
    let loaded = artifacts::load(registry, id)?;
    let phase = loaded.manifest.phase;
    if phase == ProjectPhase::Sdlc {
        return Ok(ScaffoldingView {
            access: Access::Skipped,
            stage: Stage::default(),
            agent: None,
            prerequisites: Vec::new(),
            stages: Vec::new(),
            candidates: Vec::new(),
            target: None,
            plan: None,
            design: None,
            diagram: None,
            environment: Vec::new(),
            handoff: None,
        });
    }
    let language = loaded.manifest.document_language.ok_or(CustomizationError::NotSupported)?;
    customization::ensure_scaffolding(&loaded.dirs, language)?;
    let prerequisites = if phase == ProjectPhase::Initial { initial_prerequisites(&loaded)? } else { Vec::new() };
    let state = state::read(&loaded.dirs)?;
    let stages = STAGES.iter().map(|stage| stage_view(&loaded, *stage, &state.record(*stage), running)).collect();
    Ok(ScaffoldingView {
        access: access(phase, &prerequisites),
        stage: state.stage,
        agent: loaded.settings.as_ref().map(|s| s.cli),
        prerequisites,
        stages,
        candidates: inputs::candidates(&loaded)?,
        plan: read_plan(&loaded)?.map(|plan| PlanView { issues: plan::validate(&plan), plan }),
        design: read_design(&loaded),
        diagram: design::read_diagram(&plan_dir(&loaded)),
        target: state.target,
        environment: state.environment,
        handoff: state.handoff,
    })
}

/// Whether the project's Scaffolding phase is open, for the actions on its stages.
pub fn require_open(loaded: &Loaded) -> Result<(), ScaffoldingError> {
    let phase = loaded.manifest.phase;
    let prerequisites = if phase == ProjectPhase::Initial { initial_prerequisites(loaded)? } else { Vec::new() };
    match access(phase, &prerequisites) {
        Access::Open => Ok(()),
        Access::Locked | Access::Skipped => Err(ScaffoldingError::Locked),
    }
}

fn stage_view(loaded: &Loaded, stage: Stage, record: &StageRecord, running: &[String]) -> StageView {
    let document = stage.document_path().filter(|path| loaded.dirs.root.join(path).is_file());
    let needs_document = stage.document().is_some();
    let status = match (&record.session, &document, &record.approved) {
        (None, _, _) => StageStatus::Setup,
        (Some(_), _, Some(_)) if !needs_document => StageStatus::Approved,
        (Some(_), None, _) => StageStatus::Working,
        (Some(_), Some(_), None) => StageStatus::Review,
        (Some(_), Some(_), Some(_)) => StageStatus::Approved,
    };
    StageView {
        id: stage,
        status,
        running: record.session.as_ref().is_some_and(|s| running.contains(s)),
        session: record.session.clone(),
        inputs: record.inputs.clone(),
        rounds: record.rounds,
        document,
        approved: record.approved.clone(),
    }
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

/// The folder the user opens from the page: the build worktree while it exists, else the target repository, else the project.
pub fn workspace_folder(registry: &ProjectRegistry, id: &str) -> Result<std::path::PathBuf, ScaffoldingError> {
    let loaded = artifacts::load(registry, id)?;
    let target = state::read(&loaded.dirs)?.target;
    let mut candidates = target.iter().flat_map(|t| [std::path::PathBuf::from(&t.worktree), std::path::PathBuf::from(&t.path)]);
    Ok(candidates.find(|path| path.is_dir()).unwrap_or(loaded.dirs.root))
}

pub fn plan_dir(loaded: &Loaded) -> std::path::PathBuf {
    loaded.dirs.root.join(SCAFFOLDING_DIR)
}

pub fn read_plan(loaded: &Loaded) -> Result<Option<Plan>, StorageError> {
    plan::read(&plan_dir(loaded))
}

/// The design the Design stage's agent wrote; one it wrote badly is shown as none, the document still is.
fn read_design(loaded: &Loaded) -> Option<Design> {
    design::read(&plan_dir(loaded)).unwrap_or_else(|e| {
        log::warn!("could not read {}: {e}", design::DESIGN_FILE);
        None
    })
}

/// The version of the stage's document: the commits that touched it.
pub fn document_version(loaded: &Loaded, path: &str) -> u32 {
    history::artifact_log(&loaded.dirs)
        .map(|log| log.files.get(path).map_or(0, |f| f.version))
        .unwrap_or_else(|e| {
            log::warn!("could not read the history of {path}: {e}");
            0
        })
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
    fn stages_follow_each_other_and_only_design_and_plan_write_a_document() {
        assert_eq!(Stage::Design.next(), Stage::Plan);
        assert_eq!(Stage::Verify.next(), Stage::Done);
        assert_eq!(Stage::Done.next(), Stage::Done);
        assert_eq!(Stage::Design.document_path().as_deref(), Some("artifacts/scaffolding/architecture-overview.md"));
        assert_eq!(Stage::Build.document(), None);
    }
}
