# Roadmap

Implementation awaits [consolidated verification](../test.md). No test, build, platform or publication result is claimed here.

| Phase | Code prepared | Verification and scope boundaries |
|---|---|---|
| 0 | Versioned SQLite, six-language navigation, common controls, dynamic confirmations, accessible labels and manual CI | Check native prompts, remaining diagnostic fallbacks and device behavior |
| 1 | Custom locale mappings, folder scan, progress, cancellation, cached refresh, polling and move detection | Ambiguous moves require manual mapping. Exercise concurrent changes |
| 2 | Nested JSON edits, nested static PHP, YAML scalars and literal formats, batch journal, backups and restore | Rehearse crash and rollback. Dynamic PHP stays outside the writable profile |
| 3 | ICU choices, plural profiles, rules, import preview, POT source templates, PO contextual metadata and fuzzy state, inline XML, single CDATA and XLIFF segments | Compare complex dialects and byte preservation. Mixed XML content requiring manual review is blocked |
| 4 | Syntax-tree references, hook scopes and aliases, template prefix candidates, Git changes and per-key history | Runtime-only keys remain candidates |
| 5 | Reviewed memory, glossary, fuzzy matching, batch requests, cancellation, retries and local USD reservations | Use mock providers. Reservations are estimates, not billing guarantees |
| 6 | Escaped JSON5 paths, literal versus array keys, Apple variations, UTF-16, mapped CSV/TSV, Qt TS, XLIFF 1.2/2 targets, Android arrays, RESX, ARB, Java properties and file profiles | Run test.md §J on synthetic copies. Full dialect compatibility remains unverified |
| 7 | Shared Node/UI rules, native ICU and project settings, extended validation, reviewed same-format CLI apply and reports | Compare independent Rust and TypeScript parsers. PHP CLI writes stay disabled |
| 8 | Synthetic benchmark, packaging profiles, signed updater, local channel generator, recovery instructions and website draft | Credentials, actual channel URL, platform QA, release rehearsal and separate publication approval |

The [distribution guide](distribution.md) describes the external inputs needed after verification. A push does not trigger the manual verification workflow.


## Format boundaries

The editor targets the profiles listed in specification §7. A successful parse alone does not establish lossless editing. Shared YAML anchors, POT sources, dynamic PHP and ambiguous XML are protected. New keys are limited to JSON and ARB. Native CLI commands expose a subset of editor formats. [Fixtures](../tests/fixtures/formats) are inputs for later verification, without recorded results. External signing, channel configuration and publication remain separate from local code preparation.
