//! What the Plan stage prepares besides its document: the target repository with the worktree the
//! Build stage works in, and the check of the tools the plan needs. Both are kept in
//! `scaffolding.json`.
use std::path::Path;

use super::environment::{self, ToolCheck};
use super::state;
use super::target::{self, Target};
use super::{ScaffoldingError, Stage, read_plan, require_open};
use crate::features::projects::artifacts::history;
use crate::features::projects::artifacts::{self, Loaded};
use crate::features::projects::registry::ProjectRegistry;

const STATE_FILE: &str = ".procheck/scaffolding.json";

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

pub fn recheck(registry: &ProjectRegistry, project_id: &str) -> Result<Vec<ToolCheck>, ScaffoldingError> {
    let loaded = artifacts::load(registry, project_id)?;
    require_open(&loaded)?;
    store_environment(&loaded)
}

/// Checks the tools of the plan on this PC and keeps the result.
pub fn store_environment(loaded: &Loaded) -> Result<Vec<ToolCheck>, ScaffoldingError> {
    let requirements = read_plan(loaded)?.map(|p| p.environment).unwrap_or_default();
    let checks = environment::check(&requirements);
    state::update(&loaded.dirs, |s| s.environment = checks.clone())?;
    Ok(checks)
}
