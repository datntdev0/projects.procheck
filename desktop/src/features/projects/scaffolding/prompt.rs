//! The first message of a stage session: the phase prompt, the stage instructions, the document to
//! write with its template, the inputs the user chose and the documents of earlier stages. The
//! wording around them is in `resources/prompts/scaffolding-stage.{vi,en}.md`.
use std::path::Path;

use super::Stage;
use super::plan::PLAN_FILE;
use super::target::Target;
use crate::features::orchestrator::tools::MAX_PARALLEL;
use crate::features::projects::DocumentLanguage;
use crate::features::projects::artifacts::prompt::{fill, phase_prompt};
use crate::features::projects::customization::ScaffoldingCustomization;

const TEMPLATE_VI: &str = include_str!("../../../../resources/prompts/scaffolding-stage.vi.md");
const TEMPLATE_EN: &str = include_str!("../../../../resources/prompts/scaffolding-stage.en.md");
const PLAN_VI: &str = include_str!("../../../../resources/prompts/scaffolding-plan.vi.md");
const PLAN_EN: &str = include_str!("../../../../resources/prompts/scaffolding-plan.en.md");
const DESIGN_VI: &str = include_str!("../../../../resources/prompts/scaffolding-design.vi.md");
const DESIGN_EN: &str = include_str!("../../../../resources/prompts/scaffolding-design.en.md");
const BUILD_VI: &str = include_str!("../../../../resources/prompts/scaffolding-build.vi.md");
const BUILD_EN: &str = include_str!("../../../../resources/prompts/scaffolding-build.en.md");
const VERIFY_VI: &str = include_str!("../../../../resources/prompts/scaffolding-verify.vi.md");
const VERIFY_EN: &str = include_str!("../../../../resources/prompts/scaffolding-verify.en.md");
const RESUME_VI: &str = include_str!("../../../../resources/prompts/scaffolding-resume.vi.md");
const RESUME_EN: &str = include_str!("../../../../resources/prompts/scaffolding-resume.en.md");

struct Words {
    none: &'static str,
    template: &'static str,
    no_template: &'static str,
    notes: &'static str,
    stages: [&'static str; 4],
}

const VI: Words = Words {
    none: "(chưa có)",
    template: "Theo cấu trúc của mẫu .procheck/templates/{file}.",
    no_template: "Không có mẫu: hãy tự chọn cấu trúc phù hợp.",
    notes: "## Ghi chú thêm của người dùng\n\n{notes}",
    stages: ["Thiết kế", "Lập kế hoạch", "Xây dựng", "Kiểm chứng"],
};

const EN: Words = Words {
    none: "(none)",
    template: "Follow the structure of the template .procheck/templates/{file}.",
    no_template: "No template: choose a fitting structure.",
    notes: "## Additional notes from the user\n\n{notes}",
    stages: ["Design", "Plan", "Build", "Verify"],
};

pub struct KickoffInput<'a> {
    pub language: DocumentLanguage,
    pub project: &'a str,
    pub client: Option<&'a str>,
    pub phase: &'a ScaffoldingCustomization,
    pub stage: Stage,
    pub inputs: &'a [String],
    pub notes: Option<&'a str>,
    pub previous: &'a [String],
    pub target: Option<&'a Target>,
}

pub fn kickoff(input: &KickoffInput<'_>) -> String {
    let (words, template, plan, design) = match input.language {
        DocumentLanguage::Vi => (&VI, TEMPLATE_VI, PLAN_VI, DESIGN_VI),
        DocumentLanguage::En => (&EN, TEMPLATE_EN, PLAN_EN, DESIGN_EN),
    };
    let stage_extra = match (input.stage, input.target) {
        (Stage::Plan, Some(target)) => section(&fill(plan, &[("worktree", &target.worktree), ("branch", &target.branch), ("base", &target.base)])),
        (Stage::Design, _) => section(design),
        _ => String::new(),
    };
    let notes = input.notes.map(|n| section(&fill(words.notes, &[("notes", n.trim())]))).unwrap_or_default();
    let extra = format!("{stage_extra}{notes}");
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
            ("extra", &extra),
        ],
    )
}

pub struct RunInput<'a> {
    pub stage: Stage,
    pub language: DocumentLanguage,
    pub project: &'a str,
    pub client: Option<&'a str>,
    pub phase: &'a ScaffoldingCustomization,
    pub project_dir: &'a Path,
    pub target: &'a Target,
}

