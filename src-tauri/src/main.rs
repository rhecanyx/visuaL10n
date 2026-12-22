fn main() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("failed to run VisuaL10n");
}
