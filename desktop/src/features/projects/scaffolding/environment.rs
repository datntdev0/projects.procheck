//! The tools the plan needs on this PC. The agent only names them with a lowest version; Procheck
//! runs its own version command for each known tool and compares, so the result never comes from
//! the agent. A tool Procheck does not know is reported as `unknown` for the user to check.
use std::time::Duration;

use serde::{Deserialize, Serialize};

use super::plan::Requirement;
use crate::infra::process::{self, Launch};

const PROBE_TIMEOUT: Duration = Duration::from_secs(15);

struct Probe {
    names: &'static [&'static str],
    program: &'static str,
    args: &'static [&'static str],
}

const PROBES: &[Probe] = &[
    Probe { names: &["node", "nodejs", "node.js"], program: "node", args: &["--version"] },
    Probe { names: &["npm"], program: "npm", args: &["--version"] },
    Probe { names: &["pnpm"], program: "pnpm", args: &["--version"] },
    Probe { names: &["yarn"], program: "yarn", args: &["--version"] },
    Probe { names: &["java", "jdk", "openjdk"], program: "java", args: &["-version"] },
    Probe { names: &["maven", "mvn"], program: "mvn", args: &["-v"] },
    Probe { names: &["gradle"], program: "gradle", args: &["--version"] },
    Probe { names: &["dotnet", ".net", "dotnet sdk", ".net sdk"], program: "dotnet", args: &["--version"] },
    Probe { names: &["python", "python3"], program: "python", args: &["--version"] },
    Probe { names: &["go", "golang"], program: "go", args: &["version"] },
    Probe { names: &["rust", "cargo"], program: "cargo", args: &["--version"] },
    Probe { names: &["docker"], program: "docker", args: &["--version"] },
    Probe { names: &["git"], program: "git", args: &["--version"] },
];

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum ToolStatus {
    Ok,
    Missing,
    Outdated,
    Unknown,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ToolCheck {
    pub tool: String,
    pub required: Option<String>,
    pub installed: Option<String>,
    pub status: ToolStatus,
}

pub fn check(requirements: &[Requirement]) -> Vec<ToolCheck> {
    requirements.iter().map(check_one).collect()
}

/// Every tool is there in a recent enough version, or one Procheck cannot check.
pub fn ready(checks: &[ToolCheck]) -> bool {
    checks.iter().all(|c| matches!(c.status, ToolStatus::Ok | ToolStatus::Unknown))
}

fn check_one(requirement: &Requirement) -> ToolCheck {
    let name = requirement.tool.trim().to_lowercase();
    let installed = PROBES.iter().find(|p| p.names.contains(&name.as_str())).map(probe);
    let required = requirement.min_version.clone().filter(|v| !v.trim().is_empty());
    let status = match &installed {
        None => ToolStatus::Unknown,
        Some(None) => ToolStatus::Missing,
        Some(Some(version)) => match &required {
            Some(min) if !at_least(version, min) => ToolStatus::Outdated,
            _ => ToolStatus::Ok,
        },
    };
    ToolCheck {
        tool: requirement.tool.clone(),
        required,
        installed: installed.flatten(),
        status,
    }
}

fn probe(probe: &Probe) -> Option<String> {
    let program = process::find_on_path(probe.program)?;
    let output = process::run(&program, probe.args, &Launch::default(), PROBE_TIMEOUT).ok()?;
    version_in(&format!("{}\n{}", output.stdout, output.stderr))
}

/// The first dotted number in a version banner (`openjdk version "21.0.5" 2024-10-15` → `21.0.5`).
fn version_in(text: &str) -> Option<String> {
    let start = text.find(|c: char| c.is_ascii_digit())?;
    let rest = &text[start..];
    let end = rest.find(|c: char| !(c.is_ascii_digit() || c == '.')).unwrap_or(rest.len());
    Some(rest[..end].trim_end_matches('.').to_owned()).filter(|v| !v.is_empty())
}

/// Compares dotted versions number by number; missing parts count as 0.
fn at_least(installed: &str, min: &str) -> bool {
    let parts = |v: &str| -> Vec<u64> { version_in(v).unwrap_or_default().split('.').map(|p| p.parse().unwrap_or(0)).collect() };
    let (a, b) = (parts(installed), parts(min));
    let len = a.len().max(b.len());
    let get = |v: &[u64], i: usize| v.get(i).copied().unwrap_or(0);
    (0..len).map(|i| get(&a, i).cmp(&get(&b, i))).find(|o| o.is_ne()).is_none_or(|o| o.is_gt())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn versions_are_read_from_banners_and_compared_by_number() {
        assert_eq!(version_in("openjdk version \"21.0.5\" 2024-10-15").as_deref(), Some("21.0.5"));
        assert_eq!(version_in("v20.11.1\n").as_deref(), Some("20.11.1"));
        assert_eq!(version_in("no digits"), None);
        assert!(at_least("21.0.5", "21"));
        assert!(at_least("20.11.1", ">= 20.9"));
        assert!(!at_least("18.19.0", "20"));
        assert!(at_least("10.0", "9.12"));
    }

    #[test]
    fn a_tool_procheck_does_not_know_is_unknown_and_does_not_block() {
        let checks = check(&[Requirement { tool: "Bazel".into(), min_version: Some("7".into()) }]);
        assert_eq!(checks[0].status, ToolStatus::Unknown);
        assert!(ready(&checks));
        let missing = ToolCheck { tool: "node".into(), required: None, installed: None, status: ToolStatus::Missing };
        assert!(!ready(&[missing]));
    }
}
