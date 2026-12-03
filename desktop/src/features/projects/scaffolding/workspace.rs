//! What Procheck does for the master of the Build stage, in the worktree of the target repository:
//! runs a task's verify command and keeps its output, commits a task, and records progress and the
//! definition of done in `plan.json`.
use std::fs;
use std::path::{Path, PathBuf};
use std::sync::Mutex;
use std::time::Duration;

use super::plan::{self, DodResult, Plan, Task, TaskState};
use super::target;
use crate::features::orchestrator::run::{VerifyOutcome, Workspace};
use crate::infra::process::{self, Launch, Output};

const VERIFY_TIMEOUT: Duration = Duration::from_secs(20 * 60);
const TAIL_LINES: usize = 40;
const TASK_TRAILER: &str = "Procheck-Task";

pub struct BuildWorkspace {
    worktree: PathBuf,
    plan_dir: PathBuf,
    plan_lock: Mutex<()>,
}

impl BuildWorkspace {
    pub fn new(worktree: PathBuf, plan_dir: PathBuf) -> Self {
        Self { worktree, plan_dir, plan_lock: Mutex::new(()) }
    }

    fn plan(&self) -> Result<Plan, String> {
        plan::read(&self.plan_dir).map_err(|e| e.to_string())?.ok_or_else(|| "plan.json is missing".to_owned())
    }

    fn task(&self, id: u32) -> Result<Task, String> {
        self.plan()?.tasks.into_iter().find(|t| t.id == id).ok_or_else(|| unknown_task(id))
    }

    fn update(&self, change: impl FnOnce(&mut Plan) -> Result<(), String>) -> Result<(), String> {
        let _guard = self.plan_lock.lock().unwrap_or_else(|e| e.into_inner());
        let mut plan = self.plan()?;
        change(&mut plan)?;
        plan::write(&self.plan_dir, &plan).map_err(|e| e.to_string())
    }

    fn update_task(&self, id: u32, change: impl FnOnce(&mut Task) -> Result<(), String>) -> Result<(), String> {
        self.update(|plan| change(plan.tasks.iter_mut().find(|t| t.id == id).ok_or_else(|| unknown_task(id))?))
    }

    fn git(&self, args: &[&str]) -> Result<Output, String> {
        target::run(&self.worktree, args).map_err(|e| e.to_string())
    }
}

impl Workspace for BuildWorkspace {
    fn worktree(&self) -> PathBuf {
        self.worktree.clone()
    }

    fn readable(&self) -> Vec<PathBuf> {
        vec![self.plan_dir.clone()]
    }

    fn verify(&self, task: u32, log_dir: &Path) -> Result<VerifyOutcome, String> {
        let command = self.task(task)?.verify;
        let launch = Launch { cwd: Some(&self.worktree), ..Default::default() };
        let (program, flag) = shell();
        let output = process::run(Path::new(program), [flag, command.as_str()], &launch, VERIFY_TIMEOUT).map_err(|e| e.to_string())?;
        let text = format!("$ {command}\n{}{}", output.stdout, output.stderr);
        let log = log_file(log_dir, task);
        fs::create_dir_all(log_dir).and_then(|()| fs::write(&log, &text)).map_err(|e| e.to_string())?;
        Ok(VerifyOutcome { passed: output.success(), exit_code: output.status.code(), log: log.display().to_string(), tail: tail(&text) })
    }

    fn commit(&self, task: Option<u32>, message: Option<&str>) -> Result<String, String> {
        let message = match (message, task) {
            (Some(message), _) => message.to_owned(),
            (None, Some(task)) => self.task(task)?.commit,
            (None, None) => return Err("a commit needs a task or a message".into()),
        };
        self.git(&["add", "-A"])?;
        if self.git(&["status", "--porcelain"])?.stdout.trim().is_empty() {
            return Err("nothing changed, so there is nothing to commit".into());
        }
        let trailer = task.map(|t| format!("{TASK_TRAILER}: {t}")).unwrap_or_else(|| format!("{TASK_TRAILER}: fix"));
        self.git(&["commit", "-q", "-m", &message, "-m", &trailer])?;
        let sha = self.git(&["rev-parse", "--short", "HEAD"])?.stdout.trim().to_owned();
        if let Some(task) = task {
            let recorded = sha.clone();
            self.update_task(task, |t| {
                t.sha = Some(recorded);
                Ok(())
            })?;
        }
        Ok(sha)
    }

