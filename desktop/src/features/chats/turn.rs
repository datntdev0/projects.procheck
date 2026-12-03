//! The items of an answer as they arrive: text, tool calls with their permission state, and
//! questions. Every change is reported with the index of the item it touches, so the UI keeps the
//! same list without re-sending it.
use serde_json::Value;

use super::{AskState, AskStatus, ChatItem, ToolStatus};
use crate::agents::asks::{AskKind, AskRequest, Decider, PendingAsk, Resolution};
use crate::agents::events::{Signal, ToolCall};

const ASK_TOOL: &str = "AskUserQuestion";
const MAX_PREVIEW: usize = 4000;
const TEXT_SEPARATOR: &str = "\n\n";

#[derive(Debug, Clone, PartialEq)]
pub enum ItemChange {
    Delta { index: usize, text: String },
    Item { index: usize, item: ChatItem },
}

#[derive(Debug, Default)]
pub struct TurnItems {
    items: Vec<ChatItem>,
}

impl TurnItems {
    pub fn apply(&mut self, signal: &Signal) -> Option<ItemChange> {
        match signal {
            Signal::Delta(text) => self.delta(text),
            Signal::Tool(call) => self.tool(call),
            Signal::ToolResult { id, output, is_error } => self.tool_result(id, output, *is_error),
            Signal::Session { .. } => None,
        }
    }

    pub fn ask_opened(&mut self, request: &AskRequest, pending: &PendingAsk) -> ItemChange {
        let ask = AskState { id: pending.id.clone(), status: AskStatus::Pending };
        match &request.kind {
            AskKind::Permission { tool, target } => {
                let index = self.tool_index(request).unwrap_or_else(|| self.push_tool(tool, target.clone(), None, None));
                if let Some(ChatItem::Tool { ask: slot, .. }) = self.items.get_mut(index) {
                    *slot = Some(ask);
                }
                self.changed(index)
            }
            AskKind::Question { questions } => self.push(ChatItem::Question {
                ask_id: pending.id.clone(),
                questions: questions.clone(),
                status: AskStatus::Pending,
                answers: None,
            }),
        }
    }

    pub fn ask_resolved(&mut self, request: &AskRequest, resolution: &Resolution) -> Option<ItemChange> {
        let status = ask_status(request, resolution);
        let index = match &request.kind {
            AskKind::Permission { .. } => self.resolve_permission(request, resolution, status)?,
            AskKind::Question { .. } => self.resolve_question(resolution, status)?,
        };
        Some(self.changed(index))
    }

    pub fn text(&self) -> String {
        let parts: Vec<&str> = self
            .items
            .iter()
            .filter_map(|item| match item {
                ChatItem::Text { text } => Some(text.trim()),
                _ => None,
            })
            .filter(|t| !t.is_empty())
            .collect();
        parts.join(TEXT_SEPARATOR)
    }

    pub fn finish(mut self, stopped: bool) -> Vec<ChatItem> {
        for item in &mut self.items {
            close(item, stopped);
        }
        self.items.retain(|item| !matches!(item, ChatItem::Text { text } if text.trim().is_empty()));
        self.items
    }

    fn delta(&mut self, text: &str) -> Option<ItemChange> {
        let index = self.items.len().checked_sub(1);
        if let Some(ChatItem::Text { text: current }) = self.items.last_mut() {
            current.push_str(text);
            return index.map(|index| ItemChange::Delta { index, text: text.to_owned() });
        }
        if text.trim().is_empty() {
            return None;
        }
        Some(self.push(ChatItem::Text { text: text.trim_start().to_owned() }))
    }

    fn tool(&mut self, call: &ToolCall) -> Option<ItemChange> {
        if call.name == ASK_TOOL {
            return None;
        }
        let index = self.push_tool(&call.name, call.path.clone(), call.id.clone(), preview(&call.name, &call.input));
        Some(self.changed(index))
    }

