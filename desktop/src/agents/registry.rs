//! The hosted sessions that are running, one per owner (a chat). A session is reused while its
//! CLI, model, folder and tool access stay the same; idle sessions are stopped and resumed later
//! from the CLI's saved session.
use std::collections::HashMap;
use std::sync::{Arc, Mutex, MutexGuard};
use std::time::{Duration, Instant};

use super::cli::AgentError;
use super::host::{AgentHost, HostKey};

struct Entry {
    host: Arc<dyn AgentHost>,
    key: HostKey,
    used: Instant,
}

#[derive(Default)]
pub struct HostRegistry {
    hosts: Mutex<HashMap<String, Entry>>,
}

impl HostRegistry {
    pub fn acquire(
        &self,
        owner: &str,
        key: &HostKey,
        start: impl FnOnce() -> Result<Arc<dyn AgentHost>, AgentError>,
    ) -> Result<Arc<dyn AgentHost>, AgentError> {
        if let Some(host) = self.reusable(owner, key) {
            return Ok(host);
        }
        let host = start()?;
        let previous = self.lock().insert(
            owner.to_owned(),
            Entry {
                host: Arc::clone(&host),
                key: key.clone(),
                used: Instant::now(),
            },
        );
        if let Some(previous) = previous {
            previous.host.stop();
        }
        Ok(host)
    }

    pub fn touch(&self, owner: &str) {
        if let Some(entry) = self.lock().get_mut(owner) {
            entry.used = Instant::now();
        }
    }

    pub fn release(&self, owner: &str) {
        if let Some(entry) = self.lock().remove(owner) {
            entry.host.stop();
            log::info!("stopped the agent session of {owner}");
        }
    }

    pub fn reap_idle(&self, max_idle: Duration, busy: &[String]) -> usize {
        let idle: Vec<Entry> = {
            let mut hosts = self.lock();
            let owners: Vec<String> = hosts
                .iter()
                .filter(|(owner, e)| !busy.contains(owner) && (e.used.elapsed() >= max_idle || !e.host.is_alive()))
                .map(|(owner, _)| owner.clone())
                .collect();
            owners.iter().filter_map(|owner| hosts.remove(owner)).collect()
        };
        idle.iter().for_each(|e| e.host.stop());
        idle.len()
    }

    pub fn stop_all(&self) {
        let all: Vec<Entry> = self.lock().drain().map(|(_, e)| e).collect();
        all.iter().for_each(|e| e.host.stop());
    }

    pub fn count(&self) -> usize {
        self.lock().len()
    }

    fn reusable(&self, owner: &str, key: &HostKey) -> Option<Arc<dyn AgentHost>> {
        let mut hosts = self.lock();
        let entry = hosts.get_mut(owner)?;
        if entry.key == *key && entry.host.is_alive() {
            entry.used = Instant::now();
            return Some(Arc::clone(&entry.host));
        }
        let stale = hosts.remove(owner)?;
        drop(hosts);
        stale.host.stop();
        None
    }

    fn lock(&self) -> MutexGuard<'_, HashMap<String, Entry>> {
        self.hosts.lock().unwrap_or_else(|e| e.into_inner())
    }
}

#[cfg(test)]
mod tests {
    use std::path::PathBuf;
    use std::sync::atomic::{AtomicBool, Ordering};

    use super::*;
    use crate::agents::asks::{AskRequest, Verdict};
    use crate::agents::cli::AgentId;
    use crate::agents::events::HostEvent;
    use crate::agents::usage::ToolAccess;

    #[derive(Default)]
    struct FakeHost {
        stopped: AtomicBool,
    }

    impl AgentHost for FakeHost {
        fn prompt(&self, _: &str) -> Result<(), AgentError> {
            Ok(())
        }

        fn next_event(&self, _: Duration) -> Option<HostEvent> {
            None
        }

        fn respond(&self, _: &AskRequest, _: &Verdict) -> Result<(), AgentError> {
            Ok(())
        }

        fn interrupt(&self) -> Result<(), AgentError> {
            Ok(())
        }

        fn stop(&self) {
            self.stopped.store(true, Ordering::SeqCst);
        }

        fn is_alive(&self) -> bool {
            !self.stopped.load(Ordering::SeqCst)
        }
    }

    fn key(model: &str) -> HostKey {
        HostKey {
            agent: AgentId::Claude,
            model: Some(model.into()),
            cwd: PathBuf::from(r"C:\p"),
            access: ToolAccess::ProjectFiles,
        }
    }

    fn fake() -> Result<Arc<dyn AgentHost>, AgentError> {
        Ok(Arc::new(FakeHost::default()))
    }

    #[test]
    fn a_session_is_reused_until_its_key_changes() {
        let registry = HostRegistry::default();
        let first = registry.acquire("c1", &key("sonnet"), fake).unwrap();
        let again = registry.acquire("c1", &key("sonnet"), || panic!("reused")).unwrap();
        assert!(Arc::ptr_eq(&first, &again));

        let other = registry.acquire("c1", &key("opus"), fake).unwrap();
        assert!(!Arc::ptr_eq(&first, &other));
        assert!(!first.is_alive());
        assert_eq!(registry.count(), 1);
    }

    #[test]
    fn idle_sessions_are_stopped_unless_busy() {
        let registry = HostRegistry::default();
        let idle = registry.acquire("c1", &key("sonnet"), fake).unwrap();
        let busy = registry.acquire("c2", &key("sonnet"), fake).unwrap();
        assert_eq!(registry.reap_idle(Duration::ZERO, &["c2".to_owned()]), 1);
        assert!(!idle.is_alive() && busy.is_alive());
        registry.stop_all();
        assert!(!busy.is_alive());
        assert_eq!(registry.count(), 0);
    }
}
