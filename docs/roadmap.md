# Roadmap

Status legend: **Scaffolded** means files exist; it does not mean the feature works. **Planned** means no implementation yet.

| Phase | Goal | Current status |
|---|---|---|
| 0 | Tauri shell, theme, branding, typed IPC, SQLite, docs, CI | **Partially scaffolded**: shell source, all main module UI previews, theme, docs, dependency install and lockfile; IPC, SQLite, CI and desktop smoke pending |
| 1 | Workspace discovery, JSON/YAML read, matrix, cancellable scan | Planned |
| 2 | JSON/YAML/PHP editing, preview/apply, conflict, undo | Planned |
| 3 | PO/POT/XML, quality checks, dashboard, import/export, diff | Planned |
| 4 | Source scan, Git read-only, history, reports | Planned |
| 5 | Optional AI, Translation Memory, Glossary | Planned |
| 6 | Additional format adapters | Planned |
| 7 | CLI/CI and advanced rules | Planned |
| 8 | Benchmarks, platform QA, packaging, website, release | Planned |

## Next phase 0 tasks

1. Verify desktop launch on macOS and finalize platform icons.
2. Design typed IPC contracts and add minimal Rust commands with narrow permissions.
3. Add SQLite schema migration and workspace metadata storage.
4. Add real workspace selection and test fixtures.
5. Add lint, unit checks, CI, and basic accessibility review.

No localization format has read, write, or round-trip support yet.

Interface preview check: `npm run typecheck` and `npm run build` pass. All module screens are visual previews; desktop smoke remains pending.
