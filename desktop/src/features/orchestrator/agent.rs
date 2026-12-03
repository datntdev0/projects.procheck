//! One agent of a run: its hosted session, its state and what it did. A pump thread turns the
//! session's events into run events and settles its permission requests: the `owns` policy first,
//! then the user through the run's ask broker.
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex, MutexGuard};
use std::time::Duration;

use crate::agents::asks::{AskKind, AskRequest, AskScope, PendingAsk, Verdict};
use crate::agents::events::{HostEvent, Signal};
use crate::agents::host::AgentHost;
use crate::agents::usage::now;

use super::owns;
use super::run::Run;
use super::store::{AgentRecord, AgentState, EventKind, RunEvent};

const POLL: Duration = Duration::from_millis(300);

pub struct RunAgent {
    pub name: String,
    pub role: String,
    pub model: Option<String>,
    pub owns: Vec<String>,
    pub task: Option<u32>,
    pub host: Arc<dyn AgentHost>,
    state: Mutex<AgentState>,
    session_id: Mutex<Option<String>>,
    events: Mutex<Vec<RunEvent>>,
    last_text: Mutex<String>,
    pending: Mutex<Option<PendingAsk>>,
    finished: AtomicBool,
}

pub struct AgentSpec {
    pub name: String,
    pub role: String,
    pub model: Option<String>,
    pub owns: Vec<String>,
    pub task: Option<u32>,
    pub session: Option<String>,
}

impl RunAgent {
    pub fn new(spec: AgentSpec, host: Arc<dyn AgentHost>) -> Self {
        Self {
            name: spec.name,
            role: spec.role,
            model: spec.model,
            owns: spec.owns,
            task: spec.task,
            host,
            state: Mutex::new(AgentState::Starting),
            session_id: Mutex::new(spec.session),
            events: Mutex::new(Vec::new()),
            last_text: Mutex::new(String::new()),
            pending: Mutex::new(None),
            finished: AtomicBool::new(false),
        }
    }

    pub fn state(&self) -> AgentState {
        *lock(&self.state)
    }

    pub fn last_text(&self) -> String {
        lock(&self.last_text).clone()
    }

    pub fn pending_ask(&self) -> Option<PendingAsk> {
        lock(&self.pending).clone()
    }

    pub fn events_since(&self, since: usize) -> Vec<RunEvent> {
        lock(&self.events).iter().skip(since).cloned().collect()
    }

    pub fn event_count(&self) -> usize {
        lock(&self.events).len()
    }

    pub fn record(&self) -> AgentRecord {
        AgentRecord {
            name: self.name.clone(),
            role: self.role.clone(),
            model: self.model.clone(),
            owns: self.owns.clone(),
            task: self.task,
            state: self.state(),
            session_id: lock(&self.session_id).clone(),
        }
    }

    pub fn prompt(&self, run: &Run, text: &str, by: &str) -> Result<(), String> {
        if !self.state().is_live() {
            return Err(format!("agent {} is not running", self.name));
        }
        self.set_state(run, AgentState::Working);
        run.record_event(self, EventKind::Prompt { text: text.to_owned(), by: by.to_owned() });
        self.host.prompt(text).map_err(|e| {
            self.set_state(run, AgentState::Exited);
            e.to_string()
        })
    }

    pub fn stop(&self, run: &Run) {
        let state = if self.state() == AgentState::Idle { AgentState::Done } else { AgentState::Exited };
        self.finished.store(true, Ordering::SeqCst);
        run.broker.cancel(&run.owner(&self.name));
        self.host.stop();
        self.set_state(run, state);
    }

    pub fn set_state(&self, run: &Run, state: AgentState) {
        {
            let mut current = lock(&self.state);
            if *current == state || (!current.is_live() && state.is_live()) {
                return;
            }
            *current = state;
        }
        run.record_event(self, EventKind::State { state });
        run.save();
    }

