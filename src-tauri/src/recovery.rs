use std::fs;
use std::io::Write;
use std::path::PathBuf;
use tauri::{AppHandle, Manager};

fn recovery_path(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app
        .path()
        .app_data_dir()
        .map_err(|err| format!("Could not resolve the app data directory: {err}"))?;
    fs::create_dir_all(&dir).map_err(|err| format!("Could not create {dir:?}: {err}"))?;
    Ok(dir.join("recovery.json"))
}

/// Persist the crash-recovery journal. Written atomically so a crash mid-write
/// cannot leave a truncated journal behind.
#[tauri::command]
pub fn save_recovery(app: AppHandle, payload: String) -> Result<(), String> {
    let path = recovery_path(&app)?;
    let temp = path.with_extension("json.tmp");
    {
        let mut file = fs::File::create(&temp).map_err(|err| format!("Could not write {temp:?}: {err}"))?;
        file.write_all(payload.as_bytes())
            .map_err(|err| format!("Could not write {temp:?}: {err}"))?;
        file.sync_all()
            .map_err(|err| format!("Could not flush {temp:?}: {err}"))?;
    }
    fs::rename(&temp, &path).map_err(|err| {
        let _ = fs::remove_file(&temp);
        format!("Could not replace {path:?}: {err}")
    })
}

#[tauri::command]
pub fn load_recovery(app: AppHandle) -> Result<Option<String>, String> {
    let path = recovery_path(&app)?;
    if !path.exists() {
        return Ok(None);
    }
    fs::read_to_string(&path)
        .map(Some)
        .map_err(|err| format!("Could not read {path:?}: {err}"))
}

#[tauri::command]
pub fn clear_recovery(app: AppHandle) -> Result<(), String> {
    let path = recovery_path(&app)?;
    if path.exists() {
        fs::remove_file(&path).map_err(|err| format!("Could not delete {path:?}: {err}"))?;
    }
    Ok(())
}