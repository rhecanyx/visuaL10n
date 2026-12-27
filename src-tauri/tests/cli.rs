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
