//! Every settled request, one JSON line per request, next to the chat that made it.
use std::fs::{self, OpenOptions};
use std::io::Write;
use std::path::Path;

use serde::Serialize;

use super::{AskKind, Decider};

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AuditRecord<'a> {
    pub at: String,
    pub ask_id: Option<&'a str>,
    pub kind: &'a AskKind,
    pub allowed: bool,
    pub decided_by: Decider,
    pub for_chat: bool,
    pub reason: Option<&'a str>,
}

pub fn append(file: &Path, record: &AuditRecord<'_>) {
    if let Err(e) = write(file, record) {
        log::warn!("could not record the decision in {}: {e}", file.display());
    }
}

fn write(file: &Path, record: &AuditRecord<'_>) -> std::io::Result<()> {
    if let Some(dir) = file.parent() {
        fs::create_dir_all(dir)?;
    }
    let mut line = serde_json::to_string(record)?;
    line.push('\n');
    OpenOptions::new().create(true).append(true).open(file)?.write_all(line.as_bytes())
}
