//! Settles permission requests and questions. The policy and the permissions given for the chat
//! answer first; what is left waits for the user without a time limit. Cancelling a chat's requests,
//! or dropping the broker, denies them.
use std::collections::{HashMap, HashSet};
use std::path::PathBuf;
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::mpsc::{self, Sender};
use std::sync::{Mutex, MutexGuard};

use super::audit::{self, AuditRecord};
use super::policy::{self, PolicyDirs};
use super::{AskAnswer, AskKind, AskRequest, Decider, PendingAsk, Resolution, Verdict, question_input};
use crate::agents::usage::now;

const DENIED_BY_USER: &str = "The user denied this request.";
const CANCELLED: &str = "The user stopped the turn before answering.";
const WRONG_ANSWER: &str = "The answer did not match the request.";
const GRANTED_REASON: &str = "Allowed for this chat";

pub struct AskScope<'a> {
    pub owner: &'a str,
    pub policy: Option<PolicyDirs<'a>>,
    pub audit_file: Option<PathBuf>,
}

struct Waiting {
    id: String,
    reply: Sender<AskAnswer>,
}

#[derive(Default)]
struct State {
    waiting: HashMap<String, Vec<Waiting>>,
    grants: HashMap<String, HashSet<String>>,
}

#[derive(Default)]
pub struct AskBroker {
    state: Mutex<State>,
    sequence: AtomicU64,
}

impl AskBroker {
    pub fn resolve(&self, scope: &AskScope<'_>, request: &AskRequest, opened: &mut dyn FnMut(&PendingAsk)) -> Resolution {
        let resolution = self.settle(scope, request, opened);
        if let Some(file) = &scope.audit_file {
            audit::append(file, &AuditRecord {
                at: now(),
                ask_id: resolution.ask_id.as_deref(),
                kind: &request.kind,
                allowed: resolution.verdict.allowed(),
                decided_by: resolution.decided_by,
                for_chat: resolution.for_chat,
                reason: resolution.reason.as_deref(),
            });
        }
        resolution
    }

    pub fn answer(&self, owner: &str, ask_id: &str, answer: AskAnswer) -> bool {
        let mut state = self.lock();
        let Some(waiting) = state.waiting.get_mut(owner) else {
            return false;
        };
        let Some(position) = waiting.iter().position(|w| w.id == ask_id) else {
            return false;
        };
        let entry = waiting.remove(position);
        entry.reply.send(answer).is_ok()
    }

    pub fn cancel(&self, owner: &str) -> usize {
        let cancelled = self.lock().waiting.remove(owner).map_or(0, |w| w.len());
        if cancelled > 0 {
            log::info!("denied {cancelled} open request(s) of {owner}");
        }
        cancelled
    }

    pub fn forget(&self, owner: &str) {
        let mut state = self.lock();
        state.waiting.remove(owner);
        state.grants.remove(owner);
    }

    #[cfg(test)]
    pub fn pending(&self, owner: &str) -> Vec<String> {
        self.lock().waiting.get(owner).map(|w| w.iter().map(|w| w.id.clone()).collect()).unwrap_or_default()
    }

    fn settle(&self, scope: &AskScope<'_>, request: &AskRequest, opened: &mut dyn FnMut(&PendingAsk)) -> Resolution {
        if let AskKind::Permission { tool, .. } = &request.kind {
            if let Some(ruling) = policy::evaluate(scope.policy, tool, &request.input) {
                return decided(request, ruling.allow, Decider::Policy, Some(ruling.reason.to_owned()));
            }
            if self.granted(scope.owner, &policy::grant_key(tool, &request.input)) {
                return decided(request, true, Decider::Grant, Some(GRANTED_REASON.to_owned()));
            }
        }
        self.ask_user(scope.owner, request, opened)
    }

    fn ask_user(&self, owner: &str, request: &AskRequest, opened: &mut dyn FnMut(&PendingAsk)) -> Resolution {
        let id = format!("ask-{}", self.sequence.fetch_add(1, Ordering::Relaxed) + 1);
        let (reply, answer) = mpsc::channel();
        self.lock().waiting.entry(owner.to_owned()).or_default().push(Waiting { id: id.clone(), reply });
        opened(&PendingAsk { id: id.clone(), kind: request.kind.clone() });
        let answer = answer.recv().ok();
        self.forget_waiting(owner, &id);
        let mut resolution = match answer {
            Some(answer) => self.apply(owner, request, answer),
            None => decided(request, false, Decider::Cancelled, Some(CANCELLED.to_owned())),
        };
        resolution.ask_id = Some(id);
        resolution
    }

