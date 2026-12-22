# Architecture

Current scaffold: Vite builds the React front end in `src/`; Tauri hosts it through the Rust entry point in `src-tauri/src/main.rs`. No application IPC commands or persistence exist yet.

Planned flow: React UI → typed Tauri IPC → Rust application services → format/scanner/storage/domain modules. Real translation files remain the authoritative source; planned SQLite storage holds metadata, drafts, cache and history. Format adapters must report separate read, write and round-trip capabilities. Modules should be extracted into crates only when implementation needs justify them.
