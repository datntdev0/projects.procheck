//! Phase customization: the prompt, the step (Initial) or stage (Scaffolding) instructions, the
//! artifacts and the document templates of a project. It lives in `.procheck\settings.json`
//! (`customization`) and in `.procheck\templates\<phase>\`, seeded from the bundled defaults when
//! the project is created. Projects created before the Scaffolding defaults get them on first use.
pub mod defaults;

use std::collections::{HashMap, HashSet};
use std::fs;
use std::io;
use std::path::{Path, PathBuf};

use serde::{Deserialize, Serialize};

use super::artifacts::history;
use super::edit::{self, EditError};
use super::layout::ProjectDirectories;
use super::registry::ProjectRegistry;
use super::{DocumentLanguage, ProjectSettings};
use crate::infra::storage::{StorageError, json_file};

pub const SCHEMA_VERSION: u32 = 1;

/// Largest template accepted, in bytes of content.
pub const MAX_TEMPLATE_SIZE: usize = 1_048_576;

/// The steps of the Initial phase, in their fixed order.
const STEP_IDS: [&str; 5] = ["discovery", "requirements", "scope", "estimation", "signoff"];

const STAGE_IDS: [&str; 4] = ["design", "plan", "build", "verify"];

const MAX_ARTIFACT_ID_LEN: usize = 40;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum TemplateOrigin {
    Default,
    Custom,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TemplateRef {
    /// Relative to `.procheck\templates\`, with forward slashes: `initial/meeting.md`.
    pub file: String,
    /// Display name: the original file name.
    pub name: String,
    pub size: u64,
    pub origin: TemplateOrigin,
    /// ISO 8601 UTC; empty for bundled defaults that are not in a project yet.
    pub updated_at: String,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ArtifactCustomization {
    pub id: String,
    pub name: String,
    /// Ignored when saving: the backend decides it from the template changes.
    #[serde(default)]
    pub template: Option<TemplateRef>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct StepCustomization {
    pub id: String,
    pub instructions: String,
    pub artifacts: Vec<ArtifactCustomization>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PhaseCustomization {
    pub prompt: String,
    pub steps: Vec<StepCustomization>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct StageCustomization {
    pub id: String,
    pub instructions: String,
    #[serde(default)]
    pub template: Option<TemplateRef>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ScaffoldingCustomization {
    pub prompt: String,
    pub stages: Vec<StageCustomization>,
}

/// Phases are a map-like struct so phases can be added without a schema change.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Phases {
    pub initial: PhaseCustomization,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub scaffolding: Option<ScaffoldingCustomization>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Customization {
    pub schema_version: u32,
    pub phases: Phases,
}

/// What the Customization section loads.
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CustomizationView {
    /// `None` for projects created before customization existed.
    pub customization: Option<Customization>,
    /// Bundled defaults in the project's document language, for comparing and restoring.
    pub defaults: Option<PhaseCustomization>,
    pub scaffolding_defaults: Option<ScaffoldingCustomization>,
    pub language: Option<DocumentLanguage>,
}

/// The phase a template belongs to: an artifact of an Initial step, or a Scaffolding stage.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Hash, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum TemplatePhase {
    #[default]
    Initial,
    Scaffolding,
}

const TEMPLATE_PHASES: [TemplatePhase; 2] = [TemplatePhase::Initial, TemplatePhase::Scaffolding];

impl TemplatePhase {
    fn folder(self) -> &'static str {
        match self {
            Self::Initial => "initial",
            Self::Scaffolding => "scaffolding",
        }
    }
}

/// A change to the template of one artifact (Initial) or stage (Scaffolding, `artifact_id` is the
/// stage id), applied when the customization is saved.
#[derive(Debug, Clone, Deserialize)]
#[serde(tag = "action", rename_all = "camelCase", rename_all_fields = "camelCase")]
pub enum TemplateChange {
    /// `content` is the UTF-8 text of a markdown file.
    Upload {
        #[serde(default)]
        phase: TemplatePhase,
        artifact_id: String,
        name: String,
        content: String,
    },
    Remove {
        #[serde(default)]
        phase: TemplatePhase,
        artifact_id: String,
    },
    RestoreDefault {
        #[serde(default)]
        phase: TemplatePhase,
        artifact_id: String,
    },
}

impl TemplateChange {
    fn key(&self) -> (TemplatePhase, &str) {
        match self {
            Self::Upload { phase, artifact_id, .. } | Self::Remove { phase, artifact_id } | Self::RestoreDefault { phase, artifact_id } => {
                (*phase, artifact_id)
            }
        }
    }
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TemplateContent {
    pub name: String,
    pub content: String,
}

#[derive(Debug)]
pub enum CustomizationError {
    NotFound,
    NotReady,
    /// The project has no customization or no document language (created before the feature).
    NotSupported,
    TemplateType,
    TemplateTooLarge,
    Invalid(&'static str),
    Io(io::Error),
    Storage(StorageError),
}

impl CustomizationError {
    pub fn code(&self) -> &'static str {
        match self {
            Self::NotFound => "notFound",
            Self::NotReady => "notReady",
            Self::NotSupported => "notSupported",
            Self::TemplateType => "templateType",
            Self::TemplateTooLarge => "templateTooLarge",
            Self::Invalid(_) => "invalidCustomization",
            Self::Io(_) => "io",
            Self::Storage(_) => "storage",
        }
    }
}

impl std::fmt::Display for CustomizationError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            Self::NotFound => write!(f, "the project or the template was not found"),
            Self::NotReady => write!(f, "the project directory or its settings cannot be read"),
            Self::NotSupported => write!(f, "the project has no customization"),
            Self::TemplateType => write!(f, "a template must be a markdown (.md) file"),
            Self::TemplateTooLarge => write!(f, "a template must not be larger than {MAX_TEMPLATE_SIZE} bytes"),
            Self::Invalid(reason) => write!(f, "invalid customization: {reason}"),
            Self::Io(e) => write!(f, "I/O error: {e}"),
            Self::Storage(e) => write!(f, "{e}"),
        }
    }
}

impl std::error::Error for CustomizationError {}

impl From<io::Error> for CustomizationError {
    fn from(e: io::Error) -> Self {
        Self::Io(e)
    }
}

impl From<StorageError> for CustomizationError {
    fn from(e: StorageError) -> Self {
        Self::Storage(e)
    }
}

impl From<EditError> for CustomizationError {
    fn from(e: EditError) -> Self {
        match e {
            EditError::NotFound => Self::NotFound,
            EditError::Io(e) => Self::Io(e),
            EditError::Storage(e) => Self::Storage(e),
            // `edit::ready` only fails with the cases above or because the manifest is unusable.
            _ => Self::NotReady,
        }
    }
}

/// Template path as stored in a `TemplateRef`: relative to `.procheck\templates\`.
fn template_ref(phase: TemplatePhase, id: &str) -> String {
    format!("{}/{id}.md", phase.folder())
}

fn templates_dir(dirs: &ProjectDirectories, phase: TemplatePhase) -> PathBuf {
    match phase {
        TemplatePhase::Initial => dirs.initial_templates_dir(),
        TemplatePhase::Scaffolding => dirs.scaffolding_templates_dir(),
    }
}

fn template_path(dirs: &ProjectDirectories, phase: TemplatePhase, id: &str) -> PathBuf {
    match phase {
        TemplatePhase::Initial => dirs.template_file(id),
        TemplatePhase::Scaffolding => dirs.scaffolding_template_file(id),
    }
}

fn bundled_template(language: DocumentLanguage, phase: TemplatePhase, id: &str) -> Option<(&'static str, &'static str)> {
    match phase {
        TemplatePhase::Initial => defaults::bundled_template(language, id),
        TemplatePhase::Scaffolding => defaults::scaffolding_template(language, id),
    }
}

/// The templates of a phase by artifact (Initial) or stage (Scaffolding) id.
fn template_refs(customization: &Customization, phase: TemplatePhase) -> HashMap<&str, &TemplateRef> {
    match phase {
        TemplatePhase::Initial => customization
            .phases
            .initial
            .steps
            .iter()
            .flat_map(|step| &step.artifacts)
            .filter_map(|artifact| artifact.template.as_ref().map(|template| (artifact.id.as_str(), template)))
            .collect(),
        TemplatePhase::Scaffolding => customization
            .phases
            .scaffolding
            .iter()
            .flat_map(|scaffolding| &scaffolding.stages)
            .filter_map(|stage| stage.template.as_ref().map(|template| (stage.id.as_str(), template)))
            .collect(),
    }
}

/// UTC, so the stored timestamps do not depend on the machine's time zone.
fn timestamp() -> String {
    chrono::Utc::now().to_rfc3339_opts(chrono::SecondsFormat::Secs, true)
}

/// Writes the bundled templates of `language` into a new project and returns the customization
/// to store in its `settings.json`.
pub fn seed(dirs: &ProjectDirectories, language: DocumentLanguage) -> Result<Customization, CustomizationError> {
    Ok(Customization {
        schema_version: SCHEMA_VERSION,
        phases: Phases {
            initial: seed_initial(dirs, language)?,
            scaffolding: Some(seed_scaffolding(dirs, language)?),
        },
    })
}

fn seed_initial(dirs: &ProjectDirectories, language: DocumentLanguage) -> Result<PhaseCustomization, CustomizationError> {
    let mut initial = defaults::initial(language);
    let now = timestamp();
    fs::create_dir_all(dirs.initial_templates_dir())?;
    for artifact in initial.steps.iter_mut().flat_map(|step| &mut step.artifacts) {
        seed_template(dirs, language, TemplatePhase::Initial, &artifact.id, artifact.template.as_mut(), &now)?;
    }
    Ok(initial)
}

fn seed_scaffolding(dirs: &ProjectDirectories, language: DocumentLanguage) -> Result<ScaffoldingCustomization, CustomizationError> {
    let mut scaffolding = defaults::scaffolding(language);
    let now = timestamp();
    fs::create_dir_all(dirs.scaffolding_templates_dir())?;
    for stage in &mut scaffolding.stages {
        seed_template(dirs, language, TemplatePhase::Scaffolding, &stage.id, stage.template.as_mut(), &now)?;
    }
    Ok(scaffolding)
}

fn seed_template(
    dirs: &ProjectDirectories,
    language: DocumentLanguage,
    phase: TemplatePhase,
    id: &str,
    template: Option<&mut TemplateRef>,
    now: &str,
) -> Result<(), CustomizationError> {
    let Some(template) = template else { return Ok(()) };
    if let Some((_, content)) = bundled_template(language, phase, id) {
        fs::write(template_path(dirs, phase, id), content)?;
        template.updated_at = now.to_owned();
    }
    Ok(())
}

pub fn ensure_scaffolding(dirs: &ProjectDirectories, language: DocumentLanguage) -> Result<ScaffoldingCustomization, CustomizationError> {
    let mut settings: ProjectSettings = json_file::read(&dirs.settings_file())?.ok_or(CustomizationError::NotReady)?;
    let customization = settings.customization.as_mut().ok_or(CustomizationError::NotSupported)?;
    if let Some(scaffolding) = &customization.phases.scaffolding {
        return Ok(scaffolding.clone());
    }
    let scaffolding = seed_scaffolding(dirs, language)?;
    customization.phases.scaffolding = Some(scaffolding.clone());
    json_file::write(&dirs.settings_file(), &settings)?;
    log::info!("seeded the scaffolding customization in {}", dirs.root.display());
    history::record_settings(dirs);
    Ok(scaffolding)
}

pub fn get(registry: &ProjectRegistry, id: &str) -> Result<CustomizationView, CustomizationError> {
    let project = edit::ready(registry, id)?;
    let dirs = ProjectDirectories::new(&project.entry.dir);
    let settings: Option<ProjectSettings> = json_file::read(&dirs.settings_file())?;
    let language = project.manifest.document_language;
    let mut customization = settings.and_then(|s| s.customization);
    if let (Some(language), Some(current)) = (language, customization.as_mut())
        && current.phases.scaffolding.is_none()
    {
        current.phases.scaffolding = Some(ensure_scaffolding(&dirs, language)?);
    }
    Ok(CustomizationView {
        customization,
        defaults: language.map(defaults::initial),
        scaffolding_defaults: language.map(defaults::scaffolding),
        language,
    })
}

pub fn read_template(registry: &ProjectRegistry, id: &str, phase: TemplatePhase, artifact_id: &str) -> Result<TemplateContent, CustomizationError> {
    let project = edit::ready(registry, id)?;
    let dirs = ProjectDirectories::new(&project.entry.dir);
    let settings: ProjectSettings = json_file::read(&dirs.settings_file())?.ok_or(CustomizationError::NotReady)?;
    let customization = settings.customization.ok_or(CustomizationError::NotSupported)?;
    // Looked up by id, so `artifact_id` never reaches the file system unless it is a known artifact or stage.
    let name = template_refs(&customization, phase)
        .get(artifact_id)
        .map(|template| template.name.clone())
        .ok_or(CustomizationError::NotFound)?;
    match fs::read_to_string(template_path(&dirs, phase, artifact_id)) {
        Ok(content) => Ok(TemplateContent { name, content }),
        Err(e) if e.kind() == io::ErrorKind::NotFound => Err(CustomizationError::NotFound),
        Err(e) => Err(e.into()),
    }
}

/// Saves the customization of the Initial phase and, when it is sent, of the Scaffolding phase.
/// Template files are written first, then `settings.json` (the commit point), and last the
/// template files nothing refers to any more are deleted.
pub fn save(
    registry: &ProjectRegistry,
    id: &str,
    customization: Customization,
    changes: Vec<TemplateChange>,
) -> Result<Customization, CustomizationError> {
    let project = edit::ready(registry, id)?;
    let language = project.manifest.document_language.ok_or(CustomizationError::NotSupported)?;
    let dirs = ProjectDirectories::new(&project.entry.dir);
    let mut settings: ProjectSettings = json_file::read(&dirs.settings_file())?.ok_or(CustomizationError::NotReady)?;
    let current = settings.customization.take().ok_or(CustomizationError::NotSupported)?;

    let Phases { mut initial, scaffolding } = customization.phases;
    validate(&initial, scaffolding.as_ref(), &changes, language)?;

    // The last change of an artifact wins.
    let changes: HashMap<(TemplatePhase, &str), &TemplateChange> = changes.iter().map(|change| (change.key(), change)).collect();
    let now = timestamp();
    let templates = Templates {
        dirs: &dirs,
        language,
        changes: &changes,
        now: &now,
    };

    fs::create_dir_all(dirs.initial_templates_dir())?;
    let kept = template_refs(&current, TemplatePhase::Initial);
    for artifact in initial.steps.iter_mut().flat_map(|step| &mut step.artifacts) {
        artifact.name = artifact.name.trim().to_owned();
        artifact.template = templates.resolve(TemplatePhase::Initial, &artifact.id, kept.get(artifact.id.as_str()).copied())?;
    }

    let scaffolding = match scaffolding {
        Some(mut scaffolding) => {
            fs::create_dir_all(dirs.scaffolding_templates_dir())?;
            let kept = template_refs(&current, TemplatePhase::Scaffolding);
            for stage in &mut scaffolding.stages {
                stage.template = templates.resolve(TemplatePhase::Scaffolding, &stage.id, kept.get(stage.id.as_str()).copied())?;
            }
            Some(scaffolding)
        }
        None => current.phases.scaffolding.clone(),
    };

    let saved = Customization {
        schema_version: SCHEMA_VERSION,
        phases: Phases { initial, scaffolding },
    };
    settings.customization = Some(saved.clone());
    json_file::write(&dirs.settings_file(), &settings)?;
    log::info!("saved the customization of project {id}");

    remove_unreferenced(&dirs, &saved);
    history::record_settings(&dirs);
    Ok(saved)
}

/// What a template becomes when the customization is saved.
struct Templates<'a> {
    dirs: &'a ProjectDirectories,
    language: DocumentLanguage,
    changes: &'a HashMap<(TemplatePhase, &'a str), &'a TemplateChange>,
    now: &'a str,
}

