//! The tools Procheck offers the master of a run (MCP server `procheck`): spawn and steer
//! subagents, and let Procheck verify, commit and tick the plan. The master never answers the
//! subagents' permission requests: only the policy and the user do.
use std::sync::Arc;
use std::time::{Duration, Instant};

use serde::Deserialize;
use serde_json::{Value, json};

use super::agent::AgentSpec;
use super::owns;
use super::run::{MASTER, Run};
use super::store::{AgentState, EventKind, RunStatus};

pub const MAX_PARALLEL: usize = 4;
const TESTER: &str = "tester";
const WAIT_POLL: Duration = Duration::from_millis(200);
const DEFAULT_WAIT_MS: u64 = 10 * 60 * 1000;
const MAX_WAIT_MS: u64 = 30 * 60 * 1000;

pub fn definitions() -> Value {
    json!([
        tool("agent_spawn", "Start a subagent in the worktree with a brief. It may change files only below the paths it owns, which must not overlap with another running agent. Returns status `paused` when the user paused the run before this task.", json!({
            "name": { "type": "string", "description": "Unique name, e.g. the subtask id `1.2`" },
            "role": { "type": "string", "description": "builder, fixer or tester; a tester owns no path and changes no file" },
            "model": { "type": "string" },
            "task": { "type": "integer", "description": "The plan task this agent works on" },
            "owns": { "type": "array", "items": { "type": "string" } },
            "brief": { "type": "string", "description": "Everything the agent must know: goal, owned paths, conventions, how to check its work" }
        }), &["name", "role", "owns", "brief"]),
        tool("agent_prompt", "Send another message to an agent. With wait, returns once its turn ended.", json!({
            "name": { "type": "string" },
            "text": { "type": "string" },
            "wait": { "type": "boolean" },
            "timeout_ms": { "type": "integer" }
        }), &["name", "text"]),
        tool("agent_wait", "Wait until every named agent is no longer working (idle, asking the user, done or exited), or the timeout passes.", json!({
            "names": { "type": "array", "items": { "type": "string" } },
            "timeout_ms": { "type": "integer" }
        }), &["names"]),
        tool("agent_read", "Read what an agent did since an event index: prompts, tools, permission decisions and its answers.", json!({
            "name": { "type": "string" },
            "since": { "type": "integer" }
        }), &["name"]),
        tool("agent_interrupt", "Interrupt the agent's current turn; its session stays.", json!({ "name": { "type": "string" } }), &["name"]),
        tool("agent_stop", "End the agent's session.", json!({ "name": { "type": "string" } }), &["name"]),
        tool("run_verify", "Run the approved verify command of a task in the worktree. The output is kept as evidence.", json!({ "task": { "type": "integer" } }), &["task"]),
        tool("run_commit", "Commit everything in the worktree, with the task's commit message or the given one (for fixes after the tasks). Returns the SHA.", json!({
            "task": { "type": "integer" },
            "message": { "type": "string" }
        }), &[]),
        tool("plan_tick", "Mark a committed task as done in the plan.", json!({ "task": { "type": "integer" } }), &["task"]),
        tool("dod_set", "Record the result of one definition-of-done row (0-based) with its evidence.", json!({
            "row": { "type": "integer" },
            "result": { "type": "string", "enum": ["pass", "fail"] },
            "evidence": { "type": "string" }
        }), &["row", "result", "evidence"])
    ])
}

fn tool(name: &str, description: &str, properties: Value, required: &[&str]) -> Value {
    json!({ "name": name, "description": description, "inputSchema": { "type": "object", "properties": properties, "required": required } })
}

#[derive(Deserialize)]
struct Spawn {
    name: String,
    role: String,
    model: Option<String>,
    task: Option<u32>,
    owns: Vec<String>,
    brief: String,
}

#[derive(Deserialize)]
struct Prompt {
    name: String,
    text: String,
    #[serde(default)]
    wait: bool,
    timeout_ms: Option<u64>,
}

#[derive(Deserialize)]
struct Wait {
    names: Vec<String>,
    timeout_ms: Option<u64>,
}

#[derive(Deserialize)]
struct Read {
    name: String,
    #[serde(default)]
    since: usize,
}

#[derive(Deserialize)]
struct Name {
    name: String,
}

#[derive(Deserialize)]
struct Task {
    task: u32,
}

#[derive(Deserialize)]
struct Commit {
    task: Option<u32>,
    message: Option<String>,
}

#[derive(Deserialize)]
struct Dod {
    row: usize,
    result: String,
    evidence: String,
}

pub fn call(run: &Arc<Run>, name: &str, args: &Value) -> Result<Value, String> {
    match name {
        "agent_spawn" => spawn(run, parse(args)?),
        "agent_prompt" => prompt(run, parse(args)?),
        "agent_wait" => wait(run, parse(args)?),
        "agent_read" => read(run, parse(args)?),
        "agent_interrupt" => interrupt(run, parse(args)?),
        "agent_stop" => stop(run, parse(args)?),
        "run_verify" => verify(run, parse(args)?),
        "run_commit" => commit(run, parse(args)?),
        "plan_tick" => tick(run, parse(args)?),
        "dod_set" => dod(run, parse(args)?),
        other => Err(format!("unknown tool {other}")),
    }
}

fn parse<T: for<'de> Deserialize<'de>>(args: &Value) -> Result<T, String> {
    serde_json::from_value(args.clone()).map_err(|e| format!("invalid arguments: {e}"))
}

