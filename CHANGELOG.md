# Changelog

## 0.1.0 — macOS Apple Silicon

- First GitHub release with a signed, notarized ZIP and SHA-256 checksum. Installation is manual.

- Added an optimized local macOS test app and offline browser checks for six interface languages. Localized source scan messages.
- Preserved JSON5 quote style and native CLI target encoding. Fixed escaped Apple keys and properties continuations. Aligned invalid policy handling across the two validators.
- Fixed detection of newly ignored files, stale issue exceptions and unsaved structural changes. Added recovery tests for interrupted writes and storage limits.

- Added a macOS development bundle for live frontend testing without Tauri file watching. Preserved keyboard focus across virtual table pages.
- Fixed RESX comment display, native XML resource identities, UTF-16 matrix imports, duplicate matrix headers and invalid JSON5 line breaks.
- Added Unix file locking for concurrent replacements and validation of saved workspace data before restoring a session. Updated the website preview and its light theme.

- Fixed grouped multilingual history, CSV/TSV and Qt catalog discovery during folder monitoring, and the populated count in reports. Expanded Git diff format coverage and stabilized recent folder order.
- Fixed rollback on failed SQLite migrations and protected hard-linked files against replacement on Unix.
- Native CLI validation and apply reject duplicate JSON, ARB, JSONC and JSON5 members. Exchange imports require explicit before and value fields.

- Added all-language key counts and missing source text in Overview, per-language comparison filters, manual language assignment, and read-only static JS and TS dictionaries.

- Used the supplied icon and wordmark. Moved theme, language, version and update checks into Settings. Added a source language preference and fixed recognition of script and region names.
- Split interface strings into 14 JSON files, including eight partial packs. Added the [user guide](using.md).
- Added a macOS QA bundle script, tests for locale packs, an offline suggestion panel test, loopback provider checks and SQLite recovery tests.

- Added a responsive translation editor with live quality feedback, discard confirmation and keyboard shortcuts. Updated form controls, filter reset, language swapping, theme persistence and compact table actions.

- Added a watcher-independent embedded desktop build, Cargo.lock, native CLI integration tests and debug-only SQLite isolation.
- Fixed updater initialization without a configured channel. Added in-app confirmation and text dialogs for WebView actions and preserved the workspace load notice.
- Verified on macOS arm64 with 21 Node and 12 Rust tests. Desktop JSON write and restore passed on disposable data. Standard Tauri CLI packaging remains unverified due to the file watcher failure.

- Added opt-in frontend polling and a direct Cargo development launcher for environments where native folder watching fails.

### First verification run · 2026-12-27

- Fixed a possible missing AI input and JSON insertion of literal dotted keys and contiguous array items. Added form names and accessible labels.
- Added Node tests, browser XML checks and isolated Rust tests for SQLite migrations, file replacement, encoding and quality rules. Applied Rust formatting.
- Frontend typecheck and build passed. 21 Node and 9 isolated Rust tests passed. Desktop build and full integration coverage are pending. See test.md for failures and retries.


### Added
- Native diff, report, versioned JSON export, import preview and configurable validation thresholds. Node validation and report commands accept matching thresholds.
- Per-group metrics, key-specific review records, memory match counts, source references and AI session totals in desktop reports.
- Turkish quick start, CLI and format guides, contribution templates and a preliminary dependency inventory.

### Changed
- Desktop SQLite schema 2 adds journal encoding. Scans, replacements and restores compare encodings. Node file readers share BOM detection with the editor.
- AI and spreadsheet drafts respect the same read-only target restrictions as the editor.

### Verification pending
- See test.md §K. No commands in the verification workflow have been run for this change.


- Prepared per-file format profiles, BOM-aware UTF-16 handling, static nested PHP arrays, Java continuations, YAML scalar references and Apple strings.
- Added embedded XLIFF and Qt targets, Android arrays, RESX notes, POT template text, Apple and ARB metadata, JSON5 browser input and mapped CSV/TSV cell edits.
- Added synthetic examples and deferred checks in test.md §J. No tests or builds were run for this revision.

- Added configurable native validation, ICU comparison, shared Node and UI project rules and additional CLI input and replacement formats.
- Added PO review metadata, CDATA preservation, escaped key handling and localized confirmations.
- Added an opt-in signed bundle profile and offline update manifest preparation. All changes remain unverified.

- Added automatic clean-project refresh, locale aliases, scoped namespace hints and dynamic reference candidates.
- Added localized labels, extended CLI inputs, typed ICU styles, XML code markers and Apple and JSON5 editing paths.
- Added a shared request estimate for single and batch translation. All changes await consolidated verification.

### Awaiting consolidated verification

- Expanded localized controls, watched folder discovery, cached refresh, structural JSON edits and restricted writes for additional profiles.
- Nested ICU checks, Vue source parsing, namespace hints, per-key journal diffs and project quality rules.
- Fuzzy memory matches, cancellable batch suggestions, native JSON validation and reviewed-copy apply, desktop JSON5 input and local site draft.

- Versioned SQLite storage, navigation translations, mapping, progress, optional file polling and windowed rendering.
- Reviewed JSON batches, local recovery journal, draft persistence, limited format copy exports and new readers.
- CSV and TSV previews, quality rules, syntax tree references, Git patches, reports and CLI modes.
- Project memory, terminology, optional Ollama and OpenAI suggestions, manual CI, benchmark and packaging scripts, configurable updater.
- No test, typecheck, build, signing or deployment was run for this revision.

### Added

- Unverified workspace selection, recent folders, bounded scans, session drafts, JSON copy preview, basic validation, reports and read-only CLI.
- Source reference candidates, repository status, session matches and glossary export.
- Consolidated verification plan in test.md.

### Earlier preview

- Initial Tauri 2, React, TypeScript, and Vite project scaffold.
- Product roadmap, architecture and security notes, and Rhecanyx website content source.
- Navigable desktop interface preview with overview, planned module pages, responsive navigation, and dark/light themes.
- Vite CSS type declaration; frontend typecheck and production build pass.
- Interface previews for translation matrix, quality issues, source scan, AI review, memory, glossary, comparison, history, Git, reports, and settings.

### Known limitations

- Current changes await verification. Native writes and platform packaging remain unverified.
- Desktop launch remains unverified.