    fn apply(&self, owner: &str, request: &AskRequest, answer: AskAnswer) -> Resolution {
        match (&request.kind, answer) {
            (AskKind::Permission { .. }, AskAnswer::Allow) => decided(request, true, Decider::User, None),
            (AskKind::Permission { tool, .. }, AskAnswer::AllowForChat) => {
                self.grant(owner, policy::grant_key(tool, &request.input));
                let mut resolution = decided(request, true, Decider::User, None);
                resolution.for_chat = true;
                resolution
            }
            (_, AskAnswer::Deny) => decided(request, false, Decider::User, Some(DENIED_BY_USER.to_owned())),
            (AskKind::Question { .. }, AskAnswer::Answers { answers }) => Resolution {
                ask_id: None,
                verdict: Verdict::Allow { updated_input: question_input(&request.input, &answers) },
                decided_by: Decider::User,
                for_chat: false,
                reason: None,
                answers: Some(answers),
            },
            _ => decided(request, false, Decider::User, Some(WRONG_ANSWER.to_owned())),
        }
    }

    fn granted(&self, owner: &str, key: &str) -> bool {
        self.lock().grants.get(owner).is_some_and(|g| g.contains(key))
    }

    fn grant(&self, owner: &str, key: String) {
        log::info!("{owner}: {key} allowed for the chat");
        self.lock().grants.entry(owner.to_owned()).or_default().insert(key);
    }

    fn forget_waiting(&self, owner: &str, id: &str) {
        if let Some(waiting) = self.lock().waiting.get_mut(owner) {
            waiting.retain(|w| w.id != id);
        }
    }

    fn lock(&self) -> MutexGuard<'_, State> {
        self.state.lock().unwrap_or_else(|e| e.into_inner())
    }
}

fn decided(request: &AskRequest, allow: bool, decided_by: Decider, reason: Option<String>) -> Resolution {
    let verdict = if allow {
        Verdict::Allow { updated_input: request.input.clone() }
    } else {
        Verdict::Deny { message: reason.clone().unwrap_or_else(|| DENIED_BY_USER.to_owned()) }
    };
    Resolution {
        ask_id: None,
        verdict,
        decided_by,
        for_chat: false,
        reason,
        answers: None,
    }
}

#[cfg(test)]
mod tests {
    use std::path::Path;
    use std::sync::Arc;
    use std::thread;
    use std::time::Duration;

    use serde_json::json;

    use super::*;
    use crate::agents::asks::{Answers, Question};

    const OWNER: &str = "c1";

