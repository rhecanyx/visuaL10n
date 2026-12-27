# Roadmap

No phase has passed acceptance. All implementation below awaits the [consolidated verification plan](../test.md). The previous preview build predates this code.

| Phase | Implemented in source, unverified | Outstanding |
|---|---|---|
| 0 | SQLite migration, six-language navigation and common controls, manual CI | Remaining explanatory text, errors and accessibility labels. Native launch and platform checks |
| 1 | Mapping, locale canonicalization, folder discovery, progress, cancellation, polling and manual refresh with cached entries, windowed rows | Automatic reconciliation of moved files and full custom locale coverage |
| 2 | Nested JSON insertion, named target rename/delete, restricted literal PHP and YAML, reviewed batch, baseline checks, journal, backup, manual restore | Complex expressions and unsupported syntax stay restricted. Race, crash and rollback validation |
| 3 | ICU argument and nested choice parsing, terminology, length and punctuation rules, CSV/TSV import, PO and XML text patches | Complete ICU dialect coverage, inline XML and complex PO metadata, byte-level round trips |
| 4 | JS/TS/JSX/TSX/PHP syntax trees, Vue HTML and embedded script parsing, single namespace hints, Git changes, per-key journal comparison | Dynamic runtime mappings and ambiguous multi-namespace references |
| 5 | Reviewed memory, fuzzy ranking, glossary, single and batch suggestions, request and character limits, cancellation, manual retry | Provider-specific monetary estimates and billing limits |
| 6 | Native JSON5 input, JSON comments, Apple and Android variants, ARB, RESX, XLIFF, properties and simple string edits | Complex variants and lossless editing for every format. JSON5 and Apple catalogs remain read-only |
| 7 | Native scan, references, JSON validate and reviewed copy apply. Node reports, CSV, import preview, configurable rules and export | Native and UI rule parity, extended format CLI support |
| 8 | Synthetic benchmark, manual workflow, package and updater configuration, local website draft | Platform QA, signing and update channel setup, recovery rehearsal and separately authorized publication |

No automated checks are triggered by pushes in the verification workflow. Run the accumulated checks during the user-requested verification phase.
