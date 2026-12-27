# Roadmap

All changes await [consolidated verification](../test.md). The earlier preview build does not cover these changes. No phase has passed acceptance.

| Phase | Code awaiting verification | Open scope |
|---|---|---|
| 0 | SQLite v1 migration, navigation in six languages, manual CI, Tauri shell | Translate remaining screens, native launch and platform checks |
| 1 | Manual mapping, bounded folder scan, progress events, cancellation, windowed rows, optional polling of loaded files | New file discovery during watching, incremental refresh, full locale matching |
| 2 | JSON replacements and simple root insertion, preflight comparison, reviewed batch, temporary replacement, SQLite backups and manual restore, manually saved drafts, limited PHP/YAML copy export | Nested insertion, rename/delete, full PHP/YAML writes, race and crash validation |
| 3 | PO context and plural reading, Android plurals, ICU heuristics, length limits and reasoned ignores, CSV/TSV preview, reports | Full ICU parser, complete PO/XML editing, metadata and round trips |
| 4 | JS/TS/JSX/TSX/PHP syntax trees, Vue heuristic, Git diff and commits, operation history, HTML/Markdown | Dynamic namespace analysis, Vue syntax tree, per-key history |
| 5 | Explicit local saving of terms and reviewed memory, terminology checks, single OpenAI or Ollama suggestion with review | Fuzzy ranking, bulk jobs, budgets, cancellation and retries |
| 6 | Apple formats, ARB, RESX, XLIFF, properties, JSON comments and trailing commas | Full JSON5, complex variants and lossless format writes |
| 7 | Rust scan and references, Node validation, diff, report and CSV, import dry run, settings export, manual CI | Unified native validation, CLI apply, advanced project rules |
| 8 | Synthetic benchmark, packaging profile, manual updater with compile-time channel and public key | Platform QA, signing credentials, distribution channel, recovery rehearsal, website and release |

Run checks only in the verification phase. Publication is a separate decision.