    pub fn push_event(&self, event: RunEvent) {
        lock(&self.events).push(event);
    }

    fn open_ask(&self, run: &Run, ask: &PendingAsk) {
        *lock(&self.pending) = Some(ask.clone());
        run.notify_ask(self, ask);
    }

    fn on_event(&self, run: &Run, event: HostEvent) -> bool {
        match event {
            HostEvent::Ready => {}
            HostEvent::Stream(Signal::Session { id, .. }) => *lock(&self.session_id) = Some(id),
            HostEvent::Stream(Signal::Delta(_)) => {}
            HostEvent::Stream(Signal::Tool(call)) => run.record_event(self, EventKind::Tool { name: call.name, path: call.path }),
            HostEvent::Stream(Signal::ToolResult { is_error, .. }) => run.record_event(self, EventKind::ToolResult { is_error }),
            HostEvent::Ask(request) => self.on_ask(run, &request),
            HostEvent::TurnEnded(outcome) => {
                if let Some(id) = &outcome.session_id {
                    *lock(&self.session_id) = Some(id.clone());
                }
                *lock(&self.last_text) = outcome.text.clone();
                run.record_event(self, EventKind::TurnEnded { text: outcome.text, error: outcome.error });
                self.set_state(run, AgentState::Idle);
            }
            HostEvent::Exited { stderr } => {
                if !self.finished.load(Ordering::SeqCst) {
                    log::warn!("agent {} of run {} exited: {}", self.name, run.id, stderr.trim());
                    self.set_state(run, AgentState::Exited);
                }
                return false;
            }
        }
        true
    }

    fn on_ask(&self, run: &Run, request: &AskRequest) {
        let tool = match &request.kind {
            AskKind::Permission { tool, .. } => tool.clone(),
            AskKind::Question { .. } => "AskUserQuestion".to_owned(),
        };
        let ruling = owns::evaluate(&run.worktree, &run.readable, &self.owns, &tool, &request.input).filter(|_| matches!(request.kind, AskKind::Permission { .. }));
        let (verdict, ask_id, by, reason) = match ruling {
            Some(ruling) => {
                let verdict = if ruling.allow {
                    Verdict::Allow { updated_input: request.input.clone() }
                } else {
                    Verdict::Deny { message: ruling.reason.clone() }
                };
                (verdict, None, "policy".to_owned(), Some(ruling.reason))
            }
            None => {
                self.set_state(run, AgentState::Asking);
                let owner = run.owner(&self.name);
                let scope = AskScope { owner: &owner, policy: None, audit_file: Some(run.store.asks_file()) };
                let resolution = run.broker.resolve(&scope, request, &mut |pending| self.open_ask(run, pending));
                *lock(&self.pending) = None;
                if self.state() == AgentState::Asking {
                    self.set_state(run, AgentState::Working);
                }
                (resolution.verdict, resolution.ask_id, format!("{:?}", resolution.decided_by).to_lowercase(), resolution.reason)
            }
        };
        run.record_event(self, EventKind::Ask { ask_id, tool, allowed: verdict.allowed(), by, reason });
        if let Err(e) = self.host.respond(request, &verdict) {
            log::warn!("agent {} of run {}: {e}", self.name, run.id);
        }
    }
}

pub fn pump(run: Arc<Run>, agent: Arc<RunAgent>) {
    loop {
        match agent.host.next_event(POLL) {
            Some(event) => {
                if !agent.on_event(&run, event) {
                    break;
                }
            }
            None if !agent.host.is_alive() && !agent.state().is_live() => break,
            None => {}
        }
    }
    run.save();
}

pub fn event(agent: &str, kind: EventKind) -> RunEvent {
    RunEvent { at: now(), agent: agent.to_owned(), kind }
}

fn lock<T>(mutex: &Mutex<T>) -> MutexGuard<'_, T> {
    mutex.lock().unwrap_or_else(|e| e.into_inner())
}
