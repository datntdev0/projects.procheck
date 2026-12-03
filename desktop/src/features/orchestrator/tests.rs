use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::mpsc::{self, Receiver, RecvTimeoutError, Sender};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};

use serde_json::{Value, json};

use super::mcp::{self, Session};
use super::run::{HostFactory, HostSpec, RunNotice, VerifyOutcome, Workspace};
use super::store::{AgentState, RunStatus};
use super::{Launch, Orchestrator};
use crate::agents::asks::{AskAnswer, AskKind, AskRequest, Verdict};
use crate::agents::cli::AgentError;
use crate::agents::events::{HostEvent, TurnOutcome};
use crate::agents::host::AgentHost;

const WORKTREE: &str = "C:/p/.procheck/worktrees/scaffold";
const MASTER_SESSION: &str = "ses-master";

struct FakeHost {
    sender: Sender<HostEvent>,
    events: Mutex<Receiver<HostEvent>>,
    verdicts: Mutex<Vec<bool>>,
    alive: AtomicBool,
}

impl FakeHost {
    fn new() -> Self {
        let (sender, events) = mpsc::channel();
        Self { sender, events: Mutex::new(events), verdicts: Mutex::new(Vec::new()), alive: AtomicBool::new(true) }
    }

    fn ask(&self, tool: &str, input: Value) {
        let kind = AskKind::Permission { tool: tool.into(), target: None };
        let request = AskRequest { request_id: format!("req-{tool}"), tool_use_id: None, kind, input };
        self.sender.send(HostEvent::Ask(request)).unwrap();
    }

    fn verdicts(&self) -> Vec<bool> {
        self.verdicts.lock().unwrap().clone()
    }
}

impl AgentHost for FakeHost {
    fn prompt(&self, text: &str) -> Result<(), AgentError> {
        let Ok(script) = serde_json::from_str::<Value>(text) else {
            let outcome = TurnOutcome { session_id: Some(MASTER_SESSION.into()), text: format!("read {text}"), ..Default::default() };
            self.sender.send(HostEvent::TurnEnded(outcome)).unwrap();
            return Ok(());
        };
        if let Some(path) = script.get("write").and_then(Value::as_str) {
            self.ask("Write", json!({ "file_path": path, "content": "x" }));
        }
        if let Some(path) = script.get("read").and_then(Value::as_str) {
            self.ask("Read", json!({ "file_path": path }));
        }
        if let Some(command) = script.get("bash").and_then(Value::as_str) {
            self.ask("Bash", json!({ "command": command }));
        }
        let outcome = TurnOutcome { text: format!("finished {text}"), ..Default::default() };
        self.sender.send(HostEvent::TurnEnded(outcome)).unwrap();
        Ok(())
    }

    fn next_event(&self, timeout: Duration) -> Option<HostEvent> {
        match self.events.lock().unwrap().recv_timeout(timeout) {
            Ok(event) => Some(event),
            Err(RecvTimeoutError::Timeout | RecvTimeoutError::Disconnected) => None,
        }
    }

    fn respond(&self, _request: &AskRequest, verdict: &Verdict) -> Result<(), AgentError> {
        self.verdicts.lock().unwrap().push(verdict.allowed());
        Ok(())
    }

    fn interrupt(&self) -> Result<(), AgentError> {
        Ok(())
    }

    fn stop(&self) {
        self.alive.store(false, Ordering::SeqCst);
    }

    fn is_alive(&self) -> bool {
        self.alive.load(Ordering::SeqCst)
    }
}

#[derive(Default)]
struct FakeFactory {
    hosts: Mutex<Vec<Arc<FakeHost>>>,
    mcp: Mutex<Vec<Option<PathBuf>>>,
    sessions: Mutex<Vec<Option<String>>>,
}

impl FakeFactory {
    fn host(&self, index: usize) -> Arc<FakeHost> {
        Arc::clone(&self.hosts.lock().unwrap()[index])
    }
}

impl HostFactory for FakeFactory {
    fn start(&self, spec: &HostSpec) -> Result<Arc<dyn AgentHost>, AgentError> {
        let host = Arc::new(FakeHost::new());
        self.hosts.lock().unwrap().push(Arc::clone(&host));
        self.mcp.lock().unwrap().push(spec.mcp_config.clone());
        self.sessions.lock().unwrap().push(spec.session.clone());
        Ok(host)
    }
}

