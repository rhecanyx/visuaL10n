# Localization profiles

Initial fixture checks used [disposable copies](../tests/fixtures/formats) and [the consolidated plan](../test.md). The table describes the desktop editor. Browser mode downloads copies. A parser may refuse individual files or restrict editing further.

| Profile | Read and preview scope | Limits |
| --- | --- | --- |
| JavaScript and TypeScript | Static object dictionaries in JS, MJS, CJS and non-XML TS, including default exports and CommonJS object assignments | Read-only. Expressions, imports and dynamic combinations are unsupported |
| JSON | Strings in objects and arrays, separate literal and nested keys, insertion and structural preview | Non-string leaves are skipped |
| JSONC, JSON5 | Existing string spans with comments and trailing commas | JSONC uses JSON strings. JSON5 has a separate tokenizer |
| YAML | Mapping scalars, scalar lists, quoted keys and block text | Shared scalar references are locked. Unsupported structures may be refused or read-only. Editing a block can replace it with a quoted scalar |
| PHP | Literal return arrays using short or legacy syntax | No execution, interpolation or dynamic expressions |
| PO, POT | Context, plural index, comments and flags | Edit existing PO translations. POT supplies source values |
| XML, Android, RESX | Entries, strings, arrays, plurals, typed string data and notes | Inline marker order is fixed. Mixed metadata can block edits |
| XLIFF, Qt TS | Embedded languages, units, segments and Qt context | Only targets. Missing XLIFF targets can be inserted. Qt requires XML input |
| ARB | Locale, existing translations and new keys, metadata notes | Metadata stays outside the translation matrix |
| Apple | Strings, dictionary plural values and catalog string units | Catalog states and unknown fields are retained. Synthetic source keys are locked |
| Properties | Escaped Java keys and values, continuations | Editing a continued value can collapse it to a single line |
| CSV, TSV | Key or ID, optional Group, mapped language columns | Ignore columns with a dash. Repeated identities and formula-like replacements are refused |

Import UTF-8 or BOM-marked UTF-16 LE/BE files up to 2 MiB each. Desktop folder scans have a 64 MiB total budget. Use explicit mappings for ambiguous paths. In Overview inspect warnings and the per-file mode. Preview in History before applying. Confirm the whole diff, including escapes, newlines and unchanged metadata. The initial fixture checks cover representative inputs only. They do not certify arbitrary user files or desktop writes. JSON insertion can append array values without gaps and distinguish literal dots from nested keys.

### Native CLI literal keys

The native reader decodes escaped quotes in Apple strings keys. For properties it joins continued lines, decodes escaped spaces and Unicode escapes, and accepts a bare key with an empty value. It rejects duplicate decoded keys, malformed Unicode and unfinished continuations.