pub fn run_kickoff(input: &RunInput<'_>) -> String {
    let template = match (input.stage, input.language) {
        (Stage::Verify, DocumentLanguage::Vi) => VERIFY_VI,
        (Stage::Verify, DocumentLanguage::En) => VERIFY_EN,
        (_, DocumentLanguage::Vi) => BUILD_VI,
        (_, DocumentLanguage::En) => BUILD_EN,
    };
    let customization = input.phase.stages.iter().find(|s| s.id == input.stage.key());
    fill(
        template,
        &[
            ("phase_prompt", &phase_prompt(&input.phase.prompt, input.project, input.client)),
            ("instructions", customization.map_or("", |s| s.instructions.trim())),
            ("worktree", &input.target.worktree),
            ("branch", &input.target.branch),
            ("plan", &absolute(input.project_dir, &Stage::Plan.document_path().unwrap_or_default())),
            ("plan_file", &plan_file(input.project_dir)),
            ("design", &absolute(input.project_dir, &Stage::Design.document_path().unwrap_or_default())),
            ("max_parallel", &MAX_PARALLEL.to_string()),
        ],
    )
}

pub fn resume(language: DocumentLanguage, project_dir: &Path) -> String {
    let template = match language {
        DocumentLanguage::Vi => RESUME_VI,
        DocumentLanguage::En => RESUME_EN,
    };
    fill(template.trim(), &[("plan_file", &plan_file(project_dir))])
}

fn section(text: &str) -> String {
    format!("{}\n\n", text.trim_end())
}

fn plan_file(project_dir: &Path) -> String {
    absolute(project_dir, &format!("{}/{PLAN_FILE}", super::SCAFFOLDING_DIR))
}

fn absolute(dir: &Path, relative: &str) -> String {
    dir.join(relative).display().to_string()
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
            notes: Some("Keep it to one VM."),
            previous: &[],
            target: None,
        });
        assert!(prompt.contains("## Current stage: Design"));
        assert!(prompt.contains("## Additional notes from the user\n\nKeep it to one VM.\n\n## Rules"));
        assert!(prompt.contains("Write artifacts/scaffolding/architecture-overview.md."));
        assert!(prompt.contains(".procheck/templates/scaffolding/design.md"));
        assert!(prompt.contains("- artifacts/initial/scope/scope.md\n- sources/brief.md"));
        assert!(!prompt.contains("{client}"));
        assert!(!prompt.contains("{extra}") && !prompt.contains("plan.json"));
        assert!(prompt.contains("artifacts/scaffolding/design.json") && prompt.contains("\"notChosen\""));
        assert!(prompt.contains("artifacts/scaffolding/component-diagram.svg") && prompt.contains("#006AFE"));
    }

    #[test]
    fn the_plan_kickoff_points_at_the_worktree_and_the_plan_file() {
        let phase = defaults::scaffolding(DocumentLanguage::Vi);
        let target = Target {
            path: "D:/src/app".into(),
            kind: super::super::target::TargetKind::Existing,
            base: "main".into(),
            branch: "scaffold/initial".into(),
            worktree: r"C:\p\.procheck\worktrees\scaffold".into(),
            dirty: false,
        };
        let previous = ["artifacts/scaffolding/architecture-overview.md".to_owned()];
        let prompt = kickoff(&KickoffInput {
            language: DocumentLanguage::Vi,
            project: "Billing",
            client: Some("Acme"),
            phase: &phase,
            stage: Stage::Plan,
            inputs: &[],
            notes: None,
            previous: &previous,
            target: Some(&target),
        });
        assert!(prompt.contains(r"C:\p\.procheck\worktrees\scaffold (nhánh scaffold/initial, tạo từ main)"));
        assert!(prompt.contains("artifacts/scaffolding/plan.json"));
        assert!(prompt.contains("- artifacts/scaffolding/architecture-overview.md"));
    }

    #[test]
    fn the_build_kickoff_points_the_master_at_the_worktree_and_the_approved_plan() {
        let phase = defaults::scaffolding(DocumentLanguage::En);
        let target = Target {
            path: "D:/src/app".into(),
            kind: super::super::target::TargetKind::Existing,
            base: "main".into(),
            branch: "scaffold/initial".into(),
            worktree: "C:/p/.procheck/worktrees/scaffold".into(),
            dirty: false,
        };
        let prompt = run_kickoff(&RunInput {
            stage: Stage::Build,
            language: DocumentLanguage::En,
            project: "Billing",
            client: None,
            phase: &phase,
            project_dir: Path::new("C:/p"),
            target: &target,
        });
        assert!(prompt.contains("Worktree: C:/p/.procheck/worktrees/scaffold (branch scaffold/initial)"));
        assert!(prompt.contains("plan.json") && prompt.contains("At most 4 run at once"));
        assert!(!prompt.contains("{plan") && !prompt.contains("{max_parallel}") && !prompt.contains("{design}"));
        let verify = run_kickoff(&RunInput {
            stage: Stage::Verify,
            language: DocumentLanguage::Vi,
            project: "Billing",
            client: None,
            phase: &phase,
            project_dir: Path::new("C:/p"),
            target: &target,
        });
        assert!(verify.contains("## Stage hiện tại: Kiểm chứng") && verify.contains("dod_set"));
        assert!(resume(DocumentLanguage::En, Path::new("C:/p")).contains("plan.json"));
    }
}
