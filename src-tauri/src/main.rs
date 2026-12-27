mod cli;
mod encoding;
mod files;
mod migrations;
mod providers;
mod rules;
mod scanner;
mod storage;
mod updates;
mod workspace;

fn main() {
    let args: Vec<_> = std::env::args().skip(1).collect();
    if args.first().is_some_and(|arg| {
        matches!(
            arg.as_str(),
            "validate" | "apply" | "export" | "import" | "report" | "diff"
        )
    }) {
        std::process::exit(cli::run(&args).unwrap_or_else(|e| {
            eprintln!("{e}");
            2
        }));
    }
    if args
        .first()
        .is_some_and(|arg| matches!(arg.as_str(), "scan" | "references"))
    {
        std::process::exit(workspace::cli(&args).unwrap_or_else(|error| {
            eprintln!("{error}");
            2
        }));
    }
    tauri::Builder::default()
        .plugin(tauri_plugin_updater::Builder::new().build())
        .manage(providers::Jobs::default())
        .manage(workspace::Session::default())
        .invoke_handler(tauri::generate_handler![
            workspace::choose_folder,
            workspace::scan,
            workspace::cancel,
            updates::update,
            providers::cancel_suggestion,
            providers::suggest,
            providers::store_key,
            workspace::git_detail,
            workspace::git_status,
            workspace::recent,
            storage::apply_copy,
            storage::restore,
            storage::operations,
            storage::operation_text,
            storage::changed,
            storage::resources
        ])
        .run(tauri::generate_context!())
        .expect("failed to run VisuaL10n");
}