    fn tool_result(&mut self, id: &str, result: &str, is_error: bool) -> Option<ItemChange> {
        let index = self.items.iter().position(|item| matches!(item, ChatItem::Tool { id: Some(own), .. } if own == id))?;
        if let Some(ChatItem::Tool { status, output, .. }) = self.items.get_mut(index) {
            if *status != ToolStatus::Denied {
                *status = if is_error { ToolStatus::Failed } else { ToolStatus::Done };
            }
            if output.is_none() && !result.trim().is_empty() {
                *output = Some(result.trim_end().to_owned());
            }
        }
        Some(self.changed(index))
    }

    fn resolve_permission(&mut self, request: &AskRequest, resolution: &Resolution, status: AskStatus) -> Option<usize> {
        let index = self.tool_index(request)?;
        let ChatItem::Tool { status: tool_status, note, ask, .. } = self.items.get_mut(index)? else {
            return None;
        };
        if !resolution.verdict.allowed() {
            *tool_status = ToolStatus::Denied;
        }
        if matches!(resolution.decided_by, Decider::Policy | Decider::Grant) {
            *note = resolution.reason.clone();
        }
        if let Some(id) = &resolution.ask_id {
            *ask = Some(AskState { id: id.clone(), status });
        }
        Some(index)
    }

    fn resolve_question(&mut self, resolution: &Resolution, status: AskStatus) -> Option<usize> {
        let id = resolution.ask_id.as_deref()?;
        let index = self.items.iter().position(|item| matches!(item, ChatItem::Question { ask_id, .. } if ask_id == id))?;
        if let Some(ChatItem::Question { status: slot, answers, .. }) = self.items.get_mut(index) {
            *slot = status;
            *answers = resolution.answers.clone();
        }
        Some(index)
    }

    fn tool_index(&self, request: &AskRequest) -> Option<usize> {
        let AskKind::Permission { tool, .. } = &request.kind else {
            return None;
        };
        let by_id = request.tool_use_id.as_deref().and_then(|wanted| {
            self.items.iter().position(|item| matches!(item, ChatItem::Tool { id: Some(id), .. } if id == wanted))
        });
        by_id.or_else(|| {
            self.items.iter().rposition(|item| {
                matches!(item, ChatItem::Tool { name, status: ToolStatus::Running, ask: None, .. } if name == tool)
            })
        })
    }

    fn push_tool(&mut self, name: &str, target: Option<String>, id: Option<String>, output: Option<String>) -> usize {
        self.items.push(ChatItem::Tool {
            id,
            name: name.to_owned(),
            target,
            status: ToolStatus::Running,
            output,
            note: None,
            ask: None,
        });
        self.items.len() - 1
    }

    fn push(&mut self, item: ChatItem) -> ItemChange {
        self.items.push(item);
        self.changed(self.items.len() - 1)
    }

    fn changed(&self, index: usize) -> ItemChange {
        ItemChange::Item { index, item: self.items[index].clone() }
    }
}

fn close(item: &mut ChatItem, stopped: bool) {
    match item {
        ChatItem::Text { text } => *text = text.trim().to_owned(),
        ChatItem::Tool { status, ask, .. } => {
            if *status == ToolStatus::Running {
                *status = if stopped { ToolStatus::Failed } else { ToolStatus::Done };
            }
            if let Some(ask) = ask.as_mut().filter(|a| a.status == AskStatus::Pending) {
                ask.status = AskStatus::Cancelled;
            }
        }
        ChatItem::Question { status, .. } => {
            if *status == AskStatus::Pending {
                *status = AskStatus::Cancelled;
            }
        }
    }
}

fn ask_status(request: &AskRequest, resolution: &Resolution) -> AskStatus {
    let question = matches!(request.kind, AskKind::Question { .. });
    match (resolution.decided_by, resolution.verdict.allowed()) {
        (Decider::Cancelled, _) => AskStatus::Cancelled,
        (_, true) if question => AskStatus::Answered,
        (_, true) if resolution.for_chat => AskStatus::AllowedForChat,
        (_, true) => AskStatus::Allowed,
        (_, false) => AskStatus::Denied,
    }
}