    fn project(root: &Path) -> PolicyDirs<'_> {
        PolicyDirs { read: root, write: root }
    }

    fn bash(command: &str) -> AskRequest {
        AskRequest {
            request_id: "r1".into(),
            tool_use_id: Some("tu-1".into()),
            kind: AskKind::Permission { tool: "Bash".into(), target: Some(command.into()) },
            input: json!({ "command": command }),
        }
    }

    fn scope(project: Option<&Path>) -> AskScope<'_> {
        AskScope { owner: OWNER, policy: project.map(self::project), audit_file: None }
    }

    fn answer_when_open(broker: &Arc<AskBroker>, answer: AskAnswer) -> thread::JoinHandle<bool> {
        let broker = Arc::clone(broker);
        thread::spawn(move || {
            for _ in 0..200 {
                if let Some(id) = broker.pending(OWNER).first() {
                    return broker.answer(OWNER, id, answer);
                }
                thread::sleep(Duration::from_millis(5));
            }
            false
        })
    }

    #[test]
    fn project_edits_are_settled_by_the_policy() {
        let broker = AskBroker::default();
        let root = Path::new(r"C:\Work\billing");
        let request = AskRequest {
            request_id: "r1".into(),
            tool_use_id: None,
            kind: AskKind::Permission { tool: "Edit".into(), target: None },
            input: json!({ "file_path": r"C:\Work\billing\a.ts" }),
        };
        let resolution = broker.resolve(&scope(Some(root)), &request, &mut |_| panic!("the user is not asked"));
        assert_eq!(resolution.decided_by, Decider::Policy);
        assert!(resolution.verdict.allowed());
    }

    #[test]
    fn commands_wait_for_the_user_and_can_be_allowed_for_the_chat() {
        let broker = Arc::new(AskBroker::default());
        let answering = answer_when_open(&broker, AskAnswer::AllowForChat);
        let mut opened = Vec::new();
        let first = broker.resolve(&scope(None), &bash("pnpm test --filter a"), &mut |p| opened.push(p.id.clone()));
        assert!(answering.join().unwrap());
        assert_eq!((first.decided_by, first.for_chat, first.ask_id.as_deref()), (Decider::User, true, Some("ask-1")));
        assert_eq!(opened, ["ask-1"]);

        let second = broker.resolve(&scope(None), &bash("pnpm test --filter b"), &mut |_| panic!("already allowed"));
        assert_eq!(second.decided_by, Decider::Grant);
        assert!(second.verdict.allowed());
    }

    #[test]
    fn a_denied_command_tells_the_agent_why() {
        let broker = Arc::new(AskBroker::default());
        let answering = answer_when_open(&broker, AskAnswer::Deny);
        let resolution = broker.resolve(&scope(None), &bash("rm -rf dist"), &mut |_| {});
        answering.join().unwrap();
        assert_eq!(resolution.verdict, Verdict::Deny { message: DENIED_BY_USER.into() });
    }

    #[test]
    fn cancelling_denies_open_requests() {
        let broker = Arc::new(AskBroker::default());
        let cancelling = {
            let broker = Arc::clone(&broker);
            thread::spawn(move || {
                while broker.pending(OWNER).is_empty() {
                    thread::sleep(Duration::from_millis(5));
                }
                broker.cancel(OWNER)
            })
        };
        let resolution = broker.resolve(&scope(None), &bash("pnpm build"), &mut |_| {});
        assert_eq!(cancelling.join().unwrap(), 1);
        assert_eq!(resolution.decided_by, Decider::Cancelled);
        assert!(!resolution.verdict.allowed());
    }

    #[test]
    fn questions_return_the_answers_in_the_tool_input() {
        let broker = Arc::new(AskBroker::default());
        let question = AskRequest {
            request_id: "r2".into(),
            tool_use_id: None,
            kind: AskKind::Question {
                questions: vec![Question { question: "Route?".into(), header: "Route".into(), options: vec![], multi_select: false }],
            },
            input: json!({ "questions": [{ "question": "Route?" }] }),
        };
        let answers = Answers::from([("Route?".to_owned(), vec!["/health".to_owned()])]);
        let answering = answer_when_open(&broker, AskAnswer::Answers { answers: answers.clone() });
        let resolution = broker.resolve(&scope(None), &question, &mut |_| {});
        answering.join().unwrap();
        assert_eq!(resolution.answers, Some(answers));
        let Verdict::Allow { updated_input } = resolution.verdict else { panic!("allowed") };
        assert_eq!(updated_input["answers"]["Route?"], "/health");
    }

    #[test]
    fn decisions_are_audited() {
        let dir = std::env::temp_dir().join(format!("procheck-asks-audit-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        let broker = AskBroker::default();
        let root = Path::new(r"C:\Work\billing");
        let scope = AskScope { owner: OWNER, policy: Some(self::project(root)), audit_file: Some(dir.join("c1.asks.jsonl")) };
        let request = AskRequest {
            request_id: "r1".into(),
            tool_use_id: None,
            kind: AskKind::Permission { tool: "Write".into(), target: None },
            input: json!({ "file_path": "notes.md" }),
        };
        broker.resolve(&scope, &request, &mut |_| {});
        let line = std::fs::read_to_string(dir.join("c1.asks.jsonl")).unwrap();
        let record: serde_json::Value = serde_json::from_str(line.trim()).unwrap();
        assert_eq!((record["allowed"].as_bool(), record["decidedBy"].as_str()), (Some(true), Some("policy")));
        std::fs::remove_dir_all(dir).unwrap();
    }
}
