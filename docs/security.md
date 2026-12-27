# Data and permissions

The folder picker establishes the native scan root. Desktop scans skip symlinks and hidden entries and impose size limits. The optional monitor rereads loaded files every ten seconds. Git status and history can cover the whole repository.

Applying a reviewed batch compares the on-disk text with the loaded original, journals before and after text, then replaces files individually. A failed batch attempts reverse restoration. Inspect pending records under History and rescan before recovery. Individual replacements do not provide atomicity across files. Path checks still have a race between checking and replacing a file. Ownership, ACLs, crash durability and recovery require platform verification.

Recent paths, backups and explicitly saved workspace data are stored as plaintext in studio.sqlite under the application data directory. There is no automatic backup expiry. Reports and exports may include sensitive strings.

The desktop AI panel sends one selected source string, language pair and model to the selected endpoint after confirmation. OpenAI uses HTTPS and may charge the user. Ollama uses loopback port 11434. OpenAI credentials use the operating system credential vault. No provider calls were made during development. Provider response handling is unverified.

The manual updater requires VISUAL10N_UPDATE_URL and VISUAL10N_UPDATE_PUBLIC_KEY at compile time. No production channel or signing key is included. Signing credentials must stay outside the repository.

## Additional write and network scope

The journal now covers supported literal PHP, YAML, PO, XML, ARB and related text formats as well as JSON. PHP is limited to static return arrays with unchanged key order. Use disposable data until the pending race and recovery checks pass. Native CLI apply accepts a complete reviewed replacement file. It creates a separate backup in the target directory for explicit writes. The CLI does not create a desktop journal entry.

Batch suggestions use sequential requests, with explicit confirmation, request count and character caps. These are not currency limits. A cancelled request may already have reached the provider. Retrying requires another confirmation.

Model prices are entered by the user. OpenAI requests reserve estimated USD from one mounted suggestions panel using the UTF-8 length of the escaped text, an allowance for instructions and 2,048 output tokens. Reservations include failures and retries. Leaving the panel resets them. This is a local estimate only. Provider billing and tokenization may differ.

The file watcher can refresh a clean snapshot. Move matching requires an unambiguous content match. JSON5 and Apple edits use existing string locations, with unsupported or ambiguous paths requiring manual review.

Settings exports now include glossary terms and plural profiles. Review them before sharing. CLI apply accepts matching supported formats and rejects PHP, format mismatches and removal of previously recognized keys. The replacement file must be reviewed in full because parsed strings do not represent all file metadata. Signed distribution preparation is described in [distribution.md](distribution.md).


Encoding changes invalidate desktop baselines even when decoded text matches. Schema 1 history lacks encoding evidence, so legacy restore can only compare the current scan and live encoding. Preserve a database backup before migration. CLI exchange exports translation content. Do not include them in public logs. Report output includes group names, issue keys, warnings and scan candidates.
