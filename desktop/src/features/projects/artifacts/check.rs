//! What a completed run should have left: at least one non-empty `.md` file in the folder of every
//! document of the step. Gaps found here are sent back to the agent in the same session.
use std::fs;

use serde::Serialize;

use super::INITIAL_DIR;
use super::catalog::ArtifactFile;
use crate::features::projects::customization::{ArtifactCustomization, StepCustomization};
use crate::features::projects::layout::ProjectDirectories;

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(tag = "kind", rename_all = "camelCase", rename_all_fields = "camelCase")]
pub enum OutputIssue {
    /// No file in `artifacts/initial/<artifact id>/`.
    Missing { artifact_id: String, name: String, folder: String },
    /// A file with nothing but whitespace.
    Empty { path: String },
}

pub fn issues(dirs: &ProjectDirectories, step: &StepCustomization, files: &[ArtifactFile]) -> Vec<OutputIssue> {
    step.artifacts.iter().flat_map(|artifact| artifact_issues(dirs, artifact, files)).collect()
}

fn artifact_issues(dirs: &ProjectDirectories, artifact: &ArtifactCustomization, files: &[ArtifactFile]) -> Vec<OutputIssue> {
    let own: Vec<&ArtifactFile> = files.iter().filter(|f| f.artifact_id == artifact.id).collect();
    if own.is_empty() {
        return vec![OutputIssue::Missing {
            artifact_id: artifact.id.clone(),
            name: artifact.name.clone(),
            folder: format!("{INITIAL_DIR}/{}", artifact.id),
        }];
    }
    own.into_iter()
        .filter(|f| is_blank(dirs, &f.path))
        .map(|f| OutputIssue::Empty { path: f.path.clone() })
        .collect()
}

fn is_blank(dirs: &ProjectDirectories, path: &str) -> bool {
    fs::read_to_string(dirs.root.join(path)).is_ok_and(|text| text.trim().is_empty())
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::features::projects::DocumentLanguage;
    use crate::features::projects::artifacts::catalog::ReviewStatus;
    use crate::features::projects::artifacts::prompt;

    fn artifact(id: &str, name: &str) -> ArtifactCustomization {
        ArtifactCustomization { id: id.into(), name: name.into(), template: None }
    }

    fn file(artifact_id: &str, path: &str) -> ArtifactFile {
        ArtifactFile {
            path: path.into(),
            artifact_id: artifact_id.into(),
            step_id: Some("requirements".into()),
            status: ReviewStatus::Draft,
            version: 0,
            updated_at: String::new(),
            by: None,
            cli: None,
            model: None,
            run_id: None,
            uncommitted: true,
        }
    }

    #[test]
    fn reports_missing_documents_and_empty_files() {
        let root = std::env::temp_dir().join(format!("procheck-check-{}", std::process::id()));
        let dirs = ProjectDirectories::new(&root);
        fs::create_dir_all(root.join("artifacts/initial/brd")).unwrap();
        fs::write(root.join("artifacts/initial/brd/full.md"), "# BRD").unwrap();
        fs::write(root.join("artifacts/initial/brd/blank.md"), " \n").unwrap();
        let step = StepCustomization {
            id: "requirements".into(),
            instructions: String::new(),
            artifacts: vec![artifact("brd", "Project Overview"), artifact("nfr", "NFR")],
        };
        let files = [file("brd", "artifacts/initial/brd/full.md"), file("brd", "artifacts/initial/brd/blank.md")];

        let found = issues(&dirs, &step, &files);
        fs::remove_dir_all(&root).unwrap();

        assert_eq!(
            found,
            vec![
                OutputIssue::Empty { path: "artifacts/initial/brd/blank.md".into() },
                OutputIssue::Missing { artifact_id: "nfr".into(), name: "NFR".into(), folder: "artifacts/initial/nfr".into() },
            ]
        );
        let message = prompt::follow_up(DocumentLanguage::En, &found);
        assert!(message.contains("- artifacts/initial/brd/blank.md: the file is empty"), "{message}");
        assert!(message.contains("- NFR: no .md file in artifacts/initial/nfr/ yet"), "{message}");
    }
}
