//! One chat turn: records the user's message, runs it in the chat's agent session, streams the
//! answer with its tool calls, permission requests and questions, and records it.
//! Claude Code chats keep a hosted session between turns; Codex chats run the CLI once per turn.
use std::collections::HashMap;
use std::path::PathBuf;
use std::sync::{Arc, Mutex, MutexGuard};
use std::time::{Duration, Instant};

use serde::Serialize;

use super::store::{ChatStore, ChatStoreError};
use super::turn::{ItemChange, TurnItems};
use super::{ChatItem, ChatMessage, ChatSummary, MessageStatus, Role, ToolAccess, UsageLimits, now, title_from};
use crate::agents::asks::policy::PolicyDirs;
use crate::agents::asks::{AskBroker, AskScope};
use crate::agents::claude::host::ClaudeHost;
use crate::agents::events::{HostEvent, Signal, TurnOutcome};
use crate::agents::host::{AgentHost, HostConfig, HostKey};
use crate::agents::oneshot::{self, CliRun, Execution};
use crate::agents::registry::HostRegistry;
use crate::agents::{AgentError, AgentId};
use crate::features::settings::AgentSettings;
use crate::infra::process::KillSwitch;

const POLL: Duration = Duration::from_millis(500);
const INTERRUPT_GRACE: Duration = Duration::from_secs(15);
const AUDIT_SUFFIX: &str = ".asks.jsonl";

#[derive(Debug, Clone, Serialize)]
#[serde(tag = "type", rename_all = "camelCase", rename_all_fields = "camelCase")]
pub enum ChatEvent {
    UserMessage { chat: ChatSummary, message: ChatMessage },
    Started { session_id: String, model: Option<String> },
    Delta { index: usize, text: String },
    Item { index: usize, item: ChatItem },
}

impl From<ItemChange> for ChatEvent {
    fn from(change: ItemChange) -> Self {
        match change {
            ItemChange::Delta { index, text } => Self::Delta { index, text },
            ItemChange::Item { index, item } => Self::Item { index, item },
        }
    }
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TurnResult {
    pub chat: ChatSummary,
    pub message: ChatMessage,
    pub limits: Vec<UsageLimits>,
}

#[derive(Debug)]
pub enum ChatRunError {
    Empty,
    Busy,
    Store(ChatStoreError),
}

impl ChatRunError {
    pub fn code(&self) -> &'static str {
        match self {
            Self::Empty => "empty",
            Self::Busy => "busy",
            Self::Store(e) => e.code(),
        }
    }
}

impl std::fmt::Display for ChatRunError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            Self::Empty => write!(f, "the message is empty"),
            Self::Busy => write!(f, "this chat is still answering"),
            Self::Store(e) => write!(f, "{e}"),
        }
    }
}

impl std::error::Error for ChatRunError {}

impl From<ChatStoreError> for ChatRunError {
    fn from(e: ChatStoreError) -> Self {
        Self::Store(e)
    }
}

enum Stopper {
    Kill(Arc<KillSwitch>),
    Interrupt(Arc<dyn AgentHost>),
}

impl Stopper {
    fn stop(&self) {
        match self {
            Self::Kill(switch) => switch.kill(),
            Self::Interrupt(host) => {
                if let Err(e) = host.interrupt() {
                    log::warn!("could not interrupt the agent: {e}");
                    host.stop();
                }
            }
        }
    }
}

#[derive(Default)]
struct RunSlot {
    stopper: Option<Stopper>,
    stop_requested: Option<Instant>,
}

#[derive(Default)]
pub struct ChatRuns {
    slots: Mutex<HashMap<String, RunSlot>>,
}

impl ChatRuns {
    pub fn stop(&self, chat_id: &str) -> bool {
        let mut slots = self.lock();
        let Some(slot) = slots.get_mut(chat_id) else {
            return false;
        };
        slot.stop_requested.get_or_insert_with(Instant::now);
        if let Some(stopper) = &slot.stopper {
            stopper.stop();
        }
        log::info!("stopping the turn of chat {chat_id}");
        true
    }

