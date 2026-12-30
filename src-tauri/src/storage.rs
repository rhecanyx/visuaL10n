use crate::files::{replace, snapshot};
use crate::workspace::{database, Session};
use rusqlite::params;
use std::{
    io::Write,
    path::{Path, PathBuf},
};
use tauri::{AppHandle, State};

fn err(e: impl std::fmt::Display) -> String {
    e.to_string()
}

#[derive(serde::Deserialize)]
pub struct Edit {
    path: String,
    original: String,
    edited: String,
}

#[tauri::command]
pub fn apply_copy(app: AppHandle, state: State<Session>, edits: Vec<Edit>) -> Result<(), String> {
    let root = state.path()?;
    if edits.is_empty() || edits.len() > 100 {
        return Err("Choose between 1 and 100 files".into());
    }
    let mut files = state.baseline.lock().map_err(err)?;
    let plist_doctype =
        regex::Regex::new(r#"<!DOCTYPE plist PUBLIC "[^"]*" "[^"]*">"#).map_err(err)?;
    let mut seen = std::collections::HashSet::new();
    for edit in &edits {
        let path = Path::new(&edit.path);
        let file = root.join(path);
        let extension = path.extension().and_then(|e| e.to_str()).unwrap_or("");
        if !matches!(
            extension,
            "json"
                | "jsonc"
                | "json5"
                | "csv"
                | "tsv"
                | "xcstrings"
                | "php"
                | "yaml"
                | "yml"
                | "xml"
                | "po"
                | "ts"
                | "stringsdict"
                | "resx"
                | "xlf"
                | "xliff"
                | "arb"
                | "properties"
                | "strings"
        ) || path.is_absolute()
            || edit.edited.len() > 2097152
            || !path
                .components()
                .all(|c| matches!(c, std::path::Component::Normal(_)))
            || !seen.insert(file.clone())
        {
            return Err("Invalid or duplicate target".into());
        }
        let baseline = files.get(&file).ok_or("File not in scanned snapshot")?;
        if baseline.0 != edit.original || snapshot(&root, &file)? != *baseline {
            return Err(format!("Snapshot changed: {}", edit.path));
        }
        if edit.original.starts_with('\u{feff}') != edit.edited.starts_with('\u{feff}')
            || crate::encoding::encode(&edit.edited, baseline.1)?.len() > 2097152
        {
            return Err("Encoding or size changed beyond the writable profile".into());
        }
        for text in [&edit.original, &edit.edited] {
            let body = text.trim_start_matches('\u{feff}');
            match extension {
                "json" | "xcstrings" | "arb" => {
                    serde_json::from_str::<crate::cli::dictionary::Dictionary>(body)
                        .map_err(err)?;
                }
                "jsonc" | "json5" => {
                    json5::from_str::<crate::cli::dictionary::Dictionary>(body).map_err(err)?;
                }
                "yaml" | "yml" => {
                    serde_yaml_ng::from_str::<serde_yaml_ng::Value>(body).map_err(err)?;
                }
                "stringsdict" => {
                    let clean = plist_doctype.replace(body, "");
                    roxmltree::Document::parse(&clean).map_err(err)?;
                }
                "ts" => {
                    let clean = body.replacen("<!DOCTYPE TS>", "", 1);
                    let doc = roxmltree::Document::parse(&clean).map_err(err)?;
                    if doc.root_element().tag_name().name() != "TS" {
                        return Err("Expected Qt TS".into());
                    }
                }
                "xml" | "resx" | "xlf" | "xliff" => {
                    roxmltree::Document::parse(body).map_err(err)?;
                }
                "php" => {
                    if crate::scanner::php_shape(body)?
                        != crate::scanner::php_shape(edit.original.trim_start_matches('\u{feff}'))?
                    {
                        return Err("PHP structure changed".into());
                    }
                }
                _ => {
                    if body.contains('\0') {
                        return Err("Invalid text file".into());
                    }
                }
            }
        }
    }
    commit_edits(root, &mut database(&app)?, &mut files, edits)
}

type Baselines = std::collections::HashMap<PathBuf, (String, &'static str)>;

fn commit_edits(
    root: PathBuf,
    db: &mut rusqlite::Connection,
    files: &mut Baselines,
    edits: Vec<Edit>,
) -> Result<(), String> {
    let tx = db.transaction().map_err(err)?;
    let mut ids = Vec::new();
    for edit in &edits {
        tx.execute("INSERT INTO journal(root,path,original,edited,status,encoding) VALUES (?1,?2,?3,?4,'pending',?5)",
            params![root.display().to_string(),edit.path,edit.original,edit.edited,files[&root.join(&edit.path)].1]).map_err(err)?;
        ids.push(tx.last_insert_rowid());
    }
    tx.commit().map_err(err)?;
    #[cfg(test)]
    recovery_tests::interrupt(0);
    for (i, edit) in edits.iter().enumerate() {
        let file = root.join(&edit.path);
        if let Err(reason) = replace(&root, &file, &edit.original, &edit.edited, files[&file].1) {
            let mut unresolved = Vec::new();
            for j in (0..edits.len()).rev() {
                let entry = &edits[j];
                let target = root.join(&entry.path);
                let unchanged = snapshot(&root, &target).is_ok_and(|s| s == files[&target]);
                let reverted = j < i
                    && replace(
                        &root,
                        &target,
                        &entry.edited,
                        &entry.original,
                        files[&target].1,
                    )
                    .is_ok();
                if unchanged || reverted {
                    db.execute("UPDATE journal SET status='restored' WHERE id=?1", [ids[j]])
                        .map_err(err)?;
                } else {
                    unresolved.push(entry.path.clone());
                }
            }
            return Err(format!(
                "{reason}. Review pending journal entries: {unresolved:?}"
            ));
        }
        #[cfg(test)]
        recovery_tests::interrupt(i + 1);
    }
    let tx = db.transaction().map_err(err)?;
    for (edit, id) in edits.into_iter().zip(ids) {
        files
            .get_mut(&root.join(edit.path))
            .ok_or("Snapshot missing")?
            .0 = edit.edited;
        tx.execute("UPDATE journal SET status='applied' WHERE id=?1", [id])
            .map_err(err)?;
    }
    tx.commit().map_err(err)?;
    Ok(())
}

#[tauri::command]
pub fn operations(
    app: AppHandle,
    state: State<Session>,
) -> Result<Vec<(i64, String, String, i64)>, String> {
    let db = database(&app)?;
    let mut q = db
        .prepare(
            "SELECT id,path,status,created FROM journal WHERE root=?1 ORDER BY id DESC LIMIT 100",
        )
        .map_err(err)?;
    let rows = q
        .query_map([state.path()?.display().to_string()], |r| {
            Ok((r.get(0)?, r.get(1)?, r.get(2)?, r.get(3)?))
        })
        .map_err(err)?;
    rows.collect::<Result<Vec<_>, _>>().map_err(err)
}

#[tauri::command]
pub fn restore(app: AppHandle, state: State<Session>, id: i64) -> Result<(), String> {
    let root = state.path()?;
    let mut files = state.baseline.lock().map_err(err)?;
    restore_entry(root, &database(&app)?, &mut files, id)
}

fn restore_entry(
    root: PathBuf,
    db: &rusqlite::Connection,
    files: &mut Baselines,
    id: i64,
) -> Result<(), String> {
    let (path,old,new,recorded):(String,String,String,Option<String>)=db.query_row(
        "SELECT path,original,edited,encoding FROM journal WHERE id=?1 AND root=?2 AND status IN ('pending','applied')",
        params![id,root.display().to_string()],|r|Ok((r.get(0)?,r.get(1)?,r.get(2)?,r.get(3)?))).map_err(err)?;
    let file = root.join(path);
    let baseline = files.get_mut(&file).ok_or("Rescan the original project")?;
    let (text, encoding) = snapshot(&root, &file)?;
    if encoding != baseline.1 || recorded.as_deref().is_some_and(|e| e != encoding) {
        return Err("Encoding changed since review".into());
    }
    if text != old {
        replace(&root, &file, &new, &old, encoding)?
    }
    baseline.0 = old;
    db.execute("UPDATE journal SET status='restored' WHERE id=?1", [id])
        .map_err(err)?;
    Ok(())
}

#[tauri::command]
pub async fn changed(app: AppHandle) -> Result<Vec<PathBuf>, String> {
    use tauri::Manager;
    tauri::async_runtime::spawn_blocking(move || {
        let state = app.state::<Session>();
        let root = state.path()?;
        let files = state.baseline.lock().map_err(err)?;
        changed_paths(&root, &files)
    })
    .await
    .map_err(err)?
}

fn changed_paths(root: &std::path::Path, files: &Baselines) -> Result<Vec<PathBuf>, String> {
    let mut unseen: std::collections::HashSet<_> = files.keys().map(|p| p.as_path()).collect();
    let mut changes = Vec::new();
    for (index, entry) in crate::workspace::project_walk(root).enumerate() {
        if index > 50000 {
            return Err("Select a smaller folder (50,000 paths maximum)".into());
        }
        let entry = entry.map_err(err)?;
        if !entry.file_type().is_some_and(|t| t.is_file()) {
            continue;
        }
        let path = entry.path();
        let changed = if unseen.remove(path) {
            snapshot(root, path).as_ref().ok() != files.get(path)
        } else {
            crate::workspace::watch_candidate(root, path)?
        };
        if changed {
            changes.push(path.strip_prefix(root).map_err(err)?.to_owned())
        }
    }
    // Paths no longer visible in the walk include deleted and newly ignored files.
    for path in unseen {
        changes.push(path.strip_prefix(root).map_err(err)?.to_owned())
    }
    Ok(changes)
}

#[tauri::command]
pub fn resources(
    app: AppHandle,
    state: State<Session>,
    payload: Option<String>,
) -> Result<String, String> {
    resource_payload(
        &database(&app)?,
        state.path()?.display().to_string(),
        payload,
    )
}

fn resource_payload(
    db: &rusqlite::Connection,
    root: String,
    payload: Option<String>,
) -> Result<String, String> {
    use rusqlite::OptionalExtension;
    if let Some(value) = payload {
        if value.len() > 4194304 {
            return Err("Resource limit exceeded".into());
        }
        db.execute(
            "INSERT OR REPLACE INTO resources VALUES (?1,?2)",
            params![root, value],
        )
        .map_err(err)?;
    }
    Ok(db
        .query_row("SELECT payload FROM resources WHERE root=?1", [root], |r| {
            r.get(0)
        })
        .optional()
        .map_err(err)?
        .unwrap_or_else(|| "[]".into()))
}

#[tauri::command]
pub fn operation_text(
    app: AppHandle,
    state: State<Session>,
    id: i64,
) -> Result<(String, String), String> {
    database(&app)?
        .query_row(
            "SELECT original,edited FROM journal WHERE root=?1 AND id=?2",
            params![state.path()?.display().to_string(), id],
            |r| Ok((r.get(0)?, r.get(1)?)),
        )
        .map_err(err)
}

pub fn cli_replace(
    path: &Path,
    original: &str,
    edited: &str,
    expected_encoding: &str,
) -> Result<(), String> {
    let root = path.parent().ok_or("No parent directory")?;
    let mut backup = tempfile::Builder::new()
        .prefix(".visual10n-backup-")
        .tempfile_in(root)
        .map_err(err)?;
    let (before, encoding) = snapshot(root, path)?;
    if before != original || encoding != expected_encoding {
        return Err("External change detected".into());
    }
    backup
        .write_all(&crate::encoding::encode(original, encoding)?)
        .map_err(err)?;
    backup.as_file().sync_all().map_err(err)?;
    let (_, saved) = backup.keep().map_err(err)?;
    eprintln!("Original saved at {}", saved.display());
    replace(root, path, original, edited, encoding)
}

#[cfg(test)]
mod recovery_tests {
    use super::*;
    use std::fs;

    #[test]
    fn second_target_conflict_rolls_back_first_without_losing_external_change() {
        let dir = tempfile::tempdir().unwrap();
        let root = dir.path().canonicalize().unwrap();
        let mut db = rusqlite::Connection::open_in_memory().unwrap();
        crate::migrations::migrate(&db).unwrap();
        let mut files = Baselines::new();
        let mut edits = Vec::new();
        for name in ["tr.json", "de.json"] {
            let path = root.join(name);
            fs::write(&path, "{}").unwrap();
            files.insert(path, ("{}".into(), "utf-8"));
            edits.push(Edit {
                path: name.into(),
                original: "{}".into(),
                edited: r#"{"a":"b"}"#.into(),
            });
        }
        fs::write(root.join("de.json"), "external").unwrap();
        assert!(commit_edits(root.clone(), &mut db, &mut files, edits)
            .unwrap_err()
            .contains("de.json"));
        assert_eq!(fs::read_to_string(root.join("tr.json")).unwrap(), "{}");
        assert!(restore_entry(root.clone(), &db, &mut files, 2).is_err());
        assert_eq!(
            fs::read_to_string(root.join("de.json")).unwrap(),
            "external"
        );
        let states: String = db
            .query_row(
                "SELECT group_concat(status) FROM (SELECT status FROM journal ORDER BY id)",
                [],
                |r| r.get(0),
            )
            .unwrap();
        assert_eq!(states, "restored,pending");
    }

    #[test]
    fn reopen_pending_journal_and_restore_utf16_bytes() {
        let dir = tempfile::tempdir().unwrap();
        let root = dir.path().canonicalize().unwrap();
        let database = root.join("test.db");
        let mut db = rusqlite::Connection::open(&database).unwrap();
        crate::migrations::migrate(&db).unwrap();
        let path = root.join("ja.json");
        let old = "\u{feff}{}".to_string();
        let new = "\u{feff}{\"a\":\"東京\"}".to_string();
        let bytes = crate::encoding::encode(&old, "utf-16be").unwrap();
        fs::write(&path, &bytes).unwrap();
        let mut files = Baselines::from([(path.clone(), snapshot(&root, &path).unwrap())]);
        commit_edits(
            root.clone(),
            &mut db,
            &mut files,
            vec![Edit {
                path: "ja.json".into(),
                original: old,
                edited: new.clone(),
            }],
        )
        .unwrap();
        db.execute("UPDATE journal SET status='pending'", [])
            .unwrap();
        drop(db);
        let db = rusqlite::Connection::open(database).unwrap();
        fs::write(&path, crate::encoding::encode(&new, "utf-16le").unwrap()).unwrap();
        files.insert(path.clone(), snapshot(&root, &path).unwrap());
        assert!(restore_entry(root.clone(), &db, &mut files, 1)
            .unwrap_err()
            .contains("Encoding"));
        fs::write(&path, crate::encoding::encode(&new, "utf-16be").unwrap()).unwrap();
        files.insert(path.clone(), snapshot(&root, &path).unwrap());
        restore_entry(root.clone(), &db, &mut files, 1).unwrap();
        assert_eq!(fs::read(path).unwrap(), bytes);
        assert!(restore_entry(root, &db, &mut files, 1).is_err());
    }

    pub(super) fn interrupt(step: usize) {
        if std::env::var("VISUAL10N_TEST_STOP").ok().as_deref() == Some(&step.to_string()) {
            fs::write(".qa-ready", step.to_string()).unwrap();
            std::thread::sleep(std::time::Duration::from_secs(15));
            panic!("test process did not receive termination");
        }
    }
    #[test]
    fn interrupted_batch() {
        let names = ["en.json", "tr.json"];
        if std::env::var_os("VISUAL10N_TEST_STOP").is_some() {
            let root = std::env::current_dir().unwrap();
            assert!(root.join(".qa-interrupt").exists());
            let mut db = rusqlite::Connection::open(root.join("journal.sqlite")).unwrap();
            crate::migrations::migrate(&db).unwrap();
            let mut files = Baselines::new();
            let edits = names.map(|name| {
                let file = root.join(name);
                files.insert(file.clone(), snapshot(&root, &file).unwrap());
                Edit {
                    path: name.into(),
                    original: "{}".into(),
                    edited: r#"{"x":"y"}"#.into(),
                }
            });
            commit_edits(root, &mut db, &mut files, edits.into()).unwrap();
            panic!("interruption missing");
        }
        for step in 0..=2 {
            let dir = tempfile::tempdir().unwrap();
            let root = dir.path().canonicalize().unwrap();
            fs::write(root.join(".qa-interrupt"), "").unwrap();
            for name in names {
                fs::write(root.join(name), "{}").unwrap();
            }
            let mut child = std::process::Command::new(std::env::current_exe().unwrap())
                .arg("recovery_tests::interrupted_batch")
                .current_dir(&root)
                .env("VISUAL10N_TEST_STOP", step.to_string())
                .spawn()
                .unwrap();
            let ready = root.join(".qa-ready");
            for _ in 0..500 {
                if ready.exists() || child.try_wait().unwrap().is_some() {
                    break;
                }
                std::thread::sleep(std::time::Duration::from_millis(10));
            }
            child.kill().unwrap();
            let status = child.wait().unwrap();
            assert!(!status.success() && ready.exists());
            #[cfg(unix)]
            assert_eq!(
                std::os::unix::process::ExitStatusExt::signal(&status),
                Some(9)
            );
            let db = rusqlite::Connection::open(root.join("journal.sqlite")).unwrap();
            crate::migrations::migrate(&db).unwrap();
            let mut files = Baselines::new();
            for (i, name) in names.iter().enumerate() {
                let file = root.join(name);
                let data = snapshot(&root, &file).unwrap();
                assert_eq!(data.0 != "{}", i < step);
                files.insert(file.clone(), data);
                restore_entry(root.clone(), &db, &mut files, i as i64 + 1).unwrap();
                assert_eq!(fs::read_to_string(file).unwrap(), "{}");
            }
        }
    }

    #[test]
    fn failed_journal_update_keeps_recoverable_backup() {
        let dir = tempfile::tempdir().unwrap();
        let root = dir.path().canonicalize().unwrap();
        let mut db = rusqlite::Connection::open_in_memory().unwrap();
        crate::migrations::migrate(&db).unwrap();
        db.execute_batch("CREATE TRIGGER fail BEFORE UPDATE ON journal WHEN NEW.status='applied' BEGIN SELECT RAISE(ABORT,'test failure'); END;").unwrap();
        let file = root.join("en.json");
        fs::write(&file, "old").unwrap();
        let mut files = Baselines::from([(file.clone(), snapshot(&root, &file).unwrap())]);
        let edit = Edit {
            path: "en.json".into(),
            original: "old".into(),
            edited: "new".into(),
        };
        assert!(commit_edits(root.clone(), &mut db, &mut files, vec![edit])
            .unwrap_err()
            .contains("test failure"));
        assert_eq!(fs::read_to_string(&file).unwrap(), "new");
        assert_eq!(
            db.query_row("SELECT status FROM journal", [], |r| r.get::<_, String>(0))
                .unwrap(),
            "pending"
        );
        restore_entry(root, &db, &mut files, 1).unwrap();
        assert_eq!(fs::read_to_string(&file).unwrap(), "old");
    }

    #[test]
    fn full_journal_prevents_writes() {
        let dir = tempfile::tempdir().unwrap();
        let root = dir.path().canonicalize().unwrap();
        let mut db = rusqlite::Connection::open(root.join("full.sqlite")).unwrap();
        crate::migrations::migrate(&db).unwrap();
        let pages: i64 = db.query_row("PRAGMA page_count", [], |r| r.get(0)).unwrap();
        db.pragma_update(None, "max_page_count", pages).unwrap();
        let file = root.join("en.json");
        let original = "a".repeat(65536);
        fs::write(&file, &original).unwrap();
        let mut files = Baselines::from([(file.clone(), snapshot(&root, &file).unwrap())]);
        let edit = Edit {
            path: "en.json".into(),
            original: original.clone(),
            edited: "new".into(),
        };
        let reason = commit_edits(root, &mut db, &mut files, vec![edit]).unwrap_err();
        assert!(reason.contains("full"), "{reason}");
        assert_eq!(fs::read_to_string(&file).unwrap(), original);
        assert_eq!(
            db.query_row("SELECT count(*) FROM journal", [], |r| r.get::<_, i32>(0))
                .unwrap(),
            0
        );
    }

    #[test]
    fn resources_are_scoped_and_size_limited() {
        let db = rusqlite::Connection::open_in_memory().unwrap();
        crate::migrations::migrate(&db).unwrap();
        let saved = r#"{"terms":[]}"#.to_string();
        resource_payload(&db, "root-a".into(), Some(saved.clone())).unwrap();
        assert!(resource_payload(&db, "root-a".into(), Some("a".repeat(4194305))).is_err());
        assert_eq!(resource_payload(&db, "root-b".into(), None).unwrap(), "[]");
        assert_eq!(resource_payload(&db, "root-a".into(), None).unwrap(), saved);
    }

    #[test]
    fn watcher_checks_visibility_renames_and_encoding() {
        let dir = tempfile::tempdir().unwrap();
        let root = dir.path().canonicalize().unwrap();
        let path = root.join("en.json");
        let original = "\u{feff}{}";
        let write = |encoding| {
            fs::write(&path, crate::encoding::encode(original, encoding).unwrap()).unwrap()
        };
        write("utf-16le");
        let files = Baselines::from([(path.clone(), snapshot(&root, &path).unwrap())]);
        let changed = || {
            let mut paths = changed_paths(&root, &files).unwrap();
            paths.sort();
            paths
        };
        assert!(changed().is_empty());
        write("utf-16be");
        assert_eq!(changed(), [PathBuf::from("en.json")]);
        write("utf-16le");
        let ignore = root.join(".gitignore");
        fs::write(&ignore, "en.json\n").unwrap();
        assert_eq!(changed(), [PathBuf::from("en.json")]);
        fs::write(ignore, "").unwrap();
        assert!(changed().is_empty());
        fs::rename(&path, root.join("tr.json")).unwrap();
        assert_eq!(
            changed(),
            [PathBuf::from("en.json"), PathBuf::from("tr.json")]
        );
        fs::remove_file(root.join("tr.json")).unwrap();
        assert_eq!(changed(), [PathBuf::from("en.json")]);
    }
}