    fn tick(&self, task: u32) -> Result<(), String> {
        self.update_task(task, |t| {
            if t.sha.is_none() {
                return Err(format!("commit task {task} before ticking it"));
            }
            t.state = TaskState::Done;
            Ok(())
        })
    }

    fn dod_set(&self, row: usize, passed: bool, evidence: &str) -> Result<(), String> {
        self.update(|plan| {
            let item = plan.dod.get_mut(row).ok_or_else(|| format!("the definition of done has no row {row}"))?;
            item.result = Some(if passed { DodResult::Pass } else { DodResult::Fail });
            item.evidence = Some(evidence.to_owned());
            Ok(())
        })
    }

    fn task_started(&self, task: u32) -> Result<bool, String> {
        Ok(self.task(task)?.state != TaskState::Pending)
    }

    fn start_task(&self, task: u32) -> Result<(), String> {
        self.update_task(task, |t| {
            if t.state == TaskState::Pending {
                t.state = TaskState::Running;
            }
            Ok(())
        })
    }
}

fn shell() -> (&'static str, &'static str) {
    if cfg!(windows) { ("cmd", "/C") } else { ("sh", "-c") }
}

fn log_file(dir: &Path, task: u32) -> PathBuf {
    let prefix = format!("task-{task}-");
    let attempts = fs::read_dir(dir).map(|entries| entries.flatten().filter(|e| e.file_name().to_string_lossy().starts_with(&prefix)).count()).unwrap_or(0);
    dir.join(format!("{prefix}{}.log", attempts + 1))
}

fn tail(text: &str) -> String {
    let lines: Vec<&str> = text.lines().collect();
    lines[lines.len().saturating_sub(TAIL_LINES)..].join("\n")
}

fn unknown_task(id: u32) -> String {
    format!("the plan has no task {id}")
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::features::projects::scaffolding::plan::DodItem;

    fn workspace(name: &str) -> (BuildWorkspace, PathBuf) {
        let dir = std::env::temp_dir().join(format!("procheck-build-{name}-{}", std::process::id()));
        let _ = fs::remove_dir_all(&dir);
        fs::create_dir_all(&dir).unwrap();
        let task = Task { id: 1, commit: "chore: one".into(), verify: "echo verified".into(), ..Default::default() };
        let dod = vec![DodItem { criterion: "builds".into(), how: "echo".into(), ..Default::default() }];
        plan::write(&dir, &Plan { tasks: vec![task], dod, ..Default::default() }).unwrap();
        (BuildWorkspace::new(dir.clone(), dir.clone()), dir)
    }

    #[test]
    fn verify_keeps_each_attempt_as_evidence() {
        let (workspace, dir) = workspace("verify");
        let logs = dir.join("verify");
        let first = workspace.verify(1, &logs).unwrap();
        assert!(first.passed && first.tail.contains("verified"));
        let second = workspace.verify(1, &logs).unwrap();
        assert!(first.log.ends_with("task-1-1.log") && second.log.ends_with("task-1-2.log"));
        assert!(workspace.verify(9, &logs).is_err());
        fs::remove_dir_all(&dir).unwrap();
    }

    #[test]
    fn progress_and_the_definition_of_done_are_recorded_in_the_plan() {
        let (workspace, dir) = workspace("progress");
        assert!(!workspace.task_started(1).unwrap());
        workspace.start_task(1).unwrap();
        assert!(workspace.task_started(1).unwrap());
        assert!(workspace.tick(1).unwrap_err().contains("commit task 1"));
        workspace.dod_set(0, true, "pnpm build passed").unwrap();
        assert!(workspace.dod_set(3, true, "").is_err());
        let plan = plan::read(&dir).unwrap().unwrap();
        assert_eq!(plan.tasks[0].state, TaskState::Running);
        assert_eq!(plan.dod[0].result, Some(DodResult::Pass));
        fs::remove_dir_all(&dir).unwrap();
    }
}
