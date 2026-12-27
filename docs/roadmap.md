# Roadmap

All code awaits the [consolidated verification plan](../test.md). No acceptance result has been recorded for this revision.

| Phase | Implemented in source | Remaining scope or verification |
|---|---|---|
| 0 | SQLite migration, six-language navigation, common controls, status and accessibility text, manual CI | Remaining dynamic messages and native UI review |
| 1 | Custom file and language aliases, discovery, cancellable scans, polling, cached refresh, unique-content move matching and windowed rows | Ambiguous moves require manual mapping. Verify races and dirty state |
| 2 | Nested JSON insertion and rename/delete, restricted PHP and YAML, preflight, batch journal, backups and manual recovery | Crash and rollback trials. Executable expressions remain unsupported |
| 3 | Nested ICU choices and typed styles, quality rules, sheet preview, PO context and plural edits, immutable inline XML codes, XLIFF segment edits | Complete dialect and metadata coverage, byte-level round trips |
| 4 | JS, TS, Vue and PHP syntax trees, scoped translation aliases, explicit namespace hints, template prefix candidates, Git and key history | Runtime-only references remain uncertain |
| 5 | Reviewed memory, fuzzy ranking, glossary, cancellable requests, retries, shared per-panel USD estimate using entered model rates | Verify with mock providers. Provider-side billing enforcement is outside the app |
| 6 | Existing-string edits in JSON5, JSONC, Apple catalogs, dictionaries, ARB, RESX, XLIFF, properties and strings | Complex escaped paths, unsupported segments and format-specific write fidelity |
| 7 | Extended native and Node validation, directories, references, JSON apply, reports, import preview and rules | Native ICU and project-rule parity, non-JSON CLI apply |
| 8 | Benchmark scripts, packaging profile, updater configuration and local site draft | Platform QA, signing credentials, distribution channel, recovery rehearsal and separately authorized publication |

The verification workflow is manual. A push does not start this workflow.
