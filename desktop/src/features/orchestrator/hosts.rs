//! The agents of a run are hosted Claude Code sessions in the worktree. They ask before editing or
//! running commands, so every request reaches the `owns` policy or the user.
use std::path::PathBuf;
use std::sync::Arc;

use crate::agents::claude::args::McpServer;
use crate::agents::claude::host::ClaudeHost;
use crate::agents::cli::{AgentError, AgentId};
use crate::agents::host::{AgentHost, HostConfig, HostKey};
use crate::agents::usage::ToolAccess;

use super::mcp;
use super::run::{HostFactory, HostSpec};

pub struct ClaudeFactory {
    pub bin: Option<PathBuf>,
    pub home: PathBuf,
}

impl HostFactory for ClaudeFactory {
    fn start(&self, spec: &HostSpec) -> Result<Arc<dyn AgentHost>, AgentError> {
        let key = HostKey { agent: AgentId::Claude, model: spec.model.clone(), cwd: spec.cwd.clone(), access: ToolAccess::ProjectFiles };
        let config = HostConfig {
            key: &key,
            bin: self.bin.as_deref(),
            home: &self.home,
            session: spec.session.as_deref(),
            mcp: spec.mcp_config.as_deref().map(|config| McpServer { name: mcp::SERVER_NAME, config }),
        };
        Ok(Arc::new(ClaudeHost::start(&config)?))
    }
}
