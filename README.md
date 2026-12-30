# VisuaL10n

[Download VisuaL10n 0.1.0 for macOS Apple Silicon](https://github.com/rhecanyx/visuaL10n/releases/tag/v0.1.0). Extract the signed, Apple-notarized ZIP and drag VisuaL10n.app to Applications. Updates are manual.

[ Türkçe ](README.tr.md) · [Format profiles](docs/formats.md) · [CLI and CI](docs/cli.md) · [Contributing](CONTRIBUTING.md)

Local desktop localization studio by Rhecanyx. On macOS arm64, the frontend and native debug executable built successfully. 46 Node and 32 Rust tests passed. The macOS QA run also verified automatic CSV discovery, group-specific history and restoration. An isolated macOS app exercised JSON editing, backup restoration and workspace persistence. See the [roadmap](docs/roadmap.md) and [verification plan](test.md). Use disposable projects during verification.

Use Ctrl or Cmd with F to search the translation grid, Enter to save a draft in the editor, or S to review drafts in History. Review and apply or export separately to keep your changes. Narrow windows show each entry on two lines.

[Turkish user guide](using.md) · Settings contains the interface language, preferred source, theme, project quality rules and About. Eight of the 14 language packs have partial coverage. Projects can omit English. Use `npm run desktop:qa` to build a local macOS test app without the Tauri CLI watcher.

For an optimized offline test app with separate settings, run `npm run desktop:mac-test`. Open `src-tauri/target/qa/VisuaL10n Test.app` locally. This command skips distribution signing.

## Compare an entire language folder

Scan the common parent directory in Projects. Under Overview, choose any base language to see keys, missing entries, blank translations and extras across all languages. Expand Missing keys for source text and affected languages. Static JavaScript and TypeScript objects are read-only. Assign a language and matching group to unrecognized paths, then scan again.

## Workspace

Open Projects and choose locale files together, or use the desktop folder picker. A mapping line uses `relative path | locale | group`. Source references and polling are optional. Select source and target languages, filter the matrix and review drafts in History.

On desktop, each supported file preview adds a file to the review list. Remove unwanted files before applying. The application keeps original and edited text in a local SQLite journal. Reload the folder after a write or restoration. Unsupported formats remain limited to draft export. See the roadmap for format limits. See [security notes](docs/security.md).

Save workspace locally stores drafts, terminology, reviewed memory and rule settings for the chosen desktop folder. Load workspace checks saved draft targets against the current scan. Export unsaved work before leaving. Optional AI suggestions require a provider, model and explicit request.

## File profiles and verification limits

Overview lists each scanned file, encoding, editing scope and round-trip status. Browser selections download a reviewed copy. Desktop folder mode can apply a reviewed batch. UTF-8 and BOM-marked UTF-16 LE/BE are handled separately. Other encodings are outside this profile.

- Open CSV/TSV with a Key or ID column and locale headers. Override the column order in Projects with `Key | en | tr | -` to ignore the last column. Group is optional. Use explicit file mappings for non-locale filenames in folder mode.
- XLIFF and Qt TS use embedded languages. In folder mode explicitly map Qt files or enable source scanning so TypeScript files are not inspected by default. POT is a read-only source. Default Android, RESX and properties resources without a locale use `und`.
- JSON5 and JSONC use existing string locations. YAML scalar anchors and aliases are locked. Complex YAML may open read-only or be rejected. PHP requires static arrays. Mixed XML metadata, unsupported expressions and ambiguous identities can block previews.
- Apple catalogs expose unit states and variations. ARB notes include placeholder names. Native CLI input support is narrower than desktop support. PHP and POT writes are disabled in the CLI.

Use copies of [synthetic fixtures](tests/fixtures/formats) with section J of [test.md](test.md). The recorded checks cover specific examples and leave broader dialect and integration testing open.

## Reporting and recovery

Reports cover the selected language pair across groups, including drafts. Coverage counts nonempty values, completion counts values accepted by the active rules, and review rate counts approvals for the same key and unchanged text pair. A memory match is shown separately. Reports include issue counts, ignored findings, optional scan candidates and session AI counters. Inspect exports before sharing.

The desktop database migration to schema 2 records encoding in new journal entries. Earlier entries have no recorded encoding. Preserve a copy of studio.sqlite before the first verification run. Older binaries reject the newer schema.

## Development and later verification

On macOS, if Tauri fails to watch Cargo.toml, run `npm run desktop:live`, wait for Vite to listen on port 1420 and open `src-tauri/target/qa/VisuaL10n Dev.app` in Finder. Quit the app and stop Vite with Ctrl+C when finished. This development bundle uses separate application data. Only open it while your own local Vite server is running.

If native folder watching fails, use `npm run dev:poll` or `npm run desktop:poll`. Vite checks frontend files every 500 ms and skips src-tauri. The desktop command runs Cargo directly. Restart it after Rust changes. Polling can use more CPU. Use npm run desktop:standalone to embed the production frontend in a debug executable under src-tauri/target/debug. This skips the Tauri CLI watcher and needs no Vite server at runtime. It does not sign or package an installer. In debug mode VISUAL10N_TEST_DATA_DIR can point to an existing absolute directory for a separate SQLite database.

Use Node 24, npm, Rust and the [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/). The desktop dependency graph is pinned in src-tauri/Cargo.lock. Run cargo test --locked --manifest-path src-tauri/Cargo.toml for the native suite. Run `npm test` for the Node suite and open `/tests/browser-formats.html` on the Vite dev server for XML checks.

- Install with `npm ci`. Use `npm run dev` for browser mode or `npm run desktop:dev` for native features.
- Run `npm run typecheck` and `npm run build` in the verification phase. The GitHub workflow is manual.
- Use `npm run validate -- en.json tr.json`. Optional first arguments are scan, diff, report or export. Validation exits with 0 for no blocking findings, 1 for blocking findings and 2 for invalid input.
- Use `npm run import -- --dry-run en.json tr.json matrix.csv` to preview spreadsheet changes.
- The native executable accepts `scan FOLDER` and `references FOLDER`. Both modes are read-only. Native commands include `validate SOURCE TARGET` and `apply SOURCE TARGET REVIEWED_COPY --dry-run`. Replacing the flag with `--write` backs up the target and replaces its entire contents with the reviewed copy.
- Run `npm run benchmark` for synthetic measurements. Generate platform icons with `npm run desktop:icons` before `npm run desktop:package`. Only the benchmark has run from this list.

[Specification](VisuaL10n-Codex-Proje-Baslangic.md) · [Architecture](docs/architecture.md) · [Website source](rhecanyx.md)

The [local website draft](website/index.html) references the repository branding directory. It has not been deployed.

## Changes under verification

Folder watching refreshes clean workspaces and attempts unique move matching. Manual mappings use `path | language | group`. The native validator also accepts ARB, YAML, JSON5, JSONC, Android XML, RESX and XLIFF text. Native apply requires matching file extensions and rejects PHP. Review the entire replacement, including metadata.

OpenAI requests require model rates per million tokens and a local USD estimate limit. The single and batch forms share a reservation for the current panel. Actual charges are set by the provider. No live service, release or signing checks have been performed.

## Project settings and release preparation

Export workspace.json in Reports. The file includes terminology and target plural categories. Pass it after the file arguments with `--config workspace.json` to the Node validator or native validate and apply commands. The native validator also reads static PHP arrays, PO, strings and properties. Example preview command: `visual10n apply en.yaml tr.yaml reviewed.yaml --dry-run --config workspace.json`.

See [distribution preparation](docs/distribution.md) for the separate signing profile and offline update manifest generator. Only the manifest generator has been exercised with synthetic files.
