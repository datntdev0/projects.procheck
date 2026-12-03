//! The repository the scaffold is built in: a work tree the user links, or a new one Procheck creates
//! in `<project>\repository\`. The agents never touch its work tree: they work in a git worktree in
//! `.procheck\worktrees\scaffold\`, on the branch `scaffold/initial` made from the base branch.
use std::ffi::OsStr;
use std::fs;
use std::path::{Path, PathBuf};
use std::time::Duration;

use serde::{Deserialize, Serialize};

use crate::features::projects::layout::ProjectDirectories;
use crate::features::projects::repository::{self, RepositoryStatus};
use crate::features::projects::{ProjectManifest, artifacts::history::HistoryError};
use crate::infra::git;
use crate::infra::process::{Output, RunError};
use crate::infra::storage::json_file;

pub const BRANCH: &str = "scaffold/initial";
const WORKTREE: &str = "scaffold";
const NEW_REPOSITORY_DIR: &str = "repository";
const GIT_TIMEOUT: Duration = Duration::from_secs(60);

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CommitLine {
    pub sha: String,
    pub subject: String,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum TargetKind {
    Existing,
    New,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Target {
    pub path: String,
    pub kind: TargetKind,
    pub base: String,
    pub branch: String,
    pub worktree: String,
    /// The linked work tree had uncommitted changes: they are not part of the base branch.
    #[serde(default)]
    pub dirty: bool,
}

#[derive(Debug)]
pub enum TargetError {
    Repository(RepositoryStatus),
    /// The repository has no commit to branch from.
    NoCommits,
    Git(HistoryError),
    Io(std::io::Error),
}

impl TargetError {
    pub fn code(&self) -> &'static str {
        match self {
            Self::Repository(RepositoryStatus::GitMissing) | Self::Git(HistoryError::GitMissing) => "gitMissing",
            Self::Repository(RepositoryStatus::NotFound) => "repositoryNotFound",
            Self::Repository(_) => "notRepository",
            Self::NoCommits => "noCommits",
            Self::Git(_) => "git",
            Self::Io(_) => "io",
        }
    }
}

impl std::fmt::Display for TargetError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            Self::Repository(status) => write!(f, "the folder cannot be used as the repository: {status:?}"),
            Self::NoCommits => write!(f, "the repository has no commit to branch from"),
            Self::Git(e) => write!(f, "{e}"),
            Self::Io(e) => write!(f, "I/O error: {e}"),
        }
    }
}

impl std::error::Error for TargetError {}

impl From<std::io::Error> for TargetError {
    fn from(e: std::io::Error) -> Self {
        Self::Io(e)
    }
}

/// Links an existing work tree and prepares the worktree from its current branch.
pub fn link(dirs: &ProjectDirectories, path: &Path) -> Result<Target, TargetError> {
    let info = repository::inspect(path);
    if info.status != RepositoryStatus::Ready {
        return Err(TargetError::Repository(info.status));
    }
    let root = PathBuf::from(info.root.unwrap_or_else(|| path.display().to_string()));
    if run(&root, &["rev-parse", "--verify", "--quiet", "HEAD"]).is_err() {
        return Err(TargetError::NoCommits);
    }
    let base = info.branch.unwrap_or_else(|| "HEAD".to_owned());
    prepare(dirs, &root, TargetKind::Existing, base, info.clean == Some(false))
}

/// Creates `<project>\repository\` with a first empty commit and prepares the worktree.
pub fn create(dirs: &ProjectDirectories) -> Result<Target, TargetError> {
    let root = dirs.root.join(NEW_REPOSITORY_DIR);
    fs::create_dir_all(&root)?;
    if repository::inspect(&root).status != RepositoryStatus::Ready {
        run(&root, &["init", "--quiet"])?;
    }
    if run(&root, &["rev-parse", "--verify", "--quiet", "HEAD"]).is_err() {
        run(&root, &["commit", "--quiet", "--allow-empty", "-m", "chore: initial commit"])?;
    }
    let base = run(&root, &["branch", "--show-current"])?.stdout.trim().to_owned();
    prepare(dirs, &root, TargetKind::New, base, false)
}

