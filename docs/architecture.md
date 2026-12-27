# Architecture

React Studio owns file snapshots, locale selection, virtual rows, drafts and review state. The browser reads explicitly selected files. Tauri exposes native folder scanning, Git, storage, providers and updates. SQLite schema version 1 holds recent folders, the file journal and manually saved resources.

The TypeScript catalog shares structural keys, diagnostics and CSV conversion with Node commands. Format readers expose limited text profiles. JSON edits replace tokens and support simple root insertions. Native writes compare the exact baseline, journal the batch and replace each file separately. Other editable formats export copies.

The Rust desktop and native CLI share folder enumeration. Tree-sitter scans JS, TS, JSX, TSX and PHP. Vue uses a heuristic fallback. The native Git view uses libgit2. Provider credentials use the system vault. See the roadmap for limits.

## Latest implementation

The watcher polls for new candidates and changed paths. Refresh is explicit and reuses previously parsed inputs with matching content and mapping. The matrix supports structural JSON operations. Format-specific segments and literal profiles constrain changes to known fields. Vue parsing combines an HTML tree with embedded script analysis. The desktop JSON5 reader uses a Rust parser. Node and native validation currently have different rule coverage.

The desktop watcher can refresh a clean project and reuse matching inputs. Explicit paths extend locale detection inside the authorized walk. JSON5 and Apple string replacements preserve untouched spans. XML inline elements appear as ordered markers. Rust syntax analysis tracks scoped hook aliases and reports template prefixes as candidates.

The browser and Node validator use src/rules.ts. The Rust CLI reads the same exported workspace settings and compares ICU schemas with an independent parser. Exported plural classes describe the selected target language. Re-export settings when changing language pairs. CLI writes use a complete reviewed replacement and a sibling backup. Desktop edits use the operation journal.