impl Templates<'_> {
    fn resolve(&self, phase: TemplatePhase, id: &str, kept: Option<&TemplateRef>) -> Result<Option<TemplateRef>, CustomizationError> {
        Ok(match self.changes.get(&(phase, id)) {
            Some(TemplateChange::Upload { name, content, .. }) => Some(self.write(phase, id, name, content, TemplateOrigin::Custom)?),
            Some(TemplateChange::Remove { .. }) => None,
            Some(TemplateChange::RestoreDefault { .. }) => {
                let (name, content) =
                    bundled_template(self.language, phase, id).ok_or(CustomizationError::Invalid("the artifact has no default template"))?;
                Some(self.write(phase, id, name, content, TemplateOrigin::Default)?)
            }
            None => kept.cloned(),
        })
    }

    fn write(&self, phase: TemplatePhase, id: &str, name: &str, content: &str, origin: TemplateOrigin) -> Result<TemplateRef, CustomizationError> {
        fs::write(template_path(self.dirs, phase, id), content)?;
        Ok(TemplateRef {
            file: template_ref(phase, id),
            name: name.to_owned(),
            size: content.len() as u64,
            origin,
            updated_at: self.now.to_owned(),
        })
    }
}

fn validate(
    initial: &PhaseCustomization,
    scaffolding: Option<&ScaffoldingCustomization>,
    changes: &[TemplateChange],
    language: DocumentLanguage,
) -> Result<(), CustomizationError> {
    if !initial.steps.iter().map(|step| step.id.as_str()).eq(STEP_IDS) {
        return Err(CustomizationError::Invalid("the steps must be the five steps of the Initial phase, in order"));
    }
    if let Some(scaffolding) = scaffolding
        && !scaffolding.stages.iter().map(|stage| stage.id.as_str()).eq(STAGE_IDS)
    {
        return Err(CustomizationError::Invalid("the stages must be the four stages of the Scaffolding phase, in order"));
    }
    let mut ids = HashSet::new();
    for artifact in initial.steps.iter().flat_map(|step| &step.artifacts) {
        if !valid_artifact_id(&artifact.id) {
            return Err(CustomizationError::Invalid("an artifact id is not valid"));
        }
        if !ids.insert((TemplatePhase::Initial, artifact.id.as_str())) {
            return Err(CustomizationError::Invalid("an artifact id is used twice"));
        }
        if artifact.name.trim().is_empty() {
            return Err(CustomizationError::Invalid("an artifact name is blank"));
        }
    }
    ids.extend(scaffolding.iter().flat_map(|s| &s.stages).map(|stage| (TemplatePhase::Scaffolding, stage.id.as_str())));
    for change in changes {
        let (phase, id) = change.key();
        if !ids.contains(&(phase, id)) {
            return Err(CustomizationError::Invalid("a template change refers to an unknown artifact"));
        }
        match change {
            TemplateChange::Upload { name, content, .. } => {
                if !name.to_lowercase().ends_with(".md") {
                    return Err(CustomizationError::TemplateType);
                }
                if content.len() > MAX_TEMPLATE_SIZE {
                    return Err(CustomizationError::TemplateTooLarge);
                }
            }
            TemplateChange::Remove { .. } => {}
            TemplateChange::RestoreDefault { .. } => {
                if bundled_template(language, phase, id).is_none() {
                    return Err(CustomizationError::Invalid("the artifact has no default template"));
                }
            }
        }
    }
    Ok(())
}

