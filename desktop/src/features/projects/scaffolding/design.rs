//! `artifacts\scaffolding\design.json`: the architecture the Design stage's agent writes next to
//! `architecture-overview.md`, in the shape the review card shows: the services by bounded context,
//! the codebase as a directory tree, the constraints and the decisions the user made.
use std::path::Path;

use serde::{Deserialize, Serialize};

use crate::infra::storage::{StorageResult, json_file};

pub const DESIGN_FILE: &str = "design.json";
pub const DIAGRAM_FILE: &str = "component-diagram.svg";
const DIAGRAM_MAX_BYTES: u64 = 2 * 1024 * 1024;

#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Design {
    pub context: String,
    pub services: Vec<Service>,
    pub codebase: Vec<Directory>,
    pub constraints: Vec<String>,
    pub decisions: Vec<Decision>,
}

#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Service {
    pub catalog: String,
    pub service: String,
    pub tech: String,
    pub description: String,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum DirectoryState {
    New,
    Existing,
    Changed,
}

#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Directory {
    pub path: String,
    pub stack: String,
    pub description: String,
    pub state: Option<DirectoryState>,
}

#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Decision {
    pub question: String,
    pub chosen: String,
    pub not_chosen: Vec<String>,
    pub recommended: bool,
    pub round: u32,
}

pub fn read(dir: &Path) -> StorageResult<Option<Design>> {
    json_file::read(&dir.join(DESIGN_FILE))
}

/// The component diagram the agent drew, when it is an SVG document of a sensible size.
pub fn read_diagram(dir: &Path) -> Option<String> {
    let file = dir.join(DIAGRAM_FILE);
    let size = std::fs::metadata(&file).ok()?.len();
    if size > DIAGRAM_MAX_BYTES {
        log::warn!("{} is {size} bytes, too large to show", file.display());
        return None;
    }
    std::fs::read_to_string(&file).ok().filter(|text| text.contains("<svg"))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn test_dir(name: &str) -> std::path::PathBuf {
        let dir = std::env::temp_dir().join(format!("procheck-design-{name}-{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        dir
    }

    #[test]
    fn reads_a_partial_design_with_defaults() {
        let dir = test_dir("partial");
        std::fs::write(
            dir.join(DESIGN_FILE),
            r#"{ "context": "A monolith", "services": [{ "catalog": "Billing", "service": "billing" }], "codebase": [{ "path": "apps/web/", "state": "new" }] }"#,
        )
        .unwrap();
        let design = read(&dir).unwrap().unwrap();
        assert_eq!(design.context, "A monolith");
        assert_eq!(design.services[0].tech, "");
        assert_eq!(design.codebase[0].state, Some(DirectoryState::New));
        assert!(design.decisions.is_empty());
        std::fs::remove_dir_all(dir).unwrap();
    }

    #[test]
    fn the_diagram_is_read_only_when_it_is_svg() {
        let dir = test_dir("diagram");
        assert_eq!(read_diagram(&dir), None);
        std::fs::write(dir.join(DIAGRAM_FILE), "not a picture").unwrap();
        assert_eq!(read_diagram(&dir), None);
        std::fs::write(dir.join(DIAGRAM_FILE), r#"<svg viewBox="0 0 10 10"></svg>"#).unwrap();
        assert!(read_diagram(&dir).unwrap().starts_with("<svg"));
        std::fs::remove_dir_all(dir).unwrap();
    }

    #[test]
    fn a_missing_file_is_no_design() {
        let dir = test_dir("missing");
        assert_eq!(read(&dir).unwrap(), None);
        std::fs::remove_dir_all(dir).unwrap();
    }
}
