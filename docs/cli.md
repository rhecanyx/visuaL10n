# CLI and CI

Native `apply` preserves the destination encoding and BOM even when the reviewed copy has a different encoding. Both preview and write check the encoded size against 2 MiB. Other text, including line endings, comes from the reviewed copy. Use `--dry-run` first. A malformed policy can cause exit code 2 in either validator.

The native executable dispatches these commands before starting the desktop application. File commands accept regular files up to 2 MiB each. Use copies and restrict access to stdout. Export and diff contain translation text.

~~~sh
visual10n scan locales
visual10n references project
visual10n validate en.json tr.json --config workspace.json --fail-on warning
visual10n report en.json tr.json
visual10n diff old.json new.json
visual10n export en.json tr.json > exchange.json
visual10n import --dry-run en.json tr.json exchange.json --config workspace.json
visual10n apply en.json tr.json reviewed.json --dry-run
~~~

Android array entries use their index and plural entries use their quantity. Multi-file and segmented XLIFF exports distinguish files and segments. Re-export those matrices before editing an exchange created with an older CLI.

Native export creates a version 1 JSON document. Each source row has a key, source, before and value. A missing translation starts as null. Include both before and value even when null. JSON, JSON5, JSONC and ARB validation rejects repeated object members. Edit only value. Import rejects repeated keys, stale values and deletions, then evaluates the proposed target including unchanged rows. It prints keys and findings without modifying any file. A partial exchange is allowed. Use a fresh output path outside the locale folder for shell redirection.

Apply takes a separately reviewed complete target file in the original format. Never pass exchange JSON to apply. Only an explicit --write in place of --dry-run requests replacement. A sibling backup is retained. PHP and POT cannot be applied. Native input profiles include JSON, ARB, JSON5, JSONC, YAML, selected XML, RESX, XLIFF, PHP arrays, properties, Apple strings and PO/POT. Native parsing is independent of the editor. Compare their results before relying on automation.

Validate and native import default to error. Use --fail-on warning to include extra keys or --fail-on info to also include translations identical to the source. Reports fail on findings only when a threshold is supplied. Status 0 means below threshold, 1 means findings at or above threshold and 2 means invalid input or command failure. Apply maintains its own blocking rules. Scan and references return 1 on scan warnings.

The Node validator accepts the same threshold names for validate and report. Node export produces CSV and Node import previews a CSV or TSV matrix. These differ from native exchange JSON. Node uses filename locale detection, while native validation takes an ordered pair. Neither workflow contacts AI providers.

For CI use the manual verification workflow. The fixture step exercises the Node validator without writes. After verification, adapt the same invocation to a project by supplying one namespace and its locale files. Keep secrets, reports and real translation data out of public CI logs.
