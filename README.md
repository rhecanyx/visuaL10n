# VisuaL10n

Open-source localization studio by Rhecanyx. **Early project scaffold:** the app has interface previews for Overview, Translations, Issues, Source Scan, AI Translate, Memory, Glossary, Compare, History, Git, Reports, and Settings. Localization features are planned, not implemented.

## Development

Requires Node.js 22+, npm and a current Rust toolchain. Desktop development also requires the [Tauri 2 system prerequisites](https://v2.tauri.app/start/prerequisites/).

```sh
npm ci
npm run dev          # web preview
npm run typecheck
npm run build
npm run desktop:dev  # Tauri window
```

## Project documents

- [Product specification](VisuaL10n-Codex-Proje-Baslangic.md)
- [Roadmap](docs/roadmap.md)
- [Architecture](docs/architecture.md)
- [Security](docs/security.md)
- [Website content source](rhecanyx.md)

The source specification describes targets, not shipped features. The interface shows planned modules and clearly marked example translation rows, but the application currently has no localization parser, editor, database, AI integration, or installer. Disabled actions are visual placeholders.

Dependencies and `package-lock.json` are present. `npm run typecheck` and `npm run build` pass. Desktop launch remains unverified.