pub fn worktree_dir(dirs: &ProjectDirectories) -> PathBuf {
    dirs.worktrees_dir().join(WORKTREE)
}

/// Whether the worktree is still registered in the repository and present on disk.
pub fn worktree_ready(target: &Target) -> bool {
    let listed = run(Path::new(&target.path), &["worktree", "list", "--porcelain"]).map(|o| o.stdout).unwrap_or_default();
    let wanted = comparable(Path::new(&target.worktree));
    Path::new(&target.worktree).is_dir() && listed.lines().filter_map(|l| l.strip_prefix("worktree ")).any(|p| comparable(Path::new(p)) == wanted)
}

pub fn commits(target: &Target) -> Result<Vec<CommitLine>, TargetError> {
    let range = format!("{}..{}", target.base, target.branch);
    let log = run(Path::new(&target.path), &["log", "--reverse", "--format=%h%x09%s", &range])?.stdout;
    Ok(log.lines().filter_map(|l| l.split_once('\t')).map(|(sha, subject)| CommitLine { sha: sha.to_owned(), subject: subject.to_owned() }).collect())
}

pub fn remove_worktree(target: &Target) -> Result<(), TargetError> {
    if worktree_ready(target) {
        run(Path::new(&target.path), &["worktree", "remove", "--force", &target.worktree])?;
    }
    let _ = run(Path::new(&target.path), &["worktree", "prune"]);
    Ok(())
}

fn prepare(dirs: &ProjectDirectories, root: &Path, kind: TargetKind, base: String, dirty: bool) -> Result<Target, TargetError> {
    let worktree = worktree_dir(dirs);
    let target = Target {
        path: root.display().to_string(),
        kind,
        base,
        branch: BRANCH.to_owned(),
        worktree: worktree.display().to_string(),
        dirty,
    };
    if !worktree_ready(&target) {
        fs::create_dir_all(dirs.worktrees_dir())?;
        let _ = run(root, &["worktree", "prune"]);
        run(root, &["worktree", "add", "--quiet", "-B", BRANCH, &target.worktree, &target.base])?;
    }
    link_manifest(dirs, &target.path)?;
    Ok(target)
}

/// The project's manifest points at the repository, so SDLC uses the same one.
fn link_manifest(dirs: &ProjectDirectories, path: &str) -> Result<(), TargetError> {
    let file = dirs.manifest_file();
    let Some(manifest) = json_file::read::<ProjectManifest>(&file).map_err(|e| TargetError::Git(HistoryError::Storage(e)))? else {
        return Ok(());
    };
    if manifest.repository.as_deref() == Some(path) {
        return Ok(());
    }
    let next = ProjectManifest { repository: Some(path.to_owned()), ..manifest };
    json_file::write(&file, &next).map_err(|e| TargetError::Git(HistoryError::Storage(e)))
}

pub fn run(dir: &Path, args: &[&str]) -> Result<Output, TargetError> {
    let mut full: Vec<&OsStr> = vec![OsStr::new("-C"), dir.as_os_str()];
    full.extend(args.iter().map(OsStr::new));
    let output = git::run(full, GIT_TIMEOUT).map_err(|e| match e {
        RunError::Spawn(_) => TargetError::Git(HistoryError::GitMissing),
        other => TargetError::Git(HistoryError::Failed(other.to_string())),
    })?;
    if output.success() {
        Ok(output)
    } else {
        Err(TargetError::Git(HistoryError::Failed(output.stderr.trim().to_owned())))
    }
}

fn comparable(path: &Path) -> String {
    path.display().to_string().replace('\\', "/").trim_end_matches('/').to_lowercase()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn worktree_paths_compare_across_separators_and_case() {
        assert_eq!(comparable(Path::new(r"C:\P\.procheck\worktrees\scaffold\")), comparable(Path::new("c:/p/.procheck/worktrees/scaffold")));
    }
}
