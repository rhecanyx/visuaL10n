use serde_json::{json, Value};
use std::{fs, path::Path, process::Command};

fn run(root: &Path, args: &[&str], status: i32) -> Value {
    let result = Command::new(env!("CARGO_BIN_EXE_visual10n"))
        .current_dir(root)
        .args(args)
        .output()
        .unwrap();
    assert_eq!(
        result.status.code(),
        Some(status),
        "{args:?}: {} {}",
        String::from_utf8_lossy(&result.stderr),
        String::from_utf8_lossy(&result.stdout)
    );
    if result.stdout.is_empty() {
        Value::Null
    } else {
        serde_json::from_slice(&result.stdout).unwrap()
    }
}

#[test]
fn cli_exchange_and_reviewed_apply() {
    let dir = tempfile::tempdir().unwrap();
    let root = dir.path();
    let target = root.join("tr.json");
    let before = r#"{"title":"Merhaba"}"#;
    let after = r#"{"title":"Selam"}"#;
    fs::write(root.join("en.json"), r#"{"title":"Hello"}"#).unwrap();
    fs::write(&target, before).unwrap();
    fs::write(root.join("review.json"), after).unwrap();
    let mut exchange = run(root, &["export", "en.json", "tr.json"], 0);
    exchange["rows"][0]["value"] = json!("Selam");
    fs::write(root.join("exchange.json"), exchange.to_string()).unwrap();
    let import = ["import", "--dry-run", "en.json", "tr.json", "exchange.json"];
    assert_eq!(run(root, &import, 0)["changed"], json!(["/title"]));
    assert_eq!(run(root, &["report", "en.json", "tr.json"], 0)["valid"], 1);
    assert_eq!(
        run(root, &["diff", "tr.json", "review.json"], 0)["changes"][0]["after"],
        "Selam"
    );
    run(
        root,
        &["apply", "en.json", "tr.json", "review.json", "--dry-run"],
        0,
    );
    assert_eq!(fs::read_to_string(&target).unwrap(), before);
    run(
        root,
        &["apply", "en.json", "tr.json", "review.json", "--write"],
        0,
    );
    assert_eq!(fs::read_to_string(&target).unwrap(), after);
    let backup = fs::read_dir(root)
        .unwrap()
        .flatten()
        .find(|f| {
            f.file_name()
                .to_string_lossy()
                .starts_with(".visual10n-backup-")
        })
        .unwrap();
    assert_eq!(fs::read_to_string(backup.path()).unwrap(), before);
    run(root, &import, 2);
}

#[test]
fn scan_excludes_ignored_files_and_source_scan_is_opt_in() {
    let dir = tempfile::tempdir().unwrap();
    let root = dir.path();
    fs::write(root.join("en.json"), r#"{"title":"Hello"}"#).unwrap();
    fs::write(root.join(".gitignore"), "tr.json\n").unwrap();
    fs::write(root.join("tr.json"), "{}").unwrap();
    fs::write(root.join("App.ts"), "// t('ignored')\nt('title')").unwrap();
    let scan = run(root, &["scan", "."], 0);
    assert_eq!(scan["files"], json!(["en.json"]));
    assert_eq!(scan["sources"], 0);
    let refs = run(root, &["references", "."], 0);
    assert_eq!(
        refs["references"],
        json!([{"path":"App.ts","line":2,"key":"title"}])
    );
}

#[test]
fn validation_thresholds_and_invalid_inputs() {
    let dir = tempfile::tempdir().unwrap();
    let root = dir.path();
    fs::write(root.join("en.json"), r#"{"title":"Hello {name}"}"#).unwrap();
    fs::write(root.join("tr.json"), r#"{"title":"Merhaba"}"#).unwrap();
    let args = ["validate", "en.json", "tr.json"];
    assert_eq!(
        run(root, &args, 1)["findings"][0][1],
        "Placeholder mismatch"
    );
    fs::write(
        root.join("tr.json"),
        r#"{"title":"Merhaba {name}","extra":"Ek"}"#,
    )
    .unwrap();
    run(root, &args, 0);
    run(
        root,
        &["validate", "en.json", "tr.json", "--fail-on", "warning"],
        1,
    );
    fs::write(root.join("tr.json"), "{").unwrap();
    run(root, &args, 2);
}

#[test]
fn language_folder_discovers_scripts_nested_php_and_unassigned_files() {
    let dir = tempfile::tempdir().unwrap();
    let root = dir.path();
    for code in ["en", "es"] {
        fs::create_dir(root.join(code)).unwrap();
        fs::write(
            root.join(code).join("messages.php"),
            "<?php return ['a'=>'A'];",
        )
        .unwrap();
    }
    fs::write(root.join("tr.js"), "export default {a:'A'}").unwrap();
    fs::write(root.join("ja.ts"), "export default {a:'A'} as const").unwrap();
    fs::write(root.join("messages.php"), "<?php return ['a'=>'A'];").unwrap();
    let scan = run(root, &["scan", "."], 0);
    let paths = scan["files"].as_array().unwrap();
    for name in ["en/messages.php", "es/messages.php", "tr.js", "ja.ts"] {
        assert!(paths.contains(&json!(name)), "{scan}");
    }
    assert_eq!(scan["candidates"], json!(["messages.php"]));
}

#[test]
fn exchange_requires_explicit_null_for_missing_translation() {
    let dir = tempfile::tempdir().unwrap();
    let root = dir.path();
    fs::write(root.join("en.json"), r#"{"a":"One","b":"Two"}"#).unwrap();
    fs::write(root.join("tr.json"), r#"{"b":"İki"}"#).unwrap();
    let exchange = run(root, &["export", "en.json", "tr.json"], 0);
    let args = ["import", "--dry-run", "en.json", "tr.json", "exchange.json"];
    for field in ["before", "value"] {
        let mut invalid = exchange.clone();
        invalid["rows"][0].as_object_mut().unwrap().remove(field);
        fs::write(root.join("exchange.json"), invalid.to_string()).unwrap();
        run(root, &args, 2);
    }
    fs::write(root.join("exchange.json"), exchange.to_string()).unwrap();
    assert_eq!(run(root, &args, 1)["findings"], json!([["/a", "Missing"]]));
    let partial = json!({"version":1,"rows":[exchange["rows"][1]]});
    fs::write(root.join("exchange.json"), partial.to_string()).unwrap();
    assert_eq!(run(root, &args, 1)["findings"], json!([["/a", "Missing"]]));
}

#[test]
fn duplicate_members_block_validation_and_writes() {
    let dir = tempfile::tempdir().unwrap();
    let root = dir.path();
    for ext in ["json", "arb", "jsonc", "json5"] {
        let names = ["en", "tr", "review"].map(|n| format!("{n}.{ext}"));
        let [source, target, copy] = &names;
        let original = r#"{"nested":[42,true,null,{"x":"valid"}]}"#;
        for name in [source, target] {
            fs::write(root.join(name), original).unwrap();
        }
        run(root, &["report", source, target], 0);
        fs::write(
            root.join(copy),
            r#"{"nested":[42,true,null,{"x":"bad","\u0078":"valid"}]}"#,
        )
        .unwrap();
        run(root, &["validate", source, copy], 2);
        run(root, &["apply", source, target, copy, "--write"], 2);
        assert_eq!(fs::read_to_string(root.join(target)).unwrap(), original);
    }
}

#[test]
fn xml_profiles_keep_distinct_items_and_omit_binary_resources() {
    let dir = tempfile::tempdir().unwrap();
    let root = dir.path();
    for (path, xml, count) in [
        (
            "resources.xml",
            r#"<resources><string-array name="letters"><item>A</item><item>B</item></string-array><string translatable="false" name="skip">X</string><plurals name="messages"><item quantity="one">one</item><item quantity="other">many</item></plurals></resources>"#,
            4,
        ),
        (
            "locale.resx",
            r#"<root><data name="text" type="System.String, mscorlib"><value>Open</value></data><data name="image" mimetype="application/octet-stream"><value>binary</value></data></root>"#,
            1,
        ),
        (
            "locale.xliff",
            r#"<xliff><file id="a"><unit id="u"><segment><target>A</target></segment><segment><target>B</target></segment></unit></file><file id="b"><unit id="u"><segment><target>C</target></segment></unit></file></xliff>"#,
            3,
        ),
    ] {
        fs::write(root.join(path), xml).unwrap();
        assert_eq!(
            run(root, &["export", path, path], 0)["rows"]
                .as_array()
                .unwrap()
                .len(),
            count
        );
    }
}