/// Lowercase letters, digits and dashes, 1 to 40 characters: safe to use as a file name.
fn valid_artifact_id(id: &str) -> bool {
    (1..=MAX_ARTIFACT_ID_LEN).contains(&id.len()) && id.bytes().all(|b| b.is_ascii_lowercase() || b.is_ascii_digit() || b == b'-')
}

/// Deletes the `.md` files in `templates\<phase>\` that no artifact or stage refers to. Failing to
/// delete one is only logged: the saved settings are already correct.
fn remove_unreferenced(dirs: &ProjectDirectories, saved: &Customization) {
    for phase in TEMPLATE_PHASES {
        if phase == TemplatePhase::Scaffolding && saved.phases.scaffolding.is_none() {
            continue;
        }
        let prefix = format!("{}/", phase.folder());
        let referenced: HashSet<&str> = template_refs(saved, phase)
            .values()
            .filter_map(|template| template.file.strip_prefix(prefix.as_str()))
            .collect();
        let Ok(entries) = fs::read_dir(templates_dir(dirs, phase)) else { continue };
        for path in entries.filter_map(Result::ok).map(|entry| entry.path()) {
            let name = path.file_name().and_then(|n| n.to_str()).unwrap_or_default();
            if is_markdown(&path)
                && !referenced.contains(name)
                && let Err(e) = fs::remove_file(&path)
            {
                log::warn!("could not delete the unused template {}: {e}", path.display());
            }
        }
    }
}

