# Architecture

React Studio owns file snapshots, locale selection, virtual rows, drafts and review state. The browser reads explicitly selected files. Tauri exposes native folder scanning, Git, storage, providers and updates. SQLite schema version 1 holds recent folders, the file journal and manually saved resources.

The TypeScript catalog shares structural keys, diagnostics and CSV conversion with Node commands. Format readers expose limited text profiles. JSON edits replace tokens and support simple root insertions. Native writes compare the exact baseline, journal the batch and replace each file separately. Other editable formats export copies.

The Rust desktop and native CLI share folder enumeration. Tree-sitter scans JS, TS, JSX, TSX and PHP. Vue uses a heuristic fallback. The native Git view uses libgit2. Provider credentials use the system vault. See the roadmap for limits.