#[derive(Default)]
struct FakeWorkspace {
    calls: Mutex<Vec<String>>,
}

impl FakeWorkspace {
    fn record(&self, call: String) {
        self.calls.lock().unwrap().push(call);
    }

    fn calls(&self) -> Vec<String> {
        self.calls.lock().unwrap().clone()
    }
}

impl Workspace for FakeWorkspace {
    fn worktree(&self) -> PathBuf {
        PathBuf::from(WORKTREE)
    }

    fn readable(&self) -> Vec<PathBuf> {
        Vec::new()
    }

    fn verify(&self, task: u32, _log_dir: &Path) -> Result<VerifyOutcome, String> {
        self.record(format!("verify {task}"));
        Ok(VerifyOutcome { passed: true, exit_code: Some(0), log: "verify/task-1.log".into(), tail: "ok".into() })
    }

    fn commit(&self, task: Option<u32>, message: Option<&str>) -> Result<String, String> {
        self.record(format!("commit {}", task.map_or_else(|| message.unwrap_or_default().to_owned(), |t| t.to_string())));
        Ok("abc1234".into())
    }

    fn tick(&self, task: u32) -> Result<(), String> {
        self.record(format!("tick {task}"));
        Ok(())
    }

    fn dod_set(&self, row: usize, passed: bool, _evidence: &str) -> Result<(), String> {
        self.record(format!("dod {row} {passed}"));
        Ok(())
    }

    fn task_started(&self, task: u32) -> Result<bool, String> {
        Ok(self.calls().contains(&format!("start {task}")))
    }

    fn start_task(&self, task: u32) -> Result<(), String> {
        if !self.task_started(task)? {
            self.record(format!("start {task}"));
        }
        Ok(())
    }
}

struct Harness {
    orchestrator: Arc<Orchestrator>,
    factory: Arc<FakeFactory>,
    workspace: Arc<FakeWorkspace>,
    notices: Arc<Mutex<Vec<RunNotice>>>,
    session: Session,
    runs_dir: PathBuf,
}