fn preview(tool: &str, input: &Value) -> Option<String> {
    let text = |key: &str| input.get(key).and_then(Value::as_str);
    let lines = match tool {
        "Edit" => diff(text("old_string")?, text("new_string")?),
        "MultiEdit" => input
            .get("edits")?
            .as_array()?
            .iter()
            .filter_map(|e| Some(diff(e.get("old_string")?.as_str()?, e.get("new_string")?.as_str()?)))
            .collect::<Vec<_>>()
            .join("\n"),
        "Write" => prefixed('+', text("content")?),
        _ => return None,
    };
    Some(shortened(lines))
}

fn diff(old: &str, new: &str) -> String {
    [prefixed('-', old), prefixed('+', new)].into_iter().filter(|p| !p.is_empty()).collect::<Vec<_>>().join("\n")
}

fn prefixed(sign: char, text: &str) -> String {
    text.lines().map(|line| format!("{sign}{line}")).collect::<Vec<_>>().join("\n")
}

fn shortened(text: String) -> String {
    if text.chars().count() <= MAX_PREVIEW {
        return text;
    }
    let mut cut: String = text.chars().take(MAX_PREVIEW).collect();
    cut.push_str("\n…");
    cut
}

#[cfg(test)]
mod tests {
    use serde_json::json;

    use super::*;
    use crate::agents::asks::{Answers, Question, Verdict};

    fn call(id: &str, name: &str, input: Value) -> Signal {
        Signal::Tool(ToolCall {
            id: Some(id.into()),
            name: name.into(),
            path: input.get("command").or(input.get("file_path")).and_then(Value::as_str).map(str::to_owned),
            input,
        })
    }

    fn permission(tool_use_id: &str, tool: &str) -> AskRequest {
        AskRequest {
            request_id: "r1".into(),
            tool_use_id: Some(tool_use_id.into()),
            kind: AskKind::Permission { tool: tool.into(), target: None },
            input: json!({}),
        }
    }

    fn resolution(ask_id: Option<&str>, allow: bool, decided_by: Decider, for_chat: bool) -> Resolution {
        Resolution {
            ask_id: ask_id.map(str::to_owned),
            verdict: if allow { Verdict::Allow { updated_input: json!({}) } } else { Verdict::Deny { message: "no".into() } },
            decided_by,
            for_chat,
            reason: Some("Edits inside the project are allowed".into()),
            answers: None,
        }
    }

    #[test]
    fn text_streams_into_one_item_until_a_tool_runs() {
        let mut turn = TurnItems::default();
        assert_eq!(
            turn.apply(&Signal::Delta("Hello".into())),
            Some(ItemChange::Item { index: 0, item: ChatItem::Text { text: "Hello".into() } })
        );
        assert_eq!(turn.apply(&Signal::Delta(" there".into())), Some(ItemChange::Delta { index: 0, text: " there".into() }));
        turn.apply(&call("t1", "Read", json!({ "file_path": "a.md" })));
        assert_eq!(turn.apply(&Signal::Delta("\n\n".into())), None);
        assert!(matches!(turn.apply(&Signal::Delta("\n\nDone.".into())), Some(ItemChange::Item { index: 2, .. })));
        assert_eq!(turn.text(), "Hello there\n\nDone.");
    }

    #[test]
    fn tool_results_finish_the_call() {
        let mut turn = TurnItems::default();
        turn.apply(&call("t1", "Bash", json!({ "command": "pnpm test" })));
        turn.apply(&Signal::ToolResult { id: "t1".into(), output: "2 passed\n".into(), is_error: false });
        let items = turn.finish(false);
        assert_eq!(
            items[0],
            ChatItem::Tool {
                id: Some("t1".into()),
                name: "Bash".into(),
                target: Some("pnpm test".into()),
                status: ToolStatus::Done,
                output: Some("2 passed".into()),
                note: None,
                ask: None,
            }
        );
    }

