# Security and privacy

The scaffold has only Tauri `core:default` capability. No unrestricted filesystem or shell permission is granted to the webview. There are no AI calls, telemetry, user-file scanning or write operations yet.

Before implementing file access, enforce authorized root and canonical path checks in Rust, validate symlinks and hashes, and preview changes before writing. AI providers must be explicit opt-in with secrets in the operating system credential store. These are requirements, not current guarantees for future features.