impl Harness {
    fn start(name: &str) -> Self {
        let runs_dir = std::env::temp_dir().join(format!("procheck-orchestrator-{name}-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&runs_dir);
        let mut harness = Self {
            orchestrator: Arc::new(Orchestrator::default()),
            factory: Arc::new(FakeFactory::default()),
            workspace: Arc::new(FakeWorkspace::default()),
            notices: Arc::new(Mutex::new(Vec::new())),
            session: Session { addr: String::new(), token: String::new(), run: String::new() },
            runs_dir,
        };
        harness.session = harness.open(None);
        harness
    }

    fn open(&self, resume: Option<String>) -> Session {
        let sink = Arc::clone(&self.notices);
        let launch = Launch {
            runs_dir: self.runs_dir.clone(),
            stage: "build".into(),
            workspace: Arc::clone(&self.workspace) as Arc<dyn Workspace>,
            factory: Arc::clone(&self.factory) as Arc<dyn HostFactory>,
            notify: Arc::new(move |notice| sink.lock().unwrap().push(notice)),
            model: Some("opus".into()),
            kickoff: "Build the plan".into(),
            resume,
        };
        let run = self.orchestrator.launch(launch).unwrap();
        let config: Value = serde_json::from_str(&std::fs::read_to_string(run.store.mcp_file()).unwrap()).unwrap();
        let server = &config["mcpServers"][mcp::SERVER_NAME];
        Session {
            addr: server["env"][mcp::BRIDGE_ENV].as_str().unwrap().into(),
            token: server["env"][mcp::TOKEN_ENV].as_str().unwrap().into(),
            run: server["args"][3].as_str().unwrap().into(),
        }
    }

    fn call(&self, name: &str, arguments: Value) -> (Value, bool) {
        let message = json!({ "jsonrpc": "2.0", "id": 7, "method": "tools/call", "params": { "name": name, "arguments": arguments } });
        let response = mcp::handle(&message, &self.session).unwrap();
        let result = &response["result"];
        let text = result["content"][0]["text"].as_str().unwrap();
        let value = serde_json::from_str(text).unwrap_or_else(|_| Value::String(text.into()));
        (value, result["isError"].as_bool().unwrap_or(false))
    }

    fn ok(&self, name: &str, arguments: Value) -> Value {
        let (value, is_error) = self.call(name, arguments);
        assert!(!is_error, "{name} failed: {value}");
        value
    }

    fn spawn(&self, name: &str, owns: &[&str], task: u32, script: Value) -> Value {
        self.ok("agent_spawn", json!({ "name": name, "role": "builder", "task": task, "owns": owns, "brief": script.to_string() }))
    }

    fn pending_ask(&self) -> (String, String) {
        let deadline = Instant::now() + Duration::from_secs(5);
        while Instant::now() < deadline {
            let found = self.notices.lock().unwrap().iter().find_map(|n| match n {
                RunNotice::Ask { agent, ask, .. } => Some((agent.clone(), ask.id.clone())),
                RunNotice::Event { .. } => None,
            });
            if let Some(found) = found {
                return found;
            }
            std::thread::sleep(Duration::from_millis(20));
        }
        panic!("no request reached the user");
    }

    fn finish(self) {
        self.orchestrator.shutdown();
        let _ = std::fs::remove_dir_all(&self.runs_dir);
    }
}

#[test]
fn the_master_lists_its_tools_over_mcp() {
    let harness = Harness::start("list");
    let init = mcp::handle(&json!({ "jsonrpc": "2.0", "id": 1, "method": "initialize", "params": { "protocolVersion": "2025-06-18" } }), &harness.session).unwrap();
    assert_eq!(init["result"]["serverInfo"]["name"], "procheck");
    assert_eq!(mcp::handle(&json!({ "jsonrpc": "2.0", "method": "notifications/initialized" }), &harness.session), None);
    let list = mcp::handle(&json!({ "jsonrpc": "2.0", "id": 2, "method": "tools/list" }), &harness.session).unwrap();
    let names: Vec<&str> = list["result"]["tools"].as_array().unwrap().iter().map(|t| t["name"].as_str().unwrap()).collect();
    assert!(names.contains(&"agent_spawn") && names.contains(&"plan_tick") && !names.contains(&"agent_answer"));
    assert!(harness.factory.mcp.lock().unwrap()[0].as_ref().is_some_and(|p| p.ends_with("mcp.json")));
    let forged = Session { addr: harness.session.addr.clone(), token: "forged".into(), run: harness.session.run.clone() };
    let denied = mcp::handle(&json!({ "jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": { "name": "agent_read", "arguments": { "name": "master" } } }), &forged).unwrap();
    assert_eq!(denied["result"]["isError"], true);
    harness.finish();
}

#[test]
fn the_master_spawns_two_subagents_then_verifies_commits_and_ticks() {
    let harness = Harness::start("build");
    harness.spawn("1.1", &["apps/web/"], 1, json!({ "write": format!("{WORKTREE}/apps/web/index.ts") }));
    harness.spawn("1.2", &["apps/api/"], 1, json!({ "write": "apps/web/main.ts", "bash": "git commit -m sneaky" }));
    let (overlap, is_error) = harness.call("agent_spawn", json!({ "name": "1.3", "role": "builder", "task": 1, "owns": ["apps/web/lib"], "brief": "{}" }));
    assert!(is_error && overlap.as_str().unwrap().contains("1.1"));

    let waited = harness.ok("agent_wait", json!({ "names": ["1.1", "1.2"], "timeout_ms": 5000 }));
    assert_eq!(waited["timedOut"], false);
    assert_eq!(waited["agents"][0]["state"], "idle");
    assert_eq!(harness.factory.host(1).verdicts(), [true]);
    assert_eq!(harness.factory.host(2).verdicts(), [false, false]);
    let read = harness.ok("agent_read", json!({ "name": "1.2" }));
    let denials: Vec<&Value> = read["events"].as_array().unwrap().iter().filter(|e| e["type"] == "ask").collect();
    assert!(denials[1]["reason"].as_str().unwrap().contains("commits each task"));

    assert_eq!(harness.ok("run_verify", json!({ "task": 1 }))["passed"], true);
    assert_eq!(harness.ok("run_commit", json!({ "task": 1 }))["sha"], "abc1234");
    harness.ok("plan_tick", json!({ "task": 1 }));
    harness.ok("agent_stop", json!({ "name": "1.1" }));
    assert_eq!(harness.workspace.calls(), ["start 1", "verify 1", "commit 1", "tick 1"]);

    let run = harness.orchestrator.get(&harness.session.run).unwrap();
    assert_eq!(run.agent("1.1").unwrap().state(), AgentState::Done);
    let saved = run.store.read().unwrap().unwrap();
    assert_eq!(saved.agents.len(), 3);
    let events = run.store.events().unwrap();
    assert!(events.iter().any(|e| e.agent == "master" && matches!(e.kind, super::store::EventKind::Commit { task: Some(1), .. })));
    harness.finish();
}

#[test]
fn a_request_outside_the_policy_waits_for_the_user() {
    let harness = Harness::start("ask");
    harness.spawn("1.1", &["docs/"], 1, json!({ "read": "C:/elsewhere/secret.txt" }));
    let (agent, ask_id) = harness.pending_ask();
    assert_eq!(agent, "1.1");
    let run = harness.orchestrator.get(&harness.session.run).unwrap();
    assert_eq!(run.pending_asks()[0].ask.id, ask_id);
    assert_eq!(harness.ok("agent_wait", json!({ "names": ["1.1"], "timeout_ms": 2000 }))["agents"][0]["state"], "asking");
    assert!(harness.orchestrator.answer(&harness.session.run, "1.1", &ask_id, AskAnswer::Allow).unwrap());
    assert_eq!(harness.ok("agent_wait", json!({ "names": ["1.1"], "timeout_ms": 5000 }))["agents"][0]["state"], "idle");
    assert_eq!(harness.factory.host(1).verdicts(), [true]);
    assert!(run.pending_asks().is_empty());
    harness.finish();
}

#[test]
fn a_paused_run_refuses_to_start_the_next_task() {
    let harness = Harness::start("pause");
    harness.spawn("1.1", &["docs/"], 1, json!({}));
    harness.orchestrator.pause(&harness.session.run, true).unwrap();
    assert_eq!(harness.spawn("1.2", &["src/"], 1, json!({}))["status"], "started");
    assert_eq!(harness.spawn("2.1", &["lib/"], 2, json!({}))["status"], "paused");
    let run = harness.orchestrator.get(&harness.session.run).unwrap();
    assert_eq!(run.status(), RunStatus::Paused);
    harness.orchestrator.stop(&harness.session.run).unwrap();
    assert_eq!(run.status(), RunStatus::Stopped);
    assert!(harness.call("agent_read", json!({ "name": "1.1" })).1);
    harness.finish();
}

#[test]
fn a_stopped_run_resumes_its_master_session_and_keeps_its_agents() {
    let harness = Harness::start("resume");
    harness.spawn("1.1", &["docs/"], 1, json!({}));
    harness.ok("agent_wait", json!({ "names": ["master", "1.1"], "timeout_ms": 5000 }));
    let id = harness.session.run.clone();
    harness.orchestrator.stop(&id).unwrap();

    let resumed = harness.open(Some(id.clone()));
    assert_eq!(resumed.run, id);
    assert_ne!(resumed.token, harness.session.token);
    assert_eq!(harness.factory.sessions.lock().unwrap()[2].as_deref(), Some(MASTER_SESSION));
    let run = harness.orchestrator.get(&id).unwrap();
    assert_eq!(run.status(), RunStatus::Running);
    let agents = run.record().agents;
    assert_eq!(agents.iter().map(|a| a.name.as_str()).collect::<Vec<_>>(), ["1.1", "master"]);
    assert_eq!(agents[0].state, AgentState::Done);
    let (_, is_error) = harness.call("agent_read", json!({ "name": "master" }));
    assert!(is_error, "the old token no longer reaches the resumed run");
    harness.finish();
}

#[test]
fn a_tester_owns_no_path_and_fixes_are_committed_with_their_own_message() {
    let harness = Harness::start("tester");
    harness.ok("agent_spawn", json!({ "name": "tester", "role": "tester", "owns": [], "brief": "{}" }));
    let read = harness.ok("agent_read", json!({ "name": "tester" }));
    assert_eq!(read["events"][0]["owns"], json!([]));
    assert!(harness.call("run_commit", json!({})).1);
    assert_eq!(harness.ok("run_commit", json!({ "message": "fix(web): the build" }))["sha"], "abc1234");
    harness.ok("dod_set", json!({ "row": 0, "result": "pass", "evidence": "pnpm build passed" }));
    assert_eq!(harness.workspace.calls(), ["commit fix(web): the build", "dod 0 true"]);
    harness.finish();
}