    pub fn running(&self) -> Vec<String> {
        self.lock().keys().cloned().collect()
    }

    fn claim(&self, chat_id: &str) -> Result<RunGuard<'_>, ChatRunError> {
        let mut slots = self.lock();
        if slots.contains_key(chat_id) {
            return Err(ChatRunError::Busy);
        }
        slots.insert(chat_id.to_owned(), RunSlot::default());
        Ok(RunGuard {
            runs: self,
            chat_id: chat_id.to_owned(),
        })
    }

    fn attach(&self, chat_id: &str, stopper: Stopper) {
        let mut slots = self.lock();
        let Some(slot) = slots.get_mut(chat_id) else {
            return;
        };
        if slot.stop_requested.is_some() {
            stopper.stop();
        }
        slot.stopper = Some(stopper);
    }

    fn stop_requested(&self, chat_id: &str) -> Option<Instant> {
        self.lock().get(chat_id).and_then(|s| s.stop_requested)
    }

    fn lock(&self) -> MutexGuard<'_, HashMap<String, RunSlot>> {
        self.slots.lock().unwrap_or_else(|e| e.into_inner())
    }
}

struct RunGuard<'a> {
    runs: &'a ChatRuns,
    chat_id: String,
}

impl Drop for RunGuard<'_> {
    fn drop(&mut self) {
        self.runs.lock().remove(&self.chat_id);
    }
}

pub struct TurnContext<'a> {
    pub store: &'a ChatStore,
    pub runs: &'a ChatRuns,
    pub hosts: &'a HostRegistry,
    pub asks: &'a AskBroker,
    pub claude: AgentSettings,
    pub codex: AgentSettings,
    pub cli_dir: PathBuf,
    pub cwd: PathBuf,
    pub access: ToolAccess,
    pub bin: Option<PathBuf>,
}

impl TurnContext<'_> {
    fn settings(&self, agent: AgentId) -> &AgentSettings {
        match agent {
            AgentId::Claude => &self.claude,
            AgentId::Codex => &self.codex,
        }
    }
}

struct Turn<'a> {
    ctx: &'a TurnContext<'a>,
    chat: &'a ChatSummary,
    home: PathBuf,
    prompt: &'a str,
}

impl Turn<'_> {
    fn model(&self) -> Option<String> {
        self.chat.selected_model.clone().or_else(|| self.ctx.settings(self.chat.agent).model.clone())
    }
}

struct Answer {
    execution: Execution,
    items: Vec<ChatItem>,
}

pub fn send(ctx: &TurnContext<'_>, chat_id: &str, text: &str, emit: &mut dyn FnMut(ChatEvent)) -> Result<TurnResult, ChatRunError> {
    let prompt = text.trim();
    if prompt.is_empty() {
        return Err(ChatRunError::Empty);
    }
    let _guard = ctx.runs.claim(chat_id)?;
    let (chat, user_message) = record_user_message(ctx.store, chat_id, prompt)?;
    emit(ChatEvent::UserMessage {
        chat: chat.clone(),
        message: user_message,
    });

    let turn = Turn {
        ctx,
        chat: &chat,
        home: ctx.cli_dir.join(chat.agent.key()),
        prompt,
    };
    log::info!("chat {chat_id}: {} turn ({})", chat.agent.name(), if chat.session_id.is_some() { "resume" } else { "new session" });
    let answer = match chat.agent {
        AgentId::Claude => hosted(&turn, emit),
        AgentId::Codex => one_shot(&turn, emit),
    };
    let (message, outcome) = assistant_message(ctx.store, answer);
    ctx.store.append(chat_id, &message)?;
    let chat = ctx.store.update(chat_id, |c| apply_outcome(c, &outcome))?;
    if let Some(limits) = outcome.limits
        && let Err(e) = ctx.store.save_limits(limits)
    {
        log::warn!("could not save usage limits: {e}");
    }
    log::info!("chat {chat_id} turn ended: {:?}", message.status);
    Ok(TurnResult {
        chat,
        message,
        limits: ctx.store.limits(),
    })
}

pub fn audit_file(store: &ChatStore, chat_id: &str) -> PathBuf {
    store.dir().join(format!("{chat_id}{AUDIT_SUFFIX}"))
}

