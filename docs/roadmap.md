# Roadmap

Version 0.1.0 is a signed and notarized Apple Silicon ZIP for manual installation. The extracted app passed Gatekeeper and opened with the previous recent folder. See [verification](../test.md).

The eighth macOS arm64 pass verified the optimized local app (`npm run desktop:mac-test`), two modules across four locales, Vue references and preferences after restart. All 46 Node, 23 Rust unit and 9 CLI tests passed. Browser tests used simulated IPC. Forced child termination covered three write phases. Standard Tauri CLI startup and bundling still stop at the system file watcher on this host. See [test results and limitations](../test.md).

The seventh macOS pass verified a live WebView on port 1420 using `npm run desktop:live`, native folder selection, stale draft rejection and keyboard navigation. 36 Node, 22 Rust unit and 7 CLI tests passed. Two writers succeeded in one race before the lock fix. After the fix, 100 runs each had one winner. Tauri CLI startup and packaging still fail while watching Cargo.toml on this host. The independent QA app builds. See [the verification log](../test.md).

The sixth macOS pass verified folder monitoring with and without session changes, Git conflicts, glossary persistence and CSV history with repeated keys across groups. 30 Node tests, 19 Rust unit tests and 6 native CLI tests passed. The QA bundle works independently of the development watcher. See [verification details and remaining checks](../test.md) for distribution and manual coverage.

The fifth verification pass covers the multi-language Overview, source switching, missing keys by group and language, and folder discovery for static scripts. macOS scanned five disposable JSON, JS and PHP files together. Chromium exercised manual mapping and switching from English to Spanish. 29 Node tests and 16 Rust tests passed. See [usage](../using.md).

The fourth verification run passed 24 Node tests, 12 Rust unit tests and 3 Rust CLI integration tests. The macOS QA app used Japanese and Turkish JSON files to test Escape, keyboard draft saving, disk writes, rescanning and restoration. The offline provider UI and Rust loopback tests passed. Recovery checks covered a second-file conflict and reopening a simulated pending UTF-16 journal. See [test results](../test.md).

Settings is available before opening a project. It includes language, preferred source, appearance, quality rules and About. The existing brand assets are used in the sidebar and About panel. Run `npm run desktop:qa` on macOS to assemble a local debug app with its own identifier.

The UI verification pass covered 13 browser sections at 500 and 1100 pixels, scrolling through 1,000 synthetic keys, draft editing and search. On macOS the updated editor opened with target focus. A subsequent native pass covered the editor and local writes. Screen reader testing and other platforms remain open. See [UI results](../test.md).

The [second verification run](../test.md) on macOS arm64 passed the frontend build, native debug build, 21 Node tests, 9 Rust unit tests, 3 native CLI integration tests, formatting and strict Clippy. The desktop smoke test covered folder selection, JSON preview, cancellation, apply, key history, restore and a workspace reload. Vite polling and an embedded frontend were exercised using an isolated macOS app.

The standard Tauri CLI still fails during FSEvents startup in this environment. Use npm run desktop:standalone for a debug executable. Installer, signing, cross-platform and broader recovery checks remain open.

| Phase | Code prepared | Verification and scope boundaries |
|---|---|---|
| 0 | SQLite v2 with encoding-aware recovery, 14 interface packs (eight partial), common controls, dynamic confirmations, accessible labels and manual CI | Check native prompts, remaining diagnostic fallbacks and device behavior |
| 1 | Custom locale mappings, folder scan, progress, cancellation, cached refresh, polling and move detection | Ambiguous moves require manual mapping. Exercise concurrent changes |
| 2 | Nested JSON edits, nested static PHP, YAML scalars and literal formats, batch journal, backups and restore | Rehearse crash and rollback. Dynamic PHP stays outside the writable profile |
| 3 | ICU choices, plural profiles, rules, import preview, POT source templates, PO contextual metadata and fuzzy state, inline XML, single CDATA and XLIFF segments | Compare complex dialects and byte preservation. Mixed XML content requiring manual review is blocked |
| 4 | Syntax-tree references, hook scopes and aliases, template prefix candidates, Git changes per-key history, scan candidates and per-group reports | Runtime-only keys remain candidates |
| 5 | Key-specific review rates, separate memory matches, session request counts, reviewed memory, glossary, fuzzy matching, batch requests, cancellation, retries and local USD reservations | Use mock providers. Reservations are estimates, not billing guarantees |
| 6 | Escaped JSON5 paths, literal versus array keys, Apple variations, UTF-16, mapped CSV/TSV, Qt TS, XLIFF 1.2/2 targets, Android arrays, RESX, ARB, Java properties and file profiles | Run test.md §J on synthetic copies. Full dialect compatibility remains unverified |
| 7 | Shared Node/UI rules, native ICU and project settings, extended validation, native diff, JSON exchange, dry-run import, severity thresholds, reports and reviewed same-format apply | Compare independent Rust and TypeScript parsers. PHP CLI writes stay disabled |
| 8 | Synthetic benchmark, packaging profiles, signed updater, local channel generator, recovery instructions and website draft | Credentials, actual channel URL, platform QA, release rehearsal and separate publication approval |

The [distribution guide](distribution.md) describes the external inputs needed after verification. A push does not trigger the manual verification workflow.


## Format boundaries

The editor targets the profiles listed in specification §7. A successful parse alone does not establish lossless editing. Shared YAML anchors, POT sources, dynamic PHP and ambiguous XML are protected. New keys are limited to JSON and ARB. Native CLI commands expose a subset of editor formats. [Fixtures](../tests/fixtures/formats) cover representative round trips in 12 Node test groups and six browser XML cases. External signing, channel configuration and publication remain separate from local code preparation.

## Consolidated verification handoff

The remaining local checks are in [test.md](../test.md), including section K for reports, CLI exchange, migration and CI. The [format guide](formats.md) and [CLI guide](cli.md) distinguish editor and automation profiles. No phase has passed acceptance yet.

Distribution still depends on resolved dependency and asset notices, a version decision, real update URL, signing credentials, platform evidence, screenshots and explicit publication approval. No live channel, website deployment or signed installer is claimed.
