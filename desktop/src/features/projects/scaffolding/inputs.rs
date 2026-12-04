//! What a stage may take as input: the files of the Initial phase (with whether they are approved)
//! and the sources of the project. The user picks from these; anything else is refused.
use serde::Serialize;

use crate::features::projects::artifacts::catalog::{self, ReviewStatus};
use crate::features::projects::artifacts::{ArtifactsError, Loaded};
use crate::features::projects::sources::catalog as sources;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum InputKind {
    Artifact,
    Source,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct InputCandidate {
    pub path: String,
    pub kind: InputKind,
    pub approved: bool,
    pub version: u32,
}

pub fn candidates(loaded: &Loaded) -> Result<Vec<InputCandidate>, ArtifactsError> {
    let initial = loaded.settings.as_ref().and_then(|s| s.customization.as_ref()).map(|c| &c.phases.initial);
    let artifacts = catalog::files(&loaded.dirs, initial)?.into_iter().map(|file| InputCandidate {
        approved: file.status == ReviewStatus::Approved,
        version: file.version,
        path: file.path,
        kind: InputKind::Artifact,
    });
    let sources = sources::read(&loaded.dirs)?.sources.into_iter().filter(|s| !s.missing).map(|source| InputCandidate {
        path: format!("sources/{}", source.path),
        kind: InputKind::Source,
        approved: false,
        version: 0,
    });
    Ok(artifacts.chain(sources).collect())
}

/// The chosen paths in the order of the candidates, without duplicates; `None` when one of them is
/// not a candidate, or nothing was chosen while something is `required`.
pub fn choose(candidates: &[InputCandidate], chosen: &[String], required: bool) -> Option<Vec<String>> {
    if (required && chosen.is_empty()) || chosen.iter().any(|path| !candidates.iter().any(|c| &c.path == path)) {
        return None;
    }
    Some(candidates.iter().filter(|c| chosen.contains(&c.path)).map(|c| c.path.clone()).collect())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn candidate(path: &str, kind: InputKind) -> InputCandidate {
        InputCandidate { path: path.into(), kind, approved: false, version: 0 }
    }

    #[test]
    fn only_candidates_can_be_chosen_and_they_keep_their_order() {
        let all = [candidate("artifacts/initial/scope/scope.md", InputKind::Artifact), candidate("sources/brief.md", InputKind::Source)];
        let chosen = ["sources/brief.md".to_owned(), "artifacts/initial/scope/scope.md".to_owned(), "sources/brief.md".to_owned()];
        assert_eq!(choose(&all, &chosen, true).unwrap(), ["artifacts/initial/scope/scope.md", "sources/brief.md"]);
        assert_eq!(choose(&all, &["procheck.json".to_owned()], false), None);
        assert_eq!(choose(&all, &[], true), None);
        assert_eq!(choose(&all, &[], false), Some(Vec::new()));
    }
}