fn record_user_message(store: &ChatStore, chat_id: &str, prompt: &str) -> Result<(ChatSummary, ChatMessage), ChatRunError> {
    let existing = store.get(chat_id)?;
    if existing.title.trim().is_empty() {
        let title = title_from(prompt);
        store.update(chat_id, |c| c.title = title)?;
    }
    let message = ChatMessage {
        id: store.new_message_id(),
        role: Role::User,
        at: now(),
        text: prompt.to_owned(),
        status: MessageStatus::Complete,
        error: None,
        items: Vec::new(),
    };
    let chat = store.append(chat_id, &message)?;
    Ok((chat, message))
}

fn one_shot(turn: &Turn<'_>, emit: &mut dyn FnMut(ChatEvent)) -> Answer {
    let ctx = turn.ctx;
    let model = turn.model();
    let run = CliRun {
        agent: turn.chat.agent,
        bin: ctx.bin.as_deref(),
        home: &turn.home,
        cwd: &ctx.cwd,
        model: model.as_deref(),
        session: turn.chat.session_id.as_deref(),
        access: ctx.access,
        prompt: turn.prompt,
        require_text: true,
    };
    let mut items = TurnItems::default();
    let execution = oneshot::run_cli(&run, &mut |switch| ctx.runs.attach(&turn.chat.id, Stopper::Kill(switch)), &mut |signal| {
        forward(&mut items, &signal, emit)
    });
    let items = items.finish(execution.killed);
    Answer { execution, items }
}

fn hosted(turn: &Turn<'_>, emit: &mut dyn FnMut(ChatEvent)) -> Answer {
    let ctx = turn.ctx;
    let chat_id = turn.chat.id.as_str();
    let key = HostKey {
        agent: turn.chat.agent,
        model: turn.model(),
        cwd: ctx.cwd.clone(),
        access: ctx.access,
    };
    let host = ctx.hosts.acquire(chat_id, &key, || start_host(turn, &key));
    let host = match host {
        Ok(host) => host,
        Err(e) => return failed(e),
    };
    ctx.runs.attach(chat_id, Stopper::Interrupt(Arc::clone(&host)));
    if let Err(e) = host.prompt(turn.prompt) {
        ctx.hosts.release(chat_id);
        return failed(e);
    }
    let answer = converse(turn, host.as_ref(), emit);
    ctx.hosts.touch(chat_id);
    answer
}

fn start_host(turn: &Turn<'_>, key: &HostKey) -> Result<Arc<dyn AgentHost>, AgentError> {
    let config = HostConfig {
        key,
        bin: turn.ctx.bin.as_deref(),
        home: &turn.home,
        session: turn.chat.session_id.as_deref(),
        mcp: None,
    };
    Ok(Arc::new(ClaudeHost::start(&config)?))
}

fn converse(turn: &Turn<'_>, host: &dyn AgentHost, emit: &mut dyn FnMut(ChatEvent)) -> Answer {
    let ctx = turn.ctx;
    let chat_id = turn.chat.id.as_str();
    let write_dir = write_dir(ctx);
    let scope = AskScope {
        owner: chat_id,
        policy: write_dir.as_deref().map(|write| PolicyDirs { read: &ctx.cwd, write }),
        audit_file: Some(audit_file(ctx.store, chat_id)),
    };
    let mut items = TurnItems::default();
    loop {
        let Some(event) = host.next_event(POLL) else {
            if overdue(ctx.runs.stop_requested(chat_id)) {
                log::warn!("chat {chat_id}: the agent did not stop in time, ending its session");
                ctx.hosts.release(chat_id);
                let outcome = TurnOutcome { text: items.text(), ..Default::default() };
                return Answer { execution: stopped(outcome), items: items.finish(true) };
            }
            continue;
        };
        match event {
            HostEvent::Ready => {}
            HostEvent::Stream(signal) => forward(&mut items, &signal, emit),
            HostEvent::Ask(request) => {
                let resolution = ctx.asks.resolve(&scope, &request, &mut |pending| emit(items.ask_opened(&request, pending).into()));
                if let Some(change) = items.ask_resolved(&request, &resolution) {
                    emit(change.into());
                }
                if let Err(e) = host.respond(&request, &resolution.verdict) {
                    log::warn!("chat {chat_id}: {e}");
                }
            }
            HostEvent::TurnEnded(outcome) => {
                let was_stopped = ctx.runs.stop_requested(chat_id).is_some();
                let execution = if was_stopped { stopped(outcome) } else { finished(outcome) };
                return Answer { execution, items: items.finish(was_stopped) };
            }
            HostEvent::Exited { stderr } => {
                ctx.hosts.release(chat_id);
                let was_stopped = ctx.runs.stop_requested(chat_id).is_some();
                let outcome = TurnOutcome { text: items.text(), ..Default::default() };
                let execution = if was_stopped {
                    stopped(outcome)
                } else {
                    let failure = oneshot::failure_of(&outcome, false, &stderr, true);
                    Execution { outcome, killed: false, failure }
                };
                return Answer { execution, items: items.finish(was_stopped) };
            }
        }
    }
}

