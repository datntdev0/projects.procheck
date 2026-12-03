//! The first message of a stage session: the phase prompt, the stage instructions, the document to
//! write with its template, the inputs the user chose and the documents of earlier stages. The
//! wording around them is in `resources/prompts/scaffolding-stage.{vi,en}.md`.
use super::Stage;
use crate::features::projects::DocumentLanguage;
use crate::features::projects::artifacts::prompt::{fill, phase_prompt};
use crate::features::projects::customization::ScaffoldingCustomization;

const TEMPLATE_VI: &str = include_str!("../../../../resources/prompts/scaffolding-stage.vi.md");
const TEMPLATE_EN: &str = include_str!("../../../../resources/prompts/scaffolding-stage.en.md");

struct Words {
    none: &'static str,
    template: &'static str,
    no_template: &'static str,
    stages: [&'static str; 4],
}

const VI: Words = Words {
    none: "(chưa có)",
    template: "Theo cấu trúc của mẫu .procheck/templates/{file}.",
    no_template: "Không có mẫu: hãy tự chọn cấu trúc phù hợp.",
    stages: ["Thiết kế", "Lập kế hoạch", "Xây dựng", "Kiểm chứng"],
};

const EN: Words = Words {
    none: "(none)",
    template: "Follow the structure of the template .procheck/templates/{file}.",
    no_template: "No template: choose a fitting structure.",
    stages: ["Design", "Plan", "Build", "Verify"],
};

pub struct KickoffInput<'a> {
    pub language: DocumentLanguage,
    pub project: &'a str,
    pub client: Option<&'a str>,
    pub phase: &'a ScaffoldingCustomization,
    pub stage: Stage,
    pub inputs: &'a [String],
    pub previous: &'a [String],
}

pub fn kickoff(input: &KickoffInput<'_>) -> String {
    let (words, template) = match input.language {
        DocumentLanguage::Vi => (&VI, TEMPLATE_VI),
        DocumentLanguage::En => (&EN, TEMPLATE_EN),
    };
    let customization = input.phase.stages.iter().find(|s| s.id == input.stage.key());
    let template_line = match customization.and_then(|s| s.template.as_ref()) {
        Some(t) => fill(words.template, &[("file", &t.file)]),
        None => words.no_template.to_owned(),
    };
    let output = input.stage.document().map(|d| format!("{}/{d}", super::SCAFFOLDING_DIR)).unwrap_or_default();
    fill(
        template,
        &[
            ("phase_prompt", &phase_prompt(&input.phase.prompt, input.project, input.client)),
            ("stage_name", words.stages[input.stage.index()]),
            ("instructions", customization.map_or("", |s| s.instructions.trim())),
            ("output", &output),
            ("template", &template_line),
            ("inputs", &list(input.inputs, words)),
            ("previous", &list(input.previous, words)),
        ],
    )
}

fn list(paths: &[String], words: &Words) -> String {
    if paths.is_empty() {
        return words.none.to_owned();
    }
    paths.iter().map(|p| format!("- {p}")).collect::<Vec<_>>().join("\n")
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::features::projects::customization::defaults;

    #[test]
    fn the_kickoff_names_the_document_its_template_and_the_chosen_inputs() {
        let phase = defaults::scaffolding(DocumentLanguage::En);
        let inputs = ["artifacts/initial/scope/scope.md".to_owned(), "sources/brief.md".to_owned()];
        let prompt = kickoff(&KickoffInput {
            language: DocumentLanguage::En,
            project: "Billing",
            client: None,
            phase: &phase,
            stage: Stage::Design,
            inputs: &inputs,
            previous: &[],
        });
        assert!(prompt.contains("## Current stage: Design"));
        assert!(prompt.contains("Write artifacts/scaffolding/architecture-overview.md."));
        assert!(prompt.contains(".procheck/templates/scaffolding/design.md"));
        assert!(prompt.contains("- artifacts/initial/scope/scope.md\n- sources/brief.md"));
        assert!(!prompt.contains("{client}"));
    }
}
