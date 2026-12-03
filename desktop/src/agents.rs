//! Agent CLIs (Claude Code, Codex CLI): how they are installed and started, the one-shot runs and
//! the long-lived sessions Procheck hosts, and the permission requests and questions they raise.
pub mod asks;
pub mod claude;
pub mod cli;
pub mod codex;
pub mod events;
pub mod host;
pub mod oneshot;
pub mod registry;
pub mod usage;

pub use cli::*;
