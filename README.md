# VisuaL10n

Open-source localization studio by Rhecanyx. **Early project scaffold:** the current window is a placeholder; localization features are planned, not implemented.

## Development

Requires Node.js 22+, npm and a current Rust toolchain. Desktop development also requires the [Tauri 2 system prerequisites](https://v2.tauri.app/start/prerequisites/).

```sh
npm install         # package lock pending; registry was unavailable during scaffolding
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

The source specification describes targets, not shipped features. The application currently has no localization parser, editor, database, AI integration, or installer.

Dependency installation, typecheck, build and desktop launch remain unverified because the package registry was unreachable during scaffolding. Generate and commit `package-lock.json` once `npm install` succeeds.