fn spawn(run: &Arc<Run>, args: Spawn) -> Result<Value, String> {
    if args.name == MASTER {
        return Err("the name master is taken".into());
    }
    if let Some(task) = args.task
        && run.pause_requested()
        && !run.workspace.task_started(task)?
    {
        run.set_status(RunStatus::Paused);
        return Ok(json!({ "status": "paused", "message": "The user paused the run after the current task. Stop here and report." }));
    }
    let live = run.live_agents();
    if live.len() >= MAX_PARALLEL {
        return Err(format!("{MAX_PARALLEL} agents are already running; wait for one to finish"));
    }
    if args.role != TESTER && args.owns.iter().all(|o| o.trim().is_empty()) {
        return Err("an agent must own at least one path".into());
    }
    if let Some(other) = live.iter().find(|a| owns::overlap(&a.owns, &args.owns).is_some()) {
        return Err(format!("agent {} already owns part of these paths", other.name));
    }
    if let Some(task) = args.task {
        run.workspace.start_task(task)?;
    }
    let owns = if args.role == TESTER { Vec::new() } else { args.owns };
    let spec = AgentSpec { name: args.name, role: args.role, model: args.model, owns, task: args.task, session: None };
    let agent = run.spawn(spec, None, &args.brief)?;
    Ok(json!({ "status": "started", "name": agent.name, "state": agent.state() }))
}

fn prompt(run: &Arc<Run>, args: Prompt) -> Result<Value, String> {
    let agent = run.agent(&args.name).ok_or_else(|| unknown(&args.name))?;
    agent.prompt(run, &args.text, MASTER)?;
    if !args.wait {
        return Ok(json!({ "state": agent.state() }));
    }
    let states = wait_for(run, std::slice::from_ref(&args.name), args.timeout_ms);
    Ok(json!({ "state": states[0].1, "text": agent.last_text() }))
}

fn wait(run: &Arc<Run>, args: Wait) -> Result<Value, String> {
    if let Some(missing) = args.names.iter().find(|n| run.agent(n).is_none()) {
        return Err(unknown(missing));
    }
    let states = wait_for(run, &args.names, args.timeout_ms);
    let agents: Vec<Value> = states
        .iter()
        .map(|(name, state)| {
            let text = run.agent(name).map(|a| a.last_text()).unwrap_or_default();
            json!({ "name": name, "state": state, "text": text })
        })
        .collect();
    Ok(json!({ "agents": agents, "timedOut": states.iter().any(|(_, s)| !s.is_some_and(AgentState::is_settled)) }))
}

fn wait_for(run: &Run, names: &[String], timeout_ms: Option<u64>) -> Vec<(String, Option<AgentState>)> {
    let deadline = Instant::now() + Duration::from_millis(timeout_ms.unwrap_or(DEFAULT_WAIT_MS).min(MAX_WAIT_MS));
    loop {
        let states = run.states(names);
        if states.iter().all(|(_, s)| s.is_none_or(AgentState::is_settled)) || Instant::now() >= deadline {
            return states;
        }
        std::thread::sleep(WAIT_POLL);
    }
}

fn read(run: &Arc<Run>, args: Read) -> Result<Value, String> {
    let agent = run.agent(&args.name).ok_or_else(|| unknown(&args.name))?;
    Ok(json!({ "state": agent.state(), "events": agent.events_since(args.since), "next": agent.event_count() }))
}

fn interrupt(run: &Arc<Run>, args: Name) -> Result<Value, String> {
    let agent = run.agent(&args.name).ok_or_else(|| unknown(&args.name))?;
    agent.host.interrupt().map_err(|e| e.to_string())?;
    Ok(json!({ "state": agent.state() }))
}

fn stop(run: &Arc<Run>, args: Name) -> Result<Value, String> {
    let agent = run.agent(&args.name).ok_or_else(|| unknown(&args.name))?;
    agent.stop(run);
    Ok(json!({ "state": agent.state() }))
}

fn verify(run: &Arc<Run>, args: Task) -> Result<Value, String> {
    let outcome = run.workspace.verify(args.task, &run.store.verify_dir())?;
    master_event(run, EventKind::Verify { task: args.task, passed: outcome.passed, log: outcome.log.clone() });
    serde_json::to_value(outcome).map_err(|e| e.to_string())
}

fn commit(run: &Arc<Run>, args: Commit) -> Result<Value, String> {
    if args.task.is_none() && args.message.as_deref().is_none_or(|m| m.trim().is_empty()) {
        return Err("give the task or a commit message".into());
    }
    let sha = run.workspace.commit(args.task, args.message.as_deref())?;
    master_event(run, EventKind::Commit { task: args.task, sha: sha.clone() });
    Ok(json!({ "sha": sha }))
}

fn tick(run: &Arc<Run>, args: Task) -> Result<Value, String> {
    run.workspace.tick(args.task)?;
    master_event(run, EventKind::Tick { task: args.task });
    Ok(json!({ "task": args.task, "state": "done" }))
}

fn dod(run: &Arc<Run>, args: Dod) -> Result<Value, String> {
    let passed = match args.result.as_str() {
        "pass" => true,
        "fail" => false,
        other => return Err(format!("result must be pass or fail, not {other}")),
    };
    run.workspace.dod_set(args.row, passed, &args.evidence)?;
    master_event(run, EventKind::Dod { row: args.row, result: args.result });
    Ok(json!({ "row": args.row, "result": if passed { "pass" } else { "fail" } }))
}

fn master_event(run: &Run, kind: EventKind) {
    match run.agent(MASTER) {
        Some(master) => run.record_event(&master, kind),
        None => run.publish(super::agent::event(MASTER, kind)),
    }
}

fn unknown(name: &str) -> String {
    format!("no agent named {name} in this run")
}
