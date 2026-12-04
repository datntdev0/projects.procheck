//! The tools the plan needs on this PC. The plan names them with a lowest version. Procheck runs
//! its own version command for each known tool, or takes the versions an agent found when the user
//! asks it to check again; either way Procheck compares the versions itself. A tool nobody could
//! check is `unknown`, and the user may confirm a tool by hand (`manual`).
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
    Manual,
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

/// What an agent found for one tool: its version, or `None` when the tool is not installed.
#[derive(Debug, Clone, PartialEq, Eq, Deserialize)]
pub struct Report {
    pub tool: String,
    pub installed: Option<String>,
}

/// Every tool is there in a recent enough version, confirmed by the user, or one nobody can check.
pub fn ready(checks: &[ToolCheck]) -> bool {
    checks.iter().all(|c| matches!(c.status, ToolStatus::Ok | ToolStatus::Unknown | ToolStatus::Manual))
}

/// The checks with the tools the user confirmed by hand marked `manual`, unless they are fine anyway.
pub fn with_confirmed(checks: Vec<ToolCheck>, confirmed: &[String]) -> Vec<ToolCheck> {
    checks
        .into_iter()
        .map(|check| {
            let named = confirmed.iter().any(|tool| same_tool(tool, &check.tool));
            let status = match check.status {
                ToolStatus::Ok => ToolStatus::Ok,
                _ if named => ToolStatus::Manual,
                ToolStatus::Manual => ToolStatus::Unknown,
                other => other,
            };
            ToolCheck { status, ..check }
        })
        .collect()
}

/// The checks from what an agent reported; a tool it did not report is `unknown`.
pub fn from_reports(requirements: &[Requirement], reports: &[Report]) -> Vec<ToolCheck> {
    requirements
        .iter()
        .map(|requirement| {
            let required = requirement.min_version.clone().filter(|v| !v.trim().is_empty());
            let report = reports.iter().find(|r| same_tool(&r.tool, &requirement.tool));
            let installed = report.and_then(|r| r.installed.as_deref()).and_then(version_in);
            let status = match (report, &installed) {
                (None, _) => ToolStatus::Unknown,
                (Some(_), None) => ToolStatus::Missing,
                (Some(_), Some(version)) => rated(version, required.as_deref()),
            };
            ToolCheck { tool: requirement.tool.clone(), required, installed, status }
        })
        .collect()
}

/// The last JSON array of reports in an agent's answer.
pub fn parse_reports(text: &str) -> Option<Vec<Report>> {
    let end = text.rfind(']')?;
    text[..end].rmatch_indices('[').find_map(|(start, _)| serde_json::from_str(&text[start..=end]).ok())
}

fn same_tool(a: &str, b: &str) -> bool {
    a.trim().eq_ignore_ascii_case(b.trim())
}

fn rated(version: &str, required: Option<&str>) -> ToolStatus {
    match required {
        Some(min) if !at_least(version, min) => ToolStatus::Outdated,
        _ => ToolStatus::Ok,
    }
}

fn check_one(requirement: &Requirement) -> ToolCheck {
    let name = requirement.tool.trim().to_lowercase();
    let installed = PROBES.iter().find(|p| p.names.contains(&name.as_str())).map(probe);
    let required = requirement.min_version.clone().filter(|v| !v.trim().is_empty());
    let status = match &installed {
        None => ToolStatus::Unknown,
        Some(None) => ToolStatus::Missing,
        Some(Some(version)) => rated(version, required.as_deref()),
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
        assert!(!ready(std::slice::from_ref(&missing)));
        let confirmed = with_confirmed(vec![missing], &["Node".to_owned()]);
        assert_eq!(confirmed[0].status, ToolStatus::Manual);
        assert!(ready(&confirmed));
        assert_eq!(with_confirmed(confirmed, &[])[0].status, ToolStatus::Unknown);
    }

    #[test]
    fn agent_reports_are_read_from_its_answer_and_rated_by_procheck() {
        let answer = "I checked every tool.\n```json\n[{\"tool\": \"Bazel\", \"installed\": \"bazel 7.4.1\"}, {\"tool\": \"node\", \"installed\": null}]\n```";
        let reports = parse_reports(answer).unwrap();
        let requirements = [
            Requirement { tool: "bazel".into(), min_version: Some("8".into()) },
            Requirement { tool: "Node".into(), min_version: None },
            Requirement { tool: "go".into(), min_version: None },
        ];
        let checks = from_reports(&requirements, &reports);
        assert_eq!((checks[0].installed.as_deref(), checks[0].status), (Some("7.4.1"), ToolStatus::Outdated));
        assert_eq!(checks[1].status, ToolStatus::Missing);
        assert_eq!(checks[2].status, ToolStatus::Unknown);
        assert_eq!(parse_reports("no json here"), None);
    }
}
