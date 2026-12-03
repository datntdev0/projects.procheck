//! The `procheck` MCP server: Procheck's own binary started by the master agent as
//! `procheck --mcp orchestrator --run <id>`. It speaks MCP (JSON-RPC lines) on stdio, lists the
//! master's tools and forwards each call to the app through the bridge.
use std::io::{self, BufRead, Write};
use std::path::Path;

use serde_json::{Value, json};

use super::{bridge, tools};

pub const SERVER_NAME: &str = "procheck";
pub const BRIDGE_ENV: &str = "PROCHECK_BRIDGE";
pub const TOKEN_ENV: &str = "PROCHECK_TOKEN";
const MCP_FLAG: &str = "--mcp";
const RUN_FLAG: &str = "--run";
const ORCHESTRATOR: &str = "orchestrator";
const PROTOCOL_VERSION: &str = "2025-06-18";
const METHOD_NOT_FOUND: i64 = -32601;

pub struct Session {
    pub addr: String,
    pub token: String,
    pub run: String,
}

impl Session {
    fn call(&self, name: &str, arguments: &Value) -> Result<Value, String> {
        bridge::request(&self.addr, &self.token, &self.run, name, arguments)
    }
}

pub fn from_args() -> Option<i32> {
    let args: Vec<String> = std::env::args().collect();
    let at = args.iter().position(|a| a == MCP_FLAG)?;
    let run = args.iter().position(|a| a == RUN_FLAG).and_then(|i| args.get(i + 1)).cloned();
    let (Some(ORCHESTRATOR), Some(run), Ok(addr), Ok(token)) =
        (args.get(at + 1).map(String::as_str), run, std::env::var(BRIDGE_ENV), std::env::var(TOKEN_ENV))
    else {
        eprintln!("usage: procheck --mcp orchestrator --run <id>, with {BRIDGE_ENV} and {TOKEN_ENV} set");
        return Some(2);
    };
    serve(&Session { addr, token, run });
    Some(0)
}

pub fn config(exe: &Path, run: &str, addr: &str, token: &str) -> Value {
    json!({
        "mcpServers": {
            SERVER_NAME: {
                "type": "stdio",
                "command": exe.display().to_string(),
                "args": [MCP_FLAG, ORCHESTRATOR, RUN_FLAG, run],
                "env": { BRIDGE_ENV: addr, TOKEN_ENV: token }
            }
        }
    })
}

fn serve(session: &Session) {
    let mut stdout = io::stdout();
    for line in io::stdin().lock().lines().map_while(Result::ok) {
        let Ok(message) = serde_json::from_str::<Value>(line.trim()) else {
            continue;
        };
        let Some(response) = handle(&message, session) else {
            continue;
        };
        if writeln!(stdout, "{response}").and_then(|()| stdout.flush()).is_err() {
            break;
        }
    }
}

pub fn handle(message: &Value, session: &Session) -> Option<Value> {
    let id = message.get("id")?.clone();
    let params = message.get("params").cloned().unwrap_or(Value::Null);
    let result = match message.get("method").and_then(Value::as_str).unwrap_or_default() {
        "initialize" => initialize(&params),
        "ping" => json!({}),
        "tools/list" => json!({ "tools": tools::definitions() }),
        "tools/call" => call(&params, session),
        other => {
            let error = json!({ "code": METHOD_NOT_FOUND, "message": format!("unknown method {other}") });
            return Some(json!({ "jsonrpc": "2.0", "id": id, "error": error }));
        }
    };
    Some(json!({ "jsonrpc": "2.0", "id": id, "result": result }))
}

fn initialize(params: &Value) -> Value {
    let version = params.get("protocolVersion").and_then(Value::as_str).unwrap_or(PROTOCOL_VERSION);
    json!({
        "protocolVersion": version,
        "capabilities": { "tools": {} },
        "serverInfo": { "name": SERVER_NAME, "version": env!("CARGO_PKG_VERSION") }
    })
}

fn call(params: &Value, session: &Session) -> Value {
    let name = params.get("name").and_then(Value::as_str).unwrap_or_default();
    let arguments = params.get("arguments").cloned().unwrap_or_else(|| json!({}));
    match session.call(name, &arguments) {
        Ok(value) => json!({ "content": [{ "type": "text", "text": value.to_string() }] }),
        Err(error) => json!({ "content": [{ "type": "text", "text": error }], "isError": true }),
    }
}
