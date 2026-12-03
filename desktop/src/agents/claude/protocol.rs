//! Messages of a hosted Claude Code session (`--input-format stream-json --permission-prompt-tool
//! stdio`): prompts, the `initialize` and `interrupt` control requests, and the answers to the
//! CLI's `can_use_tool` requests. Everything else on stdout is the usual stream-json output.
use serde_json::{Value, json};

use crate::agents::asks::{AskKind, AskRequest, Question, Verdict};

const ASK_TOOL: &str = "AskUserQuestion";
const TARGET_KEYS: [&str; 4] = ["command", "file_path", "path", "pattern"];

#[derive(Debug, PartialEq)]
pub enum Incoming<'a> {
    ControlRequest { request_id: &'a str, request: &'a Value },
    ControlResponse { request_id: &'a str },
    Output,
}

pub fn classify(line: &Value) -> Incoming<'_> {
    match line.get("type").and_then(Value::as_str) {
        Some("control_request") => match (text(line, "request_id"), line.get("request")) {
            (Some(request_id), Some(request)) => Incoming::ControlRequest { request_id, request },
            _ => Incoming::Output,
        },
        Some("control_response") => match line.pointer("/response/request_id").and_then(Value::as_str) {
            Some(request_id) => Incoming::ControlResponse { request_id },
            None => Incoming::Output,
        },
        _ => Incoming::Output,
    }
}

pub fn initialize(request_id: &str) -> Value {
    control_request(request_id, json!({ "subtype": "initialize" }))
}

pub fn interrupt(request_id: &str) -> Value {
    control_request(request_id, json!({ "subtype": "interrupt" }))
}

pub fn user_message(text: &str) -> Value {
    json!({
        "type": "user",
        "message": { "role": "user", "content": text },
        "parent_tool_use_id": null,
        "session_id": "",
    })
}

pub fn ask_request(request_id: &str, request: &Value) -> Option<AskRequest> {
    if text(request, "subtype") != Some("can_use_tool") {
        return None;
    }
    let tool = text(request, "tool_name")?;
    let input = request.get("input").cloned().unwrap_or_else(|| json!({}));
    let kind = if tool == ASK_TOOL {
        AskKind::Question { questions: questions(&input) }
    } else {
        AskKind::Permission {
            tool: tool.to_owned(),
            target: TARGET_KEYS.iter().find_map(|key| text(&input, key)).map(str::to_owned),
        }
    };
    Some(AskRequest {
        request_id: request_id.to_owned(),
        tool_use_id: text(request, "tool_use_id").map(str::to_owned),
        kind,
        input,
    })
}

pub fn verdict_response(request_id: &str, verdict: &Verdict) -> Value {
    let response = match verdict {
        Verdict::Allow { updated_input } => json!({ "behavior": "allow", "updatedInput": updated_input }),
        Verdict::Deny { message } => json!({ "behavior": "deny", "message": message }),
    };
    json!({
        "type": "control_response",
        "response": { "subtype": "success", "request_id": request_id, "response": response },
    })
}

pub fn unsupported_response(request_id: &str, subtype: &str) -> Value {
    json!({
        "type": "control_response",
        "response": { "subtype": "error", "request_id": request_id, "error": format!("Procheck does not support {subtype}") },
    })
}

fn control_request(request_id: &str, request: Value) -> Value {
    json!({ "type": "control_request", "request_id": request_id, "request": request })
}

fn questions(input: &Value) -> Vec<Question> {
    input
        .get("questions")
        .and_then(|q| serde_json::from_value::<Vec<Question>>(q.clone()).ok())
        .unwrap_or_default()
}

fn text<'a>(value: &'a Value, key: &str) -> Option<&'a str> {
    value.get(key).and_then(Value::as_str)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn control_lines_are_told_apart_from_output() {
        let request = json!({ "type": "control_request", "request_id": "r1", "request": { "subtype": "can_use_tool" } });
        assert!(matches!(classify(&request), Incoming::ControlRequest { request_id: "r1", .. }));
        let response = json!({ "type": "control_response", "response": { "subtype": "success", "request_id": "init" } });
        assert_eq!(classify(&response), Incoming::ControlResponse { request_id: "init" });
        assert_eq!(classify(&json!({ "type": "assistant" })), Incoming::Output);
    }

    #[test]
    fn tool_permission_requests_name_their_target() {
        let request = json!({ "subtype": "can_use_tool", "tool_name": "Bash", "tool_use_id": "tu-1", "input": { "command": "pnpm test" } });
        let ask = ask_request("r1", &request).unwrap();
        assert_eq!(ask.kind, AskKind::Permission { tool: "Bash".into(), target: Some("pnpm test".into()) });
        assert_eq!(ask.tool_use_id.as_deref(), Some("tu-1"));
        assert!(ask_request("r2", &json!({ "subtype": "hook_callback" })).is_none());
    }

    #[test]
    fn ask_user_question_becomes_a_question() {
        let request = json!({
            "subtype": "can_use_tool",
            "tool_name": "AskUserQuestion",
            "input": { "questions": [{
                "question": "Postgres or MySQL?", "header": "Database", "multiSelect": false,
                "options": [{ "label": "Postgres", "description": "Relational" }, { "label": "MySQL", "description": "Relational too" }]
            }] }
        });
        let AskKind::Question { questions } = ask_request("r1", &request).unwrap().kind else { panic!("a question") };
        assert_eq!(questions[0].header, "Database");
        assert_eq!(questions[0].options[1].label, "MySQL");
    }

    #[test]
    fn verdicts_answer_the_request() {
        let allow = verdict_response("r1", &Verdict::Allow { updated_input: json!({ "command": "ls" }) });
        assert_eq!(allow["response"]["request_id"], "r1");
        assert_eq!(allow["response"]["response"]["behavior"], "allow");
        assert_eq!(allow["response"]["response"]["updatedInput"]["command"], "ls");
        let deny = verdict_response("r2", &Verdict::Deny { message: "no".into() });
        assert_eq!(deny["response"]["response"], json!({ "behavior": "deny", "message": "no" }));
    }

    #[test]
    fn prompts_and_control_requests_have_the_stream_json_shape() {
        assert_eq!(user_message("hi")["message"], json!({ "role": "user", "content": "hi" }));
        assert_eq!(interrupt("int-1")["request"]["subtype"], "interrupt");
        assert_eq!(initialize("init")["request_id"], "init");
    }
}