fn write_dir(ctx: &TurnContext<'_>) -> Option<PathBuf> {
    match ctx.access {
        ToolAccess::None => None,
        ToolAccess::ProjectFiles => Some(ctx.cwd.clone()),
        ToolAccess::Agent { write_dir } => Some(ctx.cwd.join(write_dir)),
    }
}

fn forward(items: &mut TurnItems, signal: &Signal, emit: &mut dyn FnMut(ChatEvent)) {
    if let Signal::Session { id, model } = signal {
        emit(ChatEvent::Started { session_id: id.clone(), model: model.clone() });
    }
    if let Some(change) = items.apply(signal) {
        emit(change.into());
    }
}

fn overdue(requested: Option<Instant>) -> bool {
    requested.is_some_and(|at| at.elapsed() >= INTERRUPT_GRACE)
}

fn finished(outcome: TurnOutcome) -> Execution {
    let failure = oneshot::failure_of(&outcome, true, "", true);
    Execution { outcome, killed: false, failure }
}

fn stopped(outcome: TurnOutcome) -> Execution {
    Execution { outcome, killed: true, failure: None }
}

fn failed(error: AgentError) -> Answer {
    Answer { execution: Execution::failed(error), items: Vec::new() }
}

fn assistant_message(store: &ChatStore, answer: Answer) -> (ChatMessage, TurnOutcome) {
    let Answer { execution, items } = answer;
    let status = if execution.killed {
        MessageStatus::Stopped
    } else if execution.failure.is_some() {
        MessageStatus::Error
    } else {
        MessageStatus::Complete
    };
    let message = ChatMessage {
        id: store.new_message_id(),
        role: Role::Assistant,
        at: now(),
        text: execution.outcome.text.clone(),
        status,
        error: execution.failure,
        items: kept(items),
    };
    (message, execution.outcome)
}

fn kept(items: Vec<ChatItem>) -> Vec<ChatItem> {
    if items.iter().any(|i| !matches!(i, ChatItem::Text { .. })) { items } else { Vec::new() }
}

fn apply_outcome(chat: &mut ChatSummary, outcome: &TurnOutcome) {
    if let Some(session_id) = &outcome.session_id {
        chat.session_id = Some(session_id.clone());
    }
    if let Some(model) = &outcome.model {
        chat.model = Some(model.clone());
    }
    if let Some(context) = &outcome.context {
        chat.usage.context = Some(context.clone());
    }
    chat.usage.totals.add(outcome.totals);
    if let Some(cost) = outcome.cost_usd {
        chat.usage.cost_usd = Some(chat.usage.cost_usd.unwrap_or(0.0) + cost);
    }
}

#[cfg(all(test, windows))]
mod tests {
    use std::fs;
    use std::thread;

    use super::*;
    use crate::agents::asks::AskAnswer;
    use crate::features::chats::{AskStatus, ToolStatus};

    const INIT: &str = r#"{"type":"control_response","response":{"subtype":"success","request_id":"init","response":{}}}"#;

