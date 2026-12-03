//! Permission requests and questions from agents. A request is settled by the project policy, by a
//! permission the user already gave for the chat, or by the user; an unanswered request is denied.
pub mod audit;
pub mod broker;
pub mod policy;

use std::collections::BTreeMap;

use serde::{Deserialize, Serialize};
use serde_json::Value;

pub use broker::{AskBroker, AskScope};

pub type Answers = BTreeMap<String, Vec<String>>;

#[derive(Debug, Clone, PartialEq)]
pub struct AskRequest {
    pub request_id: String,
    pub tool_use_id: Option<String>,
    pub kind: AskKind,
    pub input: Value,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(tag = "type", rename_all = "camelCase", rename_all_fields = "camelCase")]
pub enum AskKind {
    Permission { tool: String, target: Option<String> },
    Question { questions: Vec<Question> },
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Question {
    pub question: String,
    #[serde(default)]
    pub header: String,
    #[serde(default)]
    pub options: Vec<QuestionOption>,
    #[serde(default)]
    pub multi_select: bool,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct QuestionOption {
    pub label: String,
    #[serde(default)]
    pub description: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(tag = "type", rename_all = "camelCase", rename_all_fields = "camelCase")]
pub enum AskAnswer {
    Allow,
    AllowForChat,
    Deny,
    Answers { answers: Answers },
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum Decider {
    Policy,
    Grant,
    User,
    Cancelled,
}

#[derive(Debug, Clone, PartialEq)]
pub enum Verdict {
    Allow { updated_input: Value },
    Deny { message: String },
}

impl Verdict {
    pub fn allowed(&self) -> bool {
        matches!(self, Self::Allow { .. })
    }
}

#[derive(Debug, Clone, PartialEq)]
pub struct Resolution {
    pub ask_id: Option<String>,
    pub verdict: Verdict,
    pub decided_by: Decider,
    pub for_chat: bool,
    pub reason: Option<String>,
    pub answers: Option<Answers>,
}

#[derive(Debug, Clone, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PendingAsk {
    pub id: String,
    pub kind: AskKind,
}

pub fn question_input(input: &Value, answers: &Answers) -> Value {
    let mut updated = input.clone();
    let joined: serde_json::Map<String, Value> = answers.iter().map(|(q, labels)| (q.clone(), Value::String(labels.join(", ")))).collect();
    if let Some(object) = updated.as_object_mut() {
        object.insert("answers".into(), Value::Object(joined));
    }
    updated
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn answers_are_added_to_the_question_input() {
        let input = serde_json::json!({ "questions": [{ "question": "Which database?" }] });
        let answers = Answers::from([("Which database?".to_owned(), vec!["Postgres".to_owned(), "SQLite".to_owned()])]);
        let updated = question_input(&input, &answers);
        assert_eq!(updated["answers"]["Which database?"], "Postgres, SQLite");
        assert_eq!(updated["questions"], input["questions"]);
    }
}
