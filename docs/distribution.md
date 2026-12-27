# Distribution preparation

The release profile is separate from development and the manual verification workflow. No publishing action runs on push.

1. Choose the release version, HTTPS channel URL and platform targets. Align the version in package.json, Cargo.toml and tauri.conf.json before packaging.
2. Configure VISUAL10N_UPDATE_URL and VISUAL10N_UPDATE_PUBLIC_KEY for the build. Keep TAURI_SIGNING_PRIVATE_KEY and TAURI_SIGNING_PRIVATE_KEY_PASSWORD in the release environment. Never commit credentials. The updater signature and platform code signatures serve different purposes.
3. During release verification only, generate icons and run npm run desktop:signed on the target platform with the appropriate platform signing identity. Check macOS notarization or Windows signing separately.
4. Prepare a local manifest using npm run channel:prepare -- VERSION HTTPS_DIRECTORY NOTES_FILE PLATFORM=FILE. Supply one or more platform assignments such as darwin-aarch64=FILE. The script expects a sibling .sig for each application artifact, uses the artifact basename in the URL and refuses to overwrite latest.json. It does not verify signatures or transfer files.
5. Rehearse with an isolated channel. Verify a clean install, upgrade from the previous version, invalid signature, interrupted download and recovery from a preserved prior installer. Confirm saved database compatibility before any downgrade.
6. After explicit release approval, upload the verified artifacts before switching the channel manifest. Preserve the prior manifest and signed installers for recovery. Keep website downloads disabled until the URLs and platform status are confirmed.


## Evidence for release notes

Record the exact revision, resolved dependencies, installer platform and architecture, signing and update results, known limitations and recovery instructions. Reconcile [third-party notices](../THIRD_PARTY_NOTICES.md) with shipped artifacts. Use only screenshots captured from that build with disposable fixture data. Check both themes, hide personal paths and credentials, and label synthetic examples. Keep download links disabled until artifacts and URLs have been verified. Back up the SQLite database before a schema 2 upgrade. A schema 1 binary requires a compatible backup for rollback.