    const ANSWER: &str = concat!(
        r#"{"type":"system","subtype":"init","session_id":"ses-9","model":"claude-haiku-5-5"}"#, "\r\n",
        r#"{"type":"stream_event","event":{"type":"content_block_delta","delta":{"type":"text_delta","text":"Hi"}}}"#, "\r\n",
        r#"{"type":"result","is_error":false,"session_id":"ses-9","result":"Hi","usage":{"input_tokens":5,"cache_read_input_tokens":10,"output_tokens":2},"modelUsage":{"claude-haiku-5-5":{"contextWindow":200000}}}"#, "\r\n",
    );

    const ASK: &str = concat!(
        r#"{"type":"assistant","message":{"content":[{"type":"tool_use","id":"tu-1","name":"WebFetch","input":{"url":"https://example.com/tests"}}]}}"#, "\r\n",
        r#"{"type":"control_request","request_id":"perm-1","request":{"subtype":"can_use_tool","tool_name":"WebFetch","tool_use_id":"tu-1","input":{"url":"https://example.com/tests"}}}"#, "\r\n",
    );

    const AFTER_ASK: &str = concat!(
        r#"{"type":"user","message":{"content":[{"type":"tool_result","tool_use_id":"tu-1","content":"2 passed","is_error":false}]}}"#, "\r\n",
        r#"{"type":"stream_event","event":{"type":"content_block_delta","delta":{"type":"text_delta","text":"Tests pass."}}}"#, "\r\n",
        r#"{"type":"result","is_error":false,"session_id":"ses-9","result":"Tests pass."}"#, "\r\n",
    );

    const FAKE_HOST: &str = r#"
$dir = Split-Path -Parent $MyInvocation.MyCommand.Path
[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding $false
function Send-Lines($name) { foreach ($line in [IO.File]::ReadAllLines("$dir\$name")) { [Console]::Out.WriteLine($line) }; [Console]::Out.Flush() }
function Save($name, $text) { [IO.File]::WriteAllText("$dir\$name", $text) }
Save 'claude.args' ($args -join ' ')
Send-Lines 'claude.init.jsonl'
$init = [Console]::In.ReadLine()
Save 'claude.stdin' ([Console]::In.ReadLine())
if (Test-Path "$dir\claude.ask.jsonl") {
    Send-Lines 'claude.ask.jsonl'
    Save 'claude.verdict' ([Console]::In.ReadLine())
}
Send-Lines 'claude.jsonl'
"#;

    struct Fixture {
        dir: PathBuf,
        store: ChatStore,
        runs: ChatRuns,
        hosts: HostRegistry,
        asks: AskBroker,
    }

    impl Fixture {
        fn new(name: &str) -> Self {
            let dir = std::env::temp_dir().join(format!("procheck-runner-{name}-{}", std::process::id()));
            let _ = fs::remove_dir_all(&dir);
            fs::create_dir_all(dir.join("scratch")).unwrap();
            let store = ChatStore::open(dir.join("chats")).unwrap();
            Self {
                dir,
                store,
                runs: ChatRuns::default(),
                hosts: HostRegistry::default(),
                asks: AskBroker::default(),
            }
        }

        fn fake_host(&self, answer: &str, ask: Option<&str>) -> String {
            fs::write(self.dir.join("claude.init.jsonl"), format!("{INIT}\r\n")).unwrap();
            fs::write(self.dir.join("claude.jsonl"), answer).unwrap();
            if let Some(ask) = ask {
                fs::write(self.dir.join("claude.ask.jsonl"), ask).unwrap();
            }
            fs::write(self.dir.join("claude.ps1"), FAKE_HOST).unwrap();
            let script = self.dir.join("claude.cmd");
            fs::write(&script, "@powershell -NoProfile -NonInteractive -ExecutionPolicy Bypass -File \"%~dp0claude.ps1\" %*\r\n").unwrap();
            script.display().to_string()
        }

        fn fake_oneshot(&self, name: &str, stdout: &str) -> String {
            fs::write(self.dir.join(format!("{name}.jsonl")), stdout).unwrap();
            let script = self.dir.join(format!("{name}.cmd"));
            fs::write(&script, format!("@echo off\r\necho %* > \"%~dp0{name}.args\"\r\nmore > \"%~dp0{name}.stdin\"\r\ntype \"%~dp0{name}.jsonl\"\r\n")).unwrap();
            script.display().to_string()
        }

        fn context(&self, bin: Option<String>) -> TurnContext<'_> {
            TurnContext {
                store: &self.store,
                runs: &self.runs,
                hosts: &self.hosts,
                asks: &self.asks,
                claude: AgentSettings::default(),
                codex: AgentSettings::default(),
                cli_dir: self.dir.join("cli"),
                cwd: self.dir.join("scratch"),
                access: ToolAccess::None,
                bin: bin.map(PathBuf::from),
            }
        }

        fn read(&self, name: &str) -> String {
            fs::read_to_string(self.dir.join(name)).unwrap()
        }
    }

