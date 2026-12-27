# Third-party notices and release inventory

The repository [MIT license](LICENSE) covers project code. Dependencies and branding retain their respective terms.

- Frontend and tooling dependencies are specified in [package.json](package.json) and resolved in [package-lock.json](package-lock.json). These include React, Vite, TypeScript and Tauri packages.
- [Cargo.toml](src-tauri/Cargo.toml) declares native dependencies including Tauri, SQLite bindings, libgit2 bindings, Tree-sitter grammars, parsers, keyring and HTTP/TLS libraries.
- The branding assets are project inputs. Confirm redistribution rights before shipping them.

This inventory is preliminary. The release owner must reconcile notices with the exact resolved Rust dependency graph, bundled native libraries, frontend production dependencies and platform artifacts. Preserve applicable copyright, license and attribution files with the distribution. No completed license audit is claimed.
