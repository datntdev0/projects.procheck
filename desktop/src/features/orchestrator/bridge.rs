//! How the `procheck` MCP server, a child process of the master agent, reaches the app: one
//! loopback TCP connection per tool call, a JSON line each way. A call names its run and carries
//! the run's token, which only the run's `mcp.json` holds.
use std::io::{self, BufRead, BufReader, Write};
use std::net::{SocketAddr, TcpListener, TcpStream};
use std::sync::Arc;
use std::thread;

use serde::Deserialize;
use serde_json::{Value, json};

use super::Orchestrator;
use super::store::RunStatus;
use super::tools;

#[derive(Deserialize)]
struct Call {
    token: String,
    run: String,
    name: String,
    #[serde(default)]
    arguments: Value,
}

pub fn start(orchestrator: Arc<Orchestrator>) -> io::Result<SocketAddr> {
    let listener = TcpListener::bind(("127.0.0.1", 0))?;
    let addr = listener.local_addr()?;
    thread::spawn(move || accept(&listener, &orchestrator));
    log::info!("orchestrator bridge listening on {addr}");
    Ok(addr)
}

pub fn request(addr: &str, token: &str, run: &str, name: &str, arguments: &Value) -> Result<Value, String> {
    let mut stream = TcpStream::connect(addr).map_err(|e| format!("Procheck is not reachable: {e}"))?;
    let call = json!({ "token": token, "run": run, "name": name, "arguments": arguments });
    writeln!(stream, "{call}").map_err(|e| e.to_string())?;
    let mut line = String::new();
    BufReader::new(stream).read_line(&mut line).map_err(|e| e.to_string())?;
    let reply: Value = serde_json::from_str(line.trim()).map_err(|_| "Procheck closed the call without an answer".to_owned())?;
    match reply.get("error").and_then(Value::as_str) {
        Some(error) => Err(error.to_owned()),
        None => Ok(reply.get("ok").cloned().unwrap_or(Value::Null)),
    }
}

fn accept(listener: &TcpListener, orchestrator: &Arc<Orchestrator>) {
    for stream in listener.incoming().filter_map(Result::ok) {
        let orchestrator = Arc::clone(orchestrator);
        thread::spawn(move || serve(&stream, &orchestrator));
    }
}

fn serve(stream: &TcpStream, orchestrator: &Orchestrator) {
    let mut line = String::new();
    if BufReader::new(stream).read_line(&mut line).is_err() {
        return;
    }
    let reply = match dispatch(&line, orchestrator) {
        Ok(value) => json!({ "ok": value }),
        Err(error) => json!({ "error": error }),
    };
    let mut writer = stream;
    if let Err(e) = writeln!(writer, "{reply}") {
        log::debug!("orchestrator bridge reply not delivered: {e}");
    }
}

fn dispatch(line: &str, orchestrator: &Orchestrator) -> Result<Value, String> {
    let call: Call = serde_json::from_str(line.trim()).map_err(|e| format!("invalid call: {e}"))?;
    let run = orchestrator.get(&call.run).filter(|r| r.token == call.token).ok_or_else(|| "unknown run".to_owned())?;
    if !matches!(run.status(), RunStatus::Running | RunStatus::Paused) {
        return Err("the run has ended".into());
    }
    tools::call(&run, &call.name, &call.arguments)
}
