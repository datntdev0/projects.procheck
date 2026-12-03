//! Claude Code kept running between turns. Prompts, permission answers and interrupts go to its
//! stdin; a reader thread turns its stdout into host events.
use std::io::{BufReader, Lines, Write};
use std::process::{ChildStdin, ChildStdout};
use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};
use std::sync::mpsc::{self, Receiver, RecvTimeoutError, Sender};
use std::sync::{Arc, Mutex};
use std::thread;
use std::time::{Duration, Instant};

use serde_json::Value;

use super::protocol::{self, Incoming};
use super::{args, stream::ClaudeTurn};
use crate::agents::asks::{AskRequest, Verdict};
use crate::agents::cli::{self, AgentError, AgentId};
use crate::agents::events::HostEvent;
use crate::agents::host::{AgentHost, HostConfig};
use crate::infra::process::{self, KillSwitch, SessionExit};

const START_TIMEOUT: Duration = Duration::from_secs(60);
const INIT_REQUEST: &str = "init";

type SharedStdin = Arc<Mutex<ChildStdin>>;

pub struct ClaudeHost {
    stdin: SharedStdin,
    events: Mutex<Receiver<HostEvent>>,
    switch: Arc<KillSwitch>,
    alive: Arc<AtomicBool>,
    sequence: AtomicU64,
}

impl ClaudeHost {
    pub fn start(config: &HostConfig<'_>) -> Result<Self, AgentError> {
        let bin = match config.bin {
            Some(bin) => bin.to_owned(),
            None => cli::require_binary(AgentId::Claude)?,
        };
        let launch = cli::launch(AgentId::Claude, config.home, Some(&config.key.cwd))?;
        let args = args::hosted(config.key.model.as_deref(), config.session, config.key.access, config.mcp.as_ref());
        let session = process::spawn_session(&bin, &args, &launch)?;
        let stdin = Arc::new(Mutex::new(session.stdin));
        let alive = Arc::new(AtomicBool::new(true));
        let (events, receiver) = mpsc::channel();
        let reader = Reader {
            stdin: Arc::clone(&stdin),
            events,
            alive: Arc::clone(&alive),
        };
        let switch = session.exit.kill_switch();
        let (stdout, exit) = (session.stdout, session.exit);
        thread::spawn(move || reader.run(stdout, exit));
        let host = Self {
            stdin,
            events: Mutex::new(receiver),
            switch,
            alive,
            sequence: AtomicU64::new(0),
        };
        write(&host.stdin, &protocol::initialize(INIT_REQUEST))?;
        host.wait_ready()?;
        log::info!("Claude Code session started in {}", config.key.cwd.display());
        Ok(host)
    }

    fn wait_ready(&self) -> Result<(), AgentError> {
        let deadline = Instant::now() + START_TIMEOUT;
        while let Some(left) = deadline.checked_duration_since(Instant::now()) {
            match self.next_event(left) {
                Some(HostEvent::Ready) => return Ok(()),
                Some(HostEvent::Exited { stderr }) => return Err(start_failure(&stderr)),
                Some(other) => log::debug!("Claude Code sent {other:?} before it was ready"),
                None => break,
            }
        }
        self.stop();
        Err(AgentError::Timeout)
    }

    fn next_request_id(&self, kind: &str) -> String {
        format!("{kind}-{}", self.sequence.fetch_add(1, Ordering::Relaxed) + 1)
    }
}

impl AgentHost for ClaudeHost {
    fn prompt(&self, text: &str) -> Result<(), AgentError> {
        write(&self.stdin, &protocol::user_message(text))
    }

    fn next_event(&self, timeout: Duration) -> Option<HostEvent> {
        let events = self.events.lock().unwrap_or_else(|e| e.into_inner());
        match events.recv_timeout(timeout) {
            Ok(event) => Some(event),
            Err(RecvTimeoutError::Timeout) => None,
            Err(RecvTimeoutError::Disconnected) => Some(HostEvent::Exited { stderr: String::new() }),
        }
    }

