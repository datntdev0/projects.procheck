//! What the Plan stage prepares besides its document: the target repository with the worktree the
//! Build stage works in, and the check of the tools the plan needs. Both are kept in
//! `scaffolding.json`.
use std::path::{Path, PathBuf};

use super::environment::{self, ToolCheck};
use super::plan::Requirement;
use super::session::StageContext;
use super::state;
use super::target::{self, Target};
use super::{SCAFFOLDING_DIR, ScaffoldingError, Stage, read_plan, require_open};
use crate::agents::cli::AgentId;
use crate::agents::oneshot::{self, CliRun};
use crate::agents::usage::ToolAccess;
use crate::features::projects::DocumentLanguage;
use crate::features::projects::artifacts::history;
use crate::features::projects::artifacts::prompt::fill;
use crate::features::projects::artifacts::{self, Loaded};
use crate::features::projects::registry::ProjectRegistry;

const STATE_FILE: &str = ".procheck/scaffolding.json";
const CHECK_VI: &str = include_str!("../../../../resources/prompts/scaffolding-environment.vi.md");
const CHECK_EN: &str = include_str!("../../../../resources/prompts/scaffolding-environment.en.md");

/// Links an existing work tree as the target (`path`), or creates a new one when `path` is `None`.
pub fn set_target(registry: &ProjectRegistry, project_id: &str, path: Option<&Path>) -> Result<Target, ScaffoldingError> {
    let loaded = artifacts::load(registry, project_id)?;
    require_open(&loaded)?;
    let current = state::read(&loaded.dirs)?;
    if current.stage < Stage::Plan || current.record(Stage::Plan).session.is_some() {
        return Err(ScaffoldingError::InvalidStage);
    }
    let target = match path {
        Some(path) => target::link(&loaded.dirs, path)?,
        None => target::create(&loaded.dirs)?,
    };
    state::update(&loaded.dirs, |s| s.target = Some(target.clone()))?;
    history::ensure(&loaded.dirs)?;
    history::commit(&loaded.dirs, &[STATE_FILE, "procheck.json"], "scaffolding/plan: target repository", &[("Procheck-By", "user")])?;
    log::info!("scaffolding: project {project_id} builds in {} ({:?})", target.path, target.kind);
    Ok(target)
}

/// Has an agent check the tools of the plan on this PC; when it cannot answer, Procheck checks them
/// itself. Keeps the result.
pub fn recheck_with_agent(ctx: &StageContext<'_>, project_id: &str) -> Result<Vec<ToolCheck>, ScaffoldingError> {
    let loaded = artifacts::load(ctx.registry, project_id)?;
    require_open(&loaded)?;
    let requirements = requirements(&loaded)?;
    if requirements.is_empty() {
        return keep(&loaded, Vec::new());
    }
    let checks = agent_check(ctx, &loaded, &requirements).unwrap_or_else(|| environment::check(&requirements));
    keep(&loaded, checks)
}

/// Marks a tool as checked by the user, or takes that back.
pub fn confirm_tool(registry: &ProjectRegistry, project_id: &str, tool: &str, confirmed: bool) -> Result<Vec<ToolCheck>, ScaffoldingError> {
    let loaded = artifacts::load(registry, project_id)?;
    require_open(&loaded)?;
    let mut checks = Vec::new();
    state::update(&loaded.dirs, |s| {
        s.confirmed_tools.retain(|t| !t.eq_ignore_ascii_case(tool));
        if confirmed {
            s.confirmed_tools.push(tool.to_owned());
        }
        checks = environment::with_confirmed(std::mem::take(&mut s.environment), &s.confirmed_tools);
        s.environment = checks.clone();
    })?;
    Ok(checks)
}

/// The tools as last checked, when they still are the tools of the plan; otherwise checks them again.
pub fn current_environment(loaded: &Loaded) -> Result<Vec<ToolCheck>, ScaffoldingError> {
    let requirements = requirements(loaded)?;
    let stored = state::read(&loaded.dirs)?.environment;
    let same = stored.len() == requirements.len() && stored.iter().zip(&requirements).all(|(c, r)| c.tool == r.tool);
    if same { Ok(stored) } else { store_environment(loaded) }
}

/// Checks the tools of the plan on this PC and keeps the result.
pub fn store_environment(loaded: &Loaded) -> Result<Vec<ToolCheck>, ScaffoldingError> {
    let checks = environment::check(&requirements(loaded)?);
    keep(loaded, checks)
}

fn requirements(loaded: &Loaded) -> Result<Vec<Requirement>, ScaffoldingError> {
    Ok(read_plan(loaded)?.map(|p| p.environment).unwrap_or_default())
}

fn keep(loaded: &Loaded, checks: Vec<ToolCheck>) -> Result<Vec<ToolCheck>, ScaffoldingError> {
    let mut kept = Vec::new();
    state::update(&loaded.dirs, |s| {
        kept = environment::with_confirmed(checks, &s.confirmed_tools);
        s.environment = kept.clone();
    })?;
    Ok(kept)
}

fn agent_check(ctx: &StageContext<'_>, loaded: &Loaded, requirements: &[Requirement]) -> Option<Vec<ToolCheck>> {
    let settings = loaded.settings.as_ref()?;
    let agent = settings.cli;
    let agent_settings = match agent {
        AgentId::Claude => &ctx.claude,
        AgentId::Codex => &ctx.codex,
    };
    let model = settings.model.as_deref().or(agent_settings.model.as_deref());
    let home = ctx.cli_dir.join(agent.key());
    let cwd = check_dir(loaded);
    let prompt = check_prompt(loaded.manifest.document_language.unwrap_or(DocumentLanguage::En), requirements);
    let run = CliRun {
        agent,
        bin: None,
        home: &home,
        cwd: &cwd,
        model,
        session: None,
        access: ToolAccess::Agent { write_dir: SCAFFOLDING_DIR },
        prompt: &prompt,
        require_text: true,
    };
    let execution = oneshot::run_cli(&run, &mut |_| {}, &mut |_| {});
    if let Some(failure) = &execution.failure {
        log::warn!("scaffolding: the agent could not check the environment ({failure:?}); Procheck checks it");
        return None;
    }
    let reports = environment::parse_reports(&execution.outcome.text);
    if reports.is_none() {
        log::warn!("scaffolding: the agent's environment check had no report; Procheck checks it");
    }
    reports.map(|reports| environment::from_reports(requirements, &reports))
}

fn check_dir(loaded: &Loaded) -> PathBuf {
    let target = state::read(&loaded.dirs).ok().and_then(|s| s.target);
    target.map(|t| PathBuf::from(t.worktree)).filter(|dir| dir.is_dir()).unwrap_or_else(|| loaded.dirs.root.clone())
}

fn check_prompt(language: DocumentLanguage, requirements: &[Requirement]) -> String {
    let template = match language {
        DocumentLanguage::Vi => CHECK_VI,
        DocumentLanguage::En => CHECK_EN,
    };
    let tools: Vec<String> = requirements
        .iter()
        .map(|r| match r.min_version.as_deref().filter(|v| !v.trim().is_empty()) {
            Some(min) => format!("- {} (>= {min})", r.tool),
            None => format!("- {}", r.tool),
        })
        .collect();
    fill(template.trim(), &[("tools", &tools.join("\n"))])
}
