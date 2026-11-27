mod files;
mod recovery;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_window_state::Builder::default().build())
        .invoke_handler(tauri::generate_handler![
            files::read_text_file,
            files::write_text_file,
            recovery::save_recovery,
            recovery::load_recovery,
            recovery::clear_recovery,
        ])
        .run(tauri::generate_context!())
        .expect("error while running TypeArabic");
}