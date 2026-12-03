//! Phase defaults bundled in the binary, one set per document language. They are `include_str!`-ed
//! from `desktop/resources/defaults/<phase>/{vi,en}`, so they need no installed resource files.
use std::sync::LazyLock;

use serde::Deserialize;

use super::{
    ArtifactCustomization, PhaseCustomization, ScaffoldingCustomization, StageCustomization, StepCustomization, TemplateOrigin, TemplatePhase,
    TemplateRef, template_ref,
};
use crate::features::projects::DocumentLanguage;

/// `customization.json` of one language.
#[derive(Debug, Deserialize)]
struct Bundled {
    prompt: String,
    steps: Vec<BundledStep>,
}

#[derive(Debug, Deserialize)]
struct BundledStep {
    id: String,
    instructions: String,
    artifacts: Vec<BundledArtifact>,
}

#[derive(Debug, Deserialize)]
struct BundledArtifact {
    id: String,
    name: String,
    /// File name inside the language folder, or `None` when the artifact has no default template.
    template: Option<String>,
}

#[derive(Debug, Deserialize)]
struct BundledScaffolding {
    prompt: String,
    stages: Vec<BundledStage>,
}

#[derive(Debug, Deserialize)]
struct BundledStage {
    id: String,
    instructions: String,
    template: Option<String>,
}

static VI: LazyLock<Bundled> = LazyLock::new(|| parse(include_str!("../../../../resources/defaults/initial/vi/customization.json")));
static EN: LazyLock<Bundled> = LazyLock::new(|| parse(include_str!("../../../../resources/defaults/initial/en/customization.json")));

static SCAFFOLDING_VI: LazyLock<BundledScaffolding> =
    LazyLock::new(|| parse(include_str!("../../../../resources/defaults/scaffolding/vi/customization.json")));
static SCAFFOLDING_EN: LazyLock<BundledScaffolding> =
    LazyLock::new(|| parse(include_str!("../../../../resources/defaults/scaffolding/en/customization.json")));

fn parse<T: for<'de> Deserialize<'de>>(json: &str) -> T {
    serde_json::from_str(json).expect("the bundled customization.json is valid")
}

fn bundled(language: DocumentLanguage) -> &'static Bundled {
    match language {
        DocumentLanguage::Vi => &VI,
        DocumentLanguage::En => &EN,
    }
}

/// Content of a bundled template file, by the file name used in `customization.json`.
fn content(language: DocumentLanguage, file: &str) -> Option<&'static str> {
    macro_rules! files {
        ($lang:literal) => {
            match file {
                "meeting-notes.md" => include_str!(concat!("../../../../resources/defaults/initial/", $lang, "/meeting-notes.md")),
                "discovery-report.md" => include_str!(concat!("../../../../resources/defaults/initial/", $lang, "/discovery-report.md")),
                "business-requirements.md" => include_str!(concat!("../../../../resources/defaults/initial/", $lang, "/business-requirements.md")),
                "scope-definition.md" => include_str!(concat!("../../../../resources/defaults/initial/", $lang, "/scope-definition.md")),
                "effort-estimation.md" => include_str!(concat!("../../../../resources/defaults/initial/", $lang, "/effort-estimation.md")),
                _ => return None,
            }
        };
    }
    Some(match language {
        DocumentLanguage::Vi => files!("vi"),
        DocumentLanguage::En => files!("en"),
    })
}

fn bundled_scaffolding(language: DocumentLanguage) -> &'static BundledScaffolding {
    match language {
        DocumentLanguage::Vi => &SCAFFOLDING_VI,
        DocumentLanguage::En => &SCAFFOLDING_EN,
    }
}