    fn respond(&self, request: &AskRequest, verdict: &Verdict) -> Result<(), AgentError> {
        write(&self.stdin, &protocol::verdict_response(&request.request_id, verdict))
    }

    fn interrupt(&self) -> Result<(), AgentError> {
        write(&self.stdin, &protocol::interrupt(&self.next_request_id("interrupt")))
    }

    fn stop(&self) {
        self.alive.store(false, Ordering::SeqCst);
        self.switch.kill();
    }

    fn is_alive(&self) -> bool {
        self.alive.load(Ordering::SeqCst) && !self.switch.was_killed()
    }
}

impl Drop for ClaudeHost {
    fn drop(&mut self) {
        self.stop();
    }
}

struct Reader {
    stdin: SharedStdin,
    events: Sender<HostEvent>,
    alive: Arc<AtomicBool>,
}

impl Reader {
    fn run(self, lines: Lines<BufReader<ChildStdout>>, exit: SessionExit) {
        let mut turn = ClaudeTurn::default();
        for line in lines.map_while(Result::ok) {
            let Ok(value) = serde_json::from_str::<Value>(line.trim()) else {
                continue;
            };
            if !self.handle(&value, &mut turn) {
                break;
            }
        }
        self.alive.store(false, Ordering::SeqCst);
        let stderr = exit.finish().map(|end| end.stderr).unwrap_or_default();
        log::info!("Claude Code session ended");
        let _ = self.events.send(HostEvent::Exited { stderr });
    }

    fn handle(&self, value: &Value, turn: &mut ClaudeTurn) -> bool {
        match protocol::classify(value) {
            Incoming::ControlResponse { request_id } if request_id == INIT_REQUEST => self.emit(HostEvent::Ready),
            Incoming::ControlResponse { .. } => true,
            Incoming::ControlRequest { request_id, request } => self.on_request(request_id, request),
            Incoming::Output => self.on_output(value, turn),
        }
    }

    fn on_request(&self, request_id: &str, request: &Value) -> bool {
        if let Some(ask) = protocol::ask_request(request_id, request) {
            return self.emit(HostEvent::Ask(ask));
        }
        let subtype = request.get("subtype").and_then(Value::as_str).unwrap_or("this request");
        log::warn!("Claude Code asked for {subtype}, which Procheck does not support");
        if let Err(e) = write(&self.stdin, &protocol::unsupported_response(request_id, subtype)) {
            log::warn!("{e}");
        }
        true
    }

    fn on_output(&self, value: &Value, turn: &mut ClaudeTurn) -> bool {
        for signal in turn.feed_event(value) {
            if !self.emit(HostEvent::Stream(signal)) {
                return false;
            }
        }
        if value.get("type").and_then(Value::as_str) != Some("result") {
            return true;
        }
        self.emit(HostEvent::TurnEnded(std::mem::take(turn).finish()))
    }

    fn emit(&self, event: HostEvent) -> bool {
        self.events.send(event).is_ok()
    }
}

fn write(stdin: &SharedStdin, message: &Value) -> Result<(), AgentError> {
    let mut line = message.to_string();
    line.push('\n');
    let mut pipe = stdin.lock().unwrap_or_else(|e| e.into_inner());
    pipe.write_all(line.as_bytes())
        .and_then(|()| pipe.flush())
        .map_err(|e| AgentError::Failed(format!("Claude Code stopped reading its input: {e}")))
}

fn start_failure(stderr: &str) -> AgentError {
    let reason = stderr.lines().rev().map(str::trim).find(|l| !l.is_empty()).unwrap_or("Claude Code exited while starting");
    if cli::looks_signed_out(reason) {
        AgentError::SignedOut
    } else {
        AgentError::Failed(reason.to_owned())
    }
}