    impl Drop for Fixture {
        fn drop(&mut self) {
            self.hosts.stop_all();
            let _ = fs::remove_dir_all(&self.dir);
        }
    }

    #[test]
    fn a_hosted_turn_records_both_messages_and_the_session() {
        let fx = Fixture::new("ok");
        let bin = fx.fake_host(ANSWER, None);
        let chat = fx.store.create(AgentId::Claude, None, None).unwrap();
        let mut events = Vec::new();

        let result = send(&fx.context(Some(bin)), &chat.id, "  Hello there\nsecond line ", &mut |e| events.push(e)).unwrap();

        assert_eq!(result.message.text, "Hi");
        assert_eq!(result.message.status, MessageStatus::Complete);
        assert!(result.message.items.is_empty());
        assert_eq!(result.chat.title, "Hello there");
        assert_eq!(result.chat.session_id.as_deref(), Some("ses-9"));
        assert_eq!(result.chat.usage.context.as_ref().and_then(|c| c.window), Some(200_000));
        assert!(matches!(events[0], ChatEvent::UserMessage { .. }));
        assert!(matches!(&events[1], ChatEvent::Started { session_id, .. } if session_id == "ses-9"));
        assert!(matches!(&events[2], ChatEvent::Item { index: 0, item: ChatItem::Text { text } } if text == "Hi"));
        let prompt: serde_json::Value = serde_json::from_str(fx.read("claude.stdin").trim()).unwrap();
        assert_eq!(prompt["message"]["content"], "Hello there\nsecond line");
        assert!(fx.read("claude.args").contains("--permission-prompt-tool stdio"));
        assert!(fx.runs.running().is_empty());
    }

    #[test]
    fn a_new_model_starts_a_new_session_that_resumes_the_chat() {
        let fx = Fixture::new("model");
        let bin = fx.fake_host(ANSWER, None);
        let mut ctx = fx.context(Some(bin));
        ctx.claude.model = Some("sonnet".into());
        let chat = fx.store.create(AgentId::Claude, Some("haiku".into()), None).unwrap();

        send(&ctx, &chat.id, "hi", &mut |_| {}).unwrap();
        assert!(fx.read("claude.args").contains("--model haiku"));

        fx.store.update(&chat.id, |c| c.selected_model = None).unwrap();
        send(&ctx, &chat.id, "again", &mut |_| {}).unwrap();
        let args = fx.read("claude.args");
        assert!(args.contains("--model sonnet") && args.contains("--resume ses-9"), "{args}");
    }

