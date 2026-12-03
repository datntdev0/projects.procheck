//! `artifacts\scaffolding\plan.json`: the plan the Plan stage's agent writes next to
//! `scaffolding-plan.md`. Tasks run in order, one commit each; the subtasks of a task run in
//! parallel, so the paths they own must not overlap. The Build stage ticks tasks and the Verify stage
//! fills the definition of done.
use std::collections::HashSet;
use std::path::Path;

use serde::{Deserialize, Serialize};

use crate::infra::storage::{StorageResult, json_file};

pub const PLAN_FILE: &str = "plan.json";

#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Plan {
    pub tasks: Vec<Task>,
    pub dod: Vec<DodItem>,
    pub out_of_scope: Vec<String>,
    pub environment: Vec<Requirement>,
}

#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Task {
    pub id: u32,
    pub commit: String,
    pub summary: String,
    pub verify: String,
    pub state: TaskState,
    pub sha: Option<String>,
    pub subtasks: Vec<Subtask>,
}

#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum TaskState {
    #[default]
    Pending,
    Running,
    Done,
}

#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Subtask {
    pub id: String,
    pub summary: String,
    pub owns: Vec<String>,
}

#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct DodItem {
    pub criterion: String,
    pub how: String,
    pub result: Option<DodResult>,
    pub evidence: Option<String>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum DodResult {
    Pass,
    Fail,
}

/// A tool the scaffold needs on this PC, with the lowest version it accepts (`21`, `20.11`).
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Requirement {
    pub tool: String,
    pub min_version: Option<String>,
}

/// Something that keeps the plan from being approved.
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(tag = "code", rename_all = "camelCase", rename_all_fields = "camelCase")]
pub enum PlanIssue {
    NoTasks,
    NoDod,
    DuplicateTask { id: u32 },
    EmptyVerify { task: u32 },
    NoSubtasks { task: u32 },
    SubtaskId { task: u32, subtask: String },
    NoOwns { subtask: String },
    OverlappingOwns { task: u32, first: String, second: String, path: String },
}

pub fn read(dir: &Path) -> StorageResult<Option<Plan>> {
    json_file::read(&dir.join(PLAN_FILE))
}

pub fn validate(plan: &Plan) -> Vec<PlanIssue> {
    let mut issues = Vec::new();
    if plan.tasks.is_empty() {
        issues.push(PlanIssue::NoTasks);
    }
    if plan.dod.is_empty() {
        issues.push(PlanIssue::NoDod);
    }
    let mut ids = HashSet::new();
    for task in &plan.tasks {
        if !ids.insert(task.id) {
            issues.push(PlanIssue::DuplicateTask { id: task.id });
        }
        issues.extend(task_issues(task));
    }
    issues
}

fn task_issues(task: &Task) -> Vec<PlanIssue> {
    let mut issues = Vec::new();
    if task.verify.trim().is_empty() {
        issues.push(PlanIssue::EmptyVerify { task: task.id });
    }
    if task.subtasks.is_empty() {
        issues.push(PlanIssue::NoSubtasks { task: task.id });
    }
    let prefix = format!("{}.", task.id);
    for subtask in &task.subtasks {
        if !subtask.id.starts_with(&prefix) {
            issues.push(PlanIssue::SubtaskId { task: task.id, subtask: subtask.id.clone() });
        }
        if subtask.owns.iter().all(|o| o.trim().is_empty()) {
            issues.push(PlanIssue::NoOwns { subtask: subtask.id.clone() });
        }
    }
    issues.extend(overlaps(task));
    issues
}

fn overlaps(task: &Task) -> Vec<PlanIssue> {
    let mut issues = Vec::new();
    for (i, first) in task.subtasks.iter().enumerate() {
        for second in &task.subtasks[i + 1..] {
            if let Some(path) = shared_path(&first.owns, &second.owns) {
                issues.push(PlanIssue::OverlappingOwns {
                    task: task.id,
                    first: first.id.clone(),
                    second: second.id.clone(),
                    path,
                });
            }
        }
    }
    issues
}

fn shared_path(a: &[String], b: &[String]) -> Option<String> {
    a.iter().find_map(|x| b.iter().find(|y| contains(x, y) || contains(y, x)).map(|_| x.clone()))
}

/// Whether the owned path `outer` covers `inner` (`src/` covers `src/app.ts`; `src` covers `src/a`).
pub fn contains(outer: &str, inner: &str) -> bool {
    let outer = normalized(outer);
    let inner = normalized(inner);
    !outer.is_empty() && (outer == inner || outer == "." || inner.starts_with(&format!("{outer}/")))
}

fn normalized(path: &str) -> String {
    path.trim().replace('\\', "/").trim_start_matches("./").trim_end_matches('/').to_lowercase()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn subtask(id: &str, owns: &[&str]) -> Subtask {
        Subtask { id: id.into(), summary: String::new(), owns: owns.iter().map(|s| (*s).to_owned()).collect() }
    }

    fn task(id: u32, subtasks: Vec<Subtask>) -> Task {
        Task { id, commit: "chore: x".into(), summary: String::new(), verify: "pnpm test".into(), subtasks, ..Default::default() }
    }

    fn plan(tasks: Vec<Task>) -> Plan {
        Plan { tasks, dod: vec![DodItem { criterion: "builds".into(), how: "pnpm build".into(), ..Default::default() }], ..Default::default() }
    }

    #[test]
    fn a_plan_with_disjoint_owns_has_no_issues() {
        let good = plan(vec![task(1, vec![subtask("1.1", &["docs/"]), subtask("1.2", &["src/"])]), task(2, vec![subtask("2.1", &["src/"])])]);
        assert_eq!(validate(&good), []);
    }

    #[test]
    fn subtasks_of_one_task_cannot_own_the_same_paths() {
        let bad = plan(vec![task(1, vec![subtask("1.1", &["src"]), subtask("1.2", &["src\\api\\routes.ts"])])]);
        assert_eq!(validate(&bad), [PlanIssue::OverlappingOwns { task: 1, first: "1.1".into(), second: "1.2".into(), path: "src".into() }]);
    }

    #[test]
    fn missing_parts_are_reported() {
        assert_eq!(validate(&Plan::default()), [PlanIssue::NoTasks, PlanIssue::NoDod]);
        let mut odd = task(1, vec![subtask("2.1", &[])]);
        odd.verify = " ".into();
        assert_eq!(validate(&plan(vec![odd, task(1, vec![subtask("1.1", &["a"])])])), [
            PlanIssue::EmptyVerify { task: 1 },
            PlanIssue::SubtaskId { task: 1, subtask: "2.1".into() },
            PlanIssue::NoOwns { subtask: "2.1".into() },
            PlanIssue::DuplicateTask { id: 1 },
        ]);
    }

    #[test]
    fn owned_paths_cover_their_subfolders_only() {
        assert!(contains("src/", "src/app.ts"));
        assert!(contains("./src", "SRC/App.ts"));
        assert!(!contains("src", "srcx/app.ts"));
        assert!(contains(".", "anything"));
    }
}