fn is_markdown(path: &Path) -> bool {
    path.extension().is_some_and(|ext| ext.eq_ignore_ascii_case("md"))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn upload(phase: TemplatePhase, artifact_id: &str) -> TemplateChange {
        TemplateChange::Upload {
            phase,
            artifact_id: artifact_id.to_owned(),
            name: "t.md".to_owned(),
            content: "# T".to_owned(),
        }
    }

    #[test]
    fn scaffolding_must_keep_its_four_stages_in_order() {
        let initial = defaults::initial(DocumentLanguage::En);
        let mut scaffolding = defaults::scaffolding(DocumentLanguage::En);
        assert!(validate(&initial, Some(&scaffolding), &[], DocumentLanguage::En).is_ok());
        scaffolding.stages.swap(0, 1);
        assert!(matches!(validate(&initial, Some(&scaffolding), &[], DocumentLanguage::En), Err(CustomizationError::Invalid(_))));
    }

    #[test]
    fn a_template_change_is_checked_against_the_phase_it_names() {
        let initial = defaults::initial(DocumentLanguage::En);
        let scaffolding = defaults::scaffolding(DocumentLanguage::En);
        let build = [upload(TemplatePhase::Scaffolding, "build")];
        assert!(validate(&initial, Some(&scaffolding), &build, DocumentLanguage::En).is_ok());
        assert!(validate(&initial, None, &build, DocumentLanguage::En).is_err());
        assert!(validate(&initial, Some(&scaffolding), &[upload(TemplatePhase::Initial, "build")], DocumentLanguage::En).is_err());
        let restore = [TemplateChange::RestoreDefault {
            phase: TemplatePhase::Scaffolding,
            artifact_id: "build".to_owned(),
        }];
        assert!(validate(&initial, Some(&scaffolding), &restore, DocumentLanguage::En).is_err());
    }

    #[test]
    fn a_change_without_a_phase_is_an_initial_one() {
        let change: TemplateChange = serde_json::from_str(r#"{ "action": "remove", "artifactId": "brd" }"#).unwrap();
        assert_eq!(change.key(), (TemplatePhase::Initial, "brd"));
    }
}
