//! `.procheck\scaffolding.json`: the stage the phase is at and, per stage, its agent session, the
//! inputs the user chose, the rounds the agent wrote and the approval. Versioned with the project.
use std::collections::BTreeMap;

use serde::{Deserialize, Serialize};

use super::Stage;
use super::environment::ToolCheck;
use super::target::{CommitLine, Target};
use crate::features::projects::layout::ProjectDirectories;
use crate::infra::storage::{StorageResult, json_file};

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct State {
    pub stage: Stage,
    pub stages: BTreeMap<Stage, StageRecord>,
    pub target: Option<Target>,
    pub environment: Vec<ToolCheck>,
    /// Tools the user confirmed by hand on the environment check.
    pub confirmed_tools: Vec<String>,
    pub handoff: Option<Handoff>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Handoff {
    pub at: String,
    pub repository: String,
    pub branch: String,
    pub base: String,
    pub commits: Vec<CommitLine>,
}

impl State {
    pub fn record(&self, stage: Stage) -> StageRecord {
        self.stages.get(&stage).cloned().unwrap_or_default()
    }
}

#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct StageRecord {
    pub session: Option<String>,
    pub inputs: Vec<String>,
    /// What the user added for the agent when starting the stage.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub notes: Option<String>,
    pub rounds: u32,
    pub approved: Option<Approval>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Approval {
    pub at: String,
    pub commit: Option<String>,
}

pub fn read(dirs: &ProjectDirectories) -> StorageResult<State> {
    Ok(json_file::read(&dirs.scaffolding_state_file())?.unwrap_or_default())
}

pub fn update<T>(dirs: &ProjectDirectories, change: impl FnOnce(&mut State) -> T) -> StorageResult<T> {
    let mut state = read(dirs)?;
    let result = change(&mut state);
    json_file::write(&dirs.scaffolding_state_file(), &state)?;
    Ok(result)
}

pub fn update_record<T>(dirs: &ProjectDirectories, stage: Stage, change: impl FnOnce(&mut StageRecord) -> T) -> StorageResult<T> {
    update(dirs, |state| change(state.stages.entry(stage).or_default()))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_missing_file_is_the_design_stage_without_records_and_records_round_trip() {
        let dir = std::env::temp_dir().join(format!("procheck-scaffolding-state-{}", std::process::id()));
        let dirs = ProjectDirectories::new(&dir);
        let state = read(&dirs).unwrap();
        assert_eq!(state.stage, Stage::Design);
        assert!(state.stages.is_empty());

        std::fs::create_dir_all(dirs.procheck_dir()).unwrap();
        update_record(&dirs, Stage::Design, |r| r.inputs = vec!["sources/brief.md".into()]).unwrap();
        let state = read(&dirs).unwrap();
        assert_eq!(state.record(Stage::Design).inputs, ["sources/brief.md"]);
        assert_eq!(state.record(Stage::Plan), StageRecord::default());
        std::fs::remove_dir_all(&dir).unwrap();
    }
}
