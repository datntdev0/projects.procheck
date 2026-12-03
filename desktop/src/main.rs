// Prevents an additional console window on Windows in release builds.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod agents;
mod bootstrap;
mod commands;
mod container;
mod features;
mod infra;
mod shared;

fn main() {
    if let Some(code) = features::orchestrator::mcp::from_args() {
        std::process::exit(code);
    }
    bootstrap::run();
}
