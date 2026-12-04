use std::sync::Arc;
use std::thread;
use std::time::Duration;

use log::LevelFilter;
use tauri::{AppHandle, Manager, RunEvent};

use crate::agents::asks::AskBroker;
use crate::agents::registry::HostRegistry;
use crate::commands;
use crate::container::AppDirectories;
use crate::features::chats::runner::ChatRuns;
use crate::features::chats::store::ChatStore;
use crate::features::projects::artifacts::generate::GenerationRuns;
use crate::features::orchestrator::Orchestrator;
use crate::features::projects::scaffolding::session::SessionStores;
use crate::features::projects::registry::ProjectRegistry;
use crate::features::settings::SettingsStore;
use crate::infra::logger;
use crate::infra::tools::{self, Layout, service::ToolsService};
use crate::shared::env;

/// Builds and runs the Tauri application.
pub fn run() {
    // Must happen before WebView2 is created so portable data stays next to the exe.
    env::prepare_portable_webview();

    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            commands::agents::agents_status,
            commands::agents::agents_test,
            commands::agents::agents_sign_in,
            commands::agents::agents_sign_out,
            commands::artifacts::artifacts_overview,
            commands::artifacts::artifacts_read,
            commands::artifacts::artifacts_generate,
            commands::artifacts::artifacts_generate_stop,
            commands::artifacts::artifacts_set_status,
            commands::artifacts::artifacts_open_in_vscode,
            commands::artifacts::artifacts_reveal,
            commands::chats::chats_overview,
            commands::chats::chats_create,
            commands::chats::chats_set_model,
            commands::chats::chats_messages,
            commands::chats::chats_rename,
            commands::chats::chats_pin,
            commands::chats::chats_delete,
            commands::chats::chats_stop,
            commands::chats::chats_send,
            commands::chats::chats_answer,
            commands::customization::projects_customization_get,
            commands::customization::projects_customization_save,
            commands::customization::projects_template_read,
            commands::diagnostics::diagnostics_logs,
            commands::diagnostics::diagnostics_export,
            commands::diagnostics::diagnostics_log,
            commands::projects::projects_list,
            commands::projects::projects_open,
            commands::projects::projects_default_dir,
            commands::projects::projects_check_dir,
            commands::projects::projects_pick_sources,
            commands::projects::projects_describe_sources,
            commands::projects::projects_inspect_repo,
            commands::projects::projects_create,
            commands::projects::projects_update,
            commands::projects::projects_remove,
            commands::projects::projects_delete,
            commands::projects::projects_reveal,
            commands::projects::projects_open_in_vscode,
            commands::scaffolding::projects_scaffolding_get,
            commands::scaffolding::projects_scaffolding_start,
            commands::scaffolding::projects_scaffolding_send,
            commands::scaffolding::projects_scaffolding_messages,
            commands::scaffolding::projects_scaffolding_document,
            commands::scaffolding::projects_scaffolding_approve,
            commands::scaffolding::projects_scaffolding_target,
            commands::scaffolding::projects_scaffolding_recheck,
            commands::scaffolding::projects_scaffolding_confirm_tool,
            commands::scaffolding::projects_scaffolding_build,
            commands::scaffolding::projects_scaffolding_resume,
            commands::scaffolding::projects_scaffolding_finish,
            commands::scaffolding::projects_scaffolding_open_terminal,
            commands::scaffolding::projects_scaffolding_open_in_vscode,
            commands::orchestrator::orchestrator_run,
            commands::orchestrator::orchestrator_answer,
            commands::orchestrator::orchestrator_prompt,
            commands::orchestrator::orchestrator_interrupt,
            commands::orchestrator::orchestrator_pause,
            commands::orchestrator::orchestrator_stop,
            commands::settings::settings_get,
            commands::settings::settings_save,
            commands::settings::settings_pick_folder,
            commands::sources::sources_list,
            commands::sources::sources_pick,
            commands::sources::sources_inspect,
            commands::sources::sources_import,
            commands::sources::sources_remove,
            commands::sources::sources_set_category,
            commands::sources::sources_open,
            commands::sources::sources_reveal,
            commands::storage::storage_overview,
            commands::storage::storage_open,
            commands::tools::tools_check,
            commands::tools::tools_install,
            commands::tools::tools_cancel,
        ])
        .setup(|app| {
            let directories = AppDirectories::resolve(app.handle())?;
            // Info until settings.json is read, so problems loading it are recorded.
            logger::init(&directories.logs_dir(), LevelFilter::Info);
            let package = app.package_info();
            log::info!("{} {} starting, data directory {}", package.name, package.version, directories.root.display());

            let settings = SettingsStore::load(directories.settings_file())
                .inspect_err(|e| log::error!("could not load settings: {e}"))?;
            let diagnostics = settings.get().diagnostics;
            logger::set_level(diagnostics.log_level.into());
            let pruned = logger::prune(
                &directories.logs_dir(),
                diagnostics.log_retention_days,
                chrono::Local::now().date_naive(),
            );
            if pruned > 0 {
                log::info!("deleted {pruned} log file(s) older than {} days", diagnostics.log_retention_days);
            }

            let chats = ChatStore::open(directories.chats_dir()).inspect_err(|e| log::error!("could not open the chat history: {e}"))?;
            let projects = ProjectRegistry::open(directories.projects_file())
                .inspect_err(|e| log::error!("could not open the project registry: {e}"))?;

            tools::init(directories.root.clone());
            app.manage(ToolsService::new(Layout { data_dir: directories.root.clone() }));
            app.manage(directories);
            app.manage(settings);
            app.manage(chats);
            app.manage(projects);
            app.manage(ChatRuns::default());
            app.manage(HostRegistry::default());
            app.manage(AskBroker::default());
            app.manage(GenerationRuns::default());
            app.manage(SessionStores::default());
            app.manage(Arc::new(Orchestrator::default()));
            start_idle_reaper(app.handle().clone());
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("error while building Procheck")
        .run(on_event);
}

const IDLE_CHECK: Duration = Duration::from_secs(60);
const MAX_IDLE: Duration = Duration::from_secs(15 * 60);

fn on_event(app: &AppHandle, event: RunEvent) {
    if let RunEvent::Exit = event {
        let hosts = app.state::<HostRegistry>();
        log::info!("stopping {} agent session(s)", hosts.count());
        hosts.stop_all();
        app.state::<Arc<Orchestrator>>().shutdown();
    }
}

fn start_idle_reaper(app: AppHandle) {
    thread::spawn(move || {
        loop {
            thread::sleep(IDLE_CHECK);
            reap_idle(&app);
        }
    });
}

fn reap_idle(app: &AppHandle) {
    let busy = app.state::<ChatRuns>().running();
    let stopped = app.state::<HostRegistry>().reap_idle(MAX_IDLE, &busy);
    if stopped > 0 {
        log::info!("stopped {stopped} idle agent session(s)");
    }
}