    #[test]
    fn edits_show_their_diff() {
        let mut turn = TurnItems::default();
        turn.apply(&call("t1", "Edit", json!({ "file_path": "a.ts", "old_string": "a\nb", "new_string": "a\nc" })));
        turn.apply(&Signal::ToolResult { id: "t1".into(), output: "The file was updated".into(), is_error: false });
        let ChatItem::Tool { output, .. } = &turn.finish(false)[0] else { panic!("a tool") };
        assert_eq!(output.as_deref(), Some("-a\n-b\n+a\n+c"));
    }

    #[test]
    fn a_permission_the_user_answers_is_kept_on_the_tool() {
        let mut turn = TurnItems::default();
        turn.apply(&call("t1", "Bash", json!({ "command": "pnpm test" })));
        let request = permission("t1", "Bash");
        let opened = turn.ask_opened(&request, &PendingAsk { id: "ask-1".into(), kind: request.kind.clone() });
        let ItemChange::Item { item: ChatItem::Tool { ask, .. }, .. } = opened else { panic!("the tool") };
        assert_eq!(ask, Some(AskState { id: "ask-1".into(), status: AskStatus::Pending }));

        turn.ask_resolved(&request, &resolution(Some("ask-1"), true, Decider::User, true));
        let ChatItem::Tool { ask, status, .. } = &turn.finish(false)[0] else { panic!("a tool") };
        assert_eq!(ask.as_ref().map(|a| a.status), Some(AskStatus::AllowedForChat));
        assert_eq!(*status, ToolStatus::Done);
    }

    #[test]
    fn policy_decisions_leave_a_note_and_denials_mark_the_tool() {
        let mut turn = TurnItems::default();
        turn.apply(&call("t1", "Edit", json!({ "file_path": "a.ts" })));
        turn.ask_resolved(&permission("t1", "Edit"), &resolution(None, true, Decider::Policy, false));
        turn.apply(&call("t2", "Bash", json!({ "command": "rm -rf /" })));
        turn.ask_resolved(&permission("t2", "Bash"), &resolution(Some("ask-2"), false, Decider::User, false));
        let items = turn.finish(false);
        let ChatItem::Tool { note, ask, .. } = &items[0] else { panic!("a tool") };
        assert_eq!((note.as_deref(), ask), (Some("Edits inside the project are allowed"), &None));
        let ChatItem::Tool { status, .. } = &items[1] else { panic!("a tool") };
        assert_eq!(*status, ToolStatus::Denied);
    }

    #[test]
    fn questions_become_items_and_keep_the_answers() {
        let mut turn = TurnItems::default();
        turn.apply(&call("t1", ASK_TOOL, json!({})));
        let questions = vec![Question { question: "Route?".into(), header: "Route".into(), options: vec![], multi_select: false }];
        let request = AskRequest { request_id: "r1".into(), tool_use_id: None, kind: AskKind::Question { questions }, input: json!({}) };
        assert!(matches!(turn.ask_opened(&request, &PendingAsk { id: "ask-1".into(), kind: request.kind.clone() }), ItemChange::Item { index: 0, .. }));
        let mut answered = resolution(Some("ask-1"), true, Decider::User, false);
        answered.answers = Some(Answers::from([("Route?".to_owned(), vec!["/health".to_owned()])]));
        turn.ask_resolved(&request, &answered);
        let ChatItem::Question { status, answers, .. } = &turn.finish(false)[0] else { panic!("a question") };
        assert_eq!(*status, AskStatus::Answered);
        assert_eq!(answers.as_ref().map(|a| a["Route?"].clone()), Some(vec!["/health".to_owned()]));
    }

    #[test]
    fn stopping_closes_running_tools_and_open_asks() {
        let mut turn = TurnItems::default();
        turn.apply(&call("t1", "Bash", json!({ "command": "sleep 60" })));
        let request = permission("t1", "Bash");
        turn.ask_opened(&request, &PendingAsk { id: "ask-1".into(), kind: request.kind.clone() });
        let ChatItem::Tool { status, ask, .. } = &turn.finish(true)[0] else { panic!("a tool") };
        assert_eq!((*status, ask.as_ref().map(|a| a.status)), (ToolStatus::Failed, Some(AskStatus::Cancelled)));
    }
}
