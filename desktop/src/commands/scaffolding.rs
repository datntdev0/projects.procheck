//! The Scaffolding phase page: its stage and whether the Initial phase has opened it.
use tauri::{AppHandle, Manager, Runtime};

use super::{CommandError, CommandResult, blocking};
use crate::features::projects::registry::ProjectRegistry;
use crate::features::projects::scaffolding::{self, ScaffoldingError, ScaffoldingView};

impl From<ScaffoldingError> for CommandError {
    fn from(e: ScaffoldingError) -> Self {
        CommandError::new(e.code(), e)
    }
}

#[tauri::command]
pub async fn projects_scaffolding_get<R: Runtime>(app: AppHandle<R>, id: String) -> CommandResult<ScaffoldingView> {
    blocking(move || scaffolding::view(&app.state::<ProjectRegistry>(), &id))
        .await?
        .map_err(Into::into)
}