    #[test]
    fn a_request_outside_the_policy_waits_for_the_user_and_its_answer_reaches_the_cli() {
        let fx = Fixture::new("ask");
        let bin = fx.fake_host(AFTER_ASK, Some(ASK));
        let mut ctx = fx.context(Some(bin));
        ctx.access = ToolAccess::ProjectFiles;
        let chat = fx.store.create(AgentId::Claude, None, Some("p1".into())).unwrap();
        let mut events = Vec::new();

        let result = thread::scope(|scope| {
            scope.spawn(|| {
                while fx.asks.pending(&chat.id).is_empty() {
                    thread::sleep(Duration::from_millis(10));
                }
                let id = fx.asks.pending(&chat.id).remove(0);
                assert!(fx.asks.answer(&chat.id, &id, AskAnswer::AllowForChat));
            });
            send(&ctx, &chat.id, "run the tests", &mut |e| events.push(e)).unwrap()
        });

        let verdict: serde_json::Value = serde_json::from_str(fx.read("claude.verdict").trim()).unwrap();
        assert_eq!(verdict["response"]["request_id"], "perm-1");
        assert_eq!(verdict["response"]["response"]["behavior"], "allow");
        assert!(events.iter().any(|e| matches!(e, ChatEvent::Item { item: ChatItem::Tool { ask: Some(a), .. }, .. } if a.status == AskStatus::Pending)));
        let ChatItem::Tool { status, ask, output, .. } = &result.message.items[0] else { panic!("a tool") };
        assert_eq!((*status, ask.as_ref().map(|a| a.status)), (ToolStatus::Done, Some(AskStatus::AllowedForChat)));
        assert_eq!(output.as_deref(), Some("2 passed"));
        assert_eq!(result.message.text, "Tests pass.");
        assert!(fx.read(&format!("chats/{}.asks.jsonl", chat.id)).contains("\"decidedBy\":\"user\""));
    }

    #[test]
    fn a_missing_cli_is_recorded_as_an_error_reply() {
        let fx = Fixture::new("missing");
        let chat = fx.store.create(AgentId::Claude, None, None).unwrap();

        let result = send(&fx.context(Some("Z:\\nowhere\\claude.exe".into())), &chat.id, "hi", &mut |_| {}).unwrap();

        assert_eq!(result.message.status, MessageStatus::Error);
        assert_eq!(result.message.error.unwrap().code, "notInstalled");
        assert_eq!(result.chat.session_id, None);
    }

    #[test]
    fn a_failed_turn_keeps_the_previous_session() {
        let fx = Fixture::new("failed");
        let bin = fx.fake_host(r#"{"type":"result","is_error":true,"result":"Not logged in · Please run /login"}"#, None);
        let chat = fx.store.create(AgentId::Claude, None, None).unwrap();
        fx.store.update(&chat.id, |c| c.session_id = Some("old".into())).unwrap();

        let result = send(&fx.context(Some(bin)), &chat.id, "hi", &mut |_| {}).unwrap();

        assert_eq!(result.message.error.unwrap().code, "signedOut");
        assert_eq!(result.chat.session_id.as_deref(), Some("old"));
        assert!(fx.read("claude.args").contains("--resume old"));
    }

    #[test]
    fn codex_chats_run_the_cli_once_per_turn() {
        let fx = Fixture::new("codex");
        let answer = concat!(
            r#"{"type":"thread.started","thread_id":"t-1"}"#, "\r\n",
            r#"{"type":"item.completed","item":{"id":"i1","type":"agent_message","text":"Hello"}}"#, "\r\n",
            r#"{"type":"turn.completed","usage":{"input_tokens":3,"output_tokens":1}}"#, "\r\n",
        );
        let bin = fx.fake_oneshot("codex", answer);
        let chat = fx.store.create(AgentId::Codex, None, None).unwrap();

        let result = send(&fx.context(Some(bin)), &chat.id, "hi", &mut |_| {}).unwrap();

        assert_eq!(result.message.text, "Hello");
        assert_eq!(result.chat.session_id.as_deref(), Some("t-1"));
        assert!(fx.read("codex.args").starts_with("exec"));
    }

    #[test]
    fn empty_messages_and_parallel_turns_are_rejected() {
        let fx = Fixture::new("busy");
        let chat = fx.store.create(AgentId::Claude, None, None).unwrap();
        assert!(matches!(send(&fx.context(None), &chat.id, "  ", &mut |_| {}), Err(ChatRunError::Empty)));

        let _guard = fx.runs.claim(&chat.id).unwrap();
        assert!(matches!(send(&fx.context(None), &chat.id, "hi", &mut |_| {}), Err(ChatRunError::Busy)));
        assert!(fx.runs.stop(&chat.id));
        assert!(!fx.runs.stop("other"));
    }
}