fn scaffolding_content(language: DocumentLanguage, file: &str) -> Option<&'static str> {
    macro_rules! files {
        ($lang:literal) => {
            match file {
                "architecture-overview.md" => include_str!(concat!("../../../../resources/defaults/scaffolding/", $lang, "/architecture-overview.md")),
                "scaffolding-plan.md" => include_str!(concat!("../../../../resources/defaults/scaffolding/", $lang, "/scaffolding-plan.md")),
                _ => return None,
            }
        };
    }
    Some(match language {
        DocumentLanguage::Vi => files!("vi"),
        DocumentLanguage::En => files!("en"),
    })
}

fn default_template(file: String, name: &str, text: &str) -> TemplateRef {
    TemplateRef {
        file,
        name: name.to_owned(),
        size: text.len() as u64,
        origin: TemplateOrigin::Default,
        updated_at: String::new(),
    }
}

/// The bundled Initial phase. Template refs point at `initial/<artifact id>.md`, as they do once
/// seeded into a project; `updatedAt` is empty because nothing has been written yet.
pub fn initial(language: DocumentLanguage) -> PhaseCustomization {
    let source = bundled(language);
    PhaseCustomization {
        prompt: source.prompt.clone(),
        steps: source
            .steps
            .iter()
            .map(|step| StepCustomization {
                id: step.id.clone(),
                instructions: step.instructions.clone(),
                artifacts: step
                    .artifacts
                    .iter()
                    .map(|artifact| ArtifactCustomization {
                        id: artifact.id.clone(),
                        name: artifact.name.clone(),
                        template: artifact
                            .template
                            .as_deref()
                            .and_then(|file| Some(default_template(template_ref(TemplatePhase::Initial, &artifact.id), file, content(language, file)?))),
                    })
                    .collect(),
            })
            .collect(),
    }
}

/// File name and content of the bundled template of an artifact, if it has one.
pub fn bundled_template(language: DocumentLanguage, artifact_id: &str) -> Option<(&'static str, &'static str)> {
    let file = bundled(language)
        .steps
        .iter()
        .flat_map(|step| &step.artifacts)
        .find(|artifact| artifact.id == artifact_id)?
        .template
        .as_deref()?;
    Some((file, content(language, file)?))
}

pub fn scaffolding(language: DocumentLanguage) -> ScaffoldingCustomization {
    let source = bundled_scaffolding(language);
    ScaffoldingCustomization {
        prompt: source.prompt.clone(),
        stages: source
            .stages
            .iter()
            .map(|stage| StageCustomization {
                id: stage.id.clone(),
                instructions: stage.instructions.clone(),
                template: stage
                    .template
                    .as_deref()
                    .and_then(|file| Some(default_template(template_ref(TemplatePhase::Scaffolding, &stage.id), file, scaffolding_content(language, file)?))),
            })
            .collect(),
    }
}

pub fn scaffolding_template(language: DocumentLanguage, stage_id: &str) -> Option<(&'static str, &'static str)> {
    let file = bundled_scaffolding(language).stages.iter().find(|stage| stage.id == stage_id)?.template.as_deref()?;
    Some((file, scaffolding_content(language, file)?))
}

#[cfg(test)]
mod tests {
    use super::super::STAGE_IDS;
    use super::*;

    #[test]
    fn every_language_bundles_the_four_scaffolding_stages_with_their_templates() {
        for language in [DocumentLanguage::Vi, DocumentLanguage::En] {
            let phase = scaffolding(language);
            assert!(phase.stages.iter().map(|s| s.id.as_str()).eq(STAGE_IDS));
            assert!(!phase.prompt.trim().is_empty());
            for stage in &phase.stages {
                assert!(!stage.instructions.trim().is_empty(), "{} has instructions", stage.id);
                let bundled = scaffolding_template(language, &stage.id);
                assert_eq!(stage.template.is_some(), bundled.is_some(), "{} template", stage.id);
                if let Some(template) = &stage.template {
                    assert_eq!(template.file, format!("scaffolding/{}.md", stage.id));
                }
            }
            assert!(scaffolding_template(language, "design").is_some());
            assert!(scaffolding_template(language, "plan").is_some());
        }
    }
}
