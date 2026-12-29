use ignore::WalkBuilder;
use regex::Regex;
use rusqlite::Connection;
use serde::Serialize;
use std::{
    fs,
    io::Read,
    path::{Path, PathBuf},
    sync::{
        atomic::{AtomicBool, Ordering},
        Mutex,
    },
};
use tauri::{Emitter, Manager, State};

#[derive(Default)]
pub struct Session {
    pub(crate) baseline: Mutex<std::collections::HashMap<PathBuf, (String, &'static str)>>,
    root: Mutex<Option<PathBuf>>,
    cancelled: AtomicBool,
}

impl Session {
    pub(crate) fn path(&self) -> Result<PathBuf, String> {
        self.root
            .lock()
            .map_err(err)?
            .clone()
            .ok_or("Select a folder first".into())
    }
}

fn err(e: impl std::fmt::Display) -> String {
    e.to_string()
}

pub(crate) fn database(app: &tauri::AppHandle) -> Result<Connection, String> {
    let dir = app.path().app_data_dir().map_err(err)?;
    // Keep desktop QA sessions separate from the user's journal and recents.
    #[cfg(debug_assertions)]
    let dir = match std::env::var_os("VISUAL10N_TEST_DATA_DIR") {
        Some(path) => {
            let path = PathBuf::from(path);
            if !path.is_absolute() || !path.is_dir() {
                return Err("Expected an existing absolute test data directory".into());
            }
            path
        }
        None => dir,
    };
    fs::create_dir_all(&dir).map_err(err)?;
    let db = Connection::open(dir.join("studio.sqlite")).map_err(err)?;
    crate::migrations::migrate(&db)?;
    Ok(db)
}

#[tauri::command]
pub fn recent(app: tauri::AppHandle) -> Result<Vec<String>, String> {
    recent_paths(&database(&app)?)
}
fn recent_paths(db: &Connection) -> Result<Vec<String>, String> {
    let mut query = db
        .prepare("SELECT root FROM workspaces ORDER BY opened DESC, rowid DESC LIMIT 8")
        .map_err(err)?;
    let rows = query.query_map([], |r| r.get(0)).map_err(err)?;
    rows.collect::<Result<Vec<_>, _>>().map_err(err)
}

#[tauri::command]
pub async fn choose_folder(state: State<'_, Session>) -> Result<Option<String>, String> {
    let Some(file) = rfd::AsyncFileDialog::new().pick_folder().await else {
        return Ok(None);
    };
    let path = file.path().canonicalize().map_err(err)?;
    if !path.is_dir() || path.parent().is_none() {
        return Err("Choose a project directory".into());
    }
    *state.root.lock().map_err(err)? = Some(path.clone());
    Ok(Some(path.display().to_string()))
}

#[derive(Serialize)]
pub struct FileData {
    encoding: &'static str,
    path: String,
    text: String,
    raw: Option<String>,
}
#[derive(Serialize)]
pub struct Reference {
    path: String,
    line: usize,
    key: String,
}
#[derive(Default, Serialize)]
pub struct Snapshot {
    candidates: Vec<String>,
    files: Vec<FileData>,
    references: Vec<Reference>,
    warnings: Vec<String>,
    sources: usize,
}

#[tauri::command]
pub fn cancel(state: State<Session>) {
    state.cancelled.store(true, Ordering::Relaxed);
}

#[tauri::command]
pub async fn scan(
    app: tauri::AppHandle,
    state: State<'_, Session>,
    sources: bool,
    include: Vec<String>,
) -> Result<Snapshot, String> {
    let root = state.path()?;
    state.cancelled.store(false, Ordering::Relaxed);
    tauri::async_runtime::spawn_blocking(move || {
        let session = app.state::<Session>();
        let result = collect(&root, sources, &include, &session.cancelled, |index| {
            let _ = app.emit("scan-progress", index);
        })?;
        if root != session.path()? || session.cancelled.load(Ordering::Relaxed) {
            return Err("Scan cancelled".into());
        }
        *session.baseline.lock().map_err(err)? = result
            .files
            .iter()
            .map(|file| {
                (
                    root.join(&file.path),
                    (
                        file.raw.as_ref().unwrap_or(&file.text).clone(),
                        file.encoding,
                    ),
                )
            })
            .collect();
        database(&app)?
            .execute(
                "INSERT OR REPLACE INTO workspaces VALUES (?1, unixepoch())",
                [root.display().to_string()],
            )
            .map_err(err)?;
        Ok::<Snapshot, String>(result)
    })
    .await
    .map_err(err)?
}

fn qt_catalog(root: &Path, file: &Path, ext: &str) -> Result<bool, String> {
    if ext != "ts" {
        return Ok(false);
    }
    {
        if file.canonicalize().map_err(err)? != file || !file.starts_with(root) {
            return Err("Path changed during scan".into());
        }
        let mut prefix = [0u8; 1024];
        let n = fs::File::open(file)
            .map_err(err)?
            .read(&mut prefix)
            .map_err(err)?;
        let header = String::from_utf8_lossy(&prefix[..n]);
        let xml = header.trim_start_matches('\u{feff}').trim_start();
        Ok(
            (xml.starts_with("<?xml") || xml.starts_with("<TS") || xml.starts_with("<!DOCTYPE TS"))
                && xml.contains("<TS"),
        )
    }
}

fn file_kinds(ext: &str) -> (bool, bool, bool) {
    let script = matches!(ext, "js" | "mjs" | "cjs" | "ts");
    let dictionary = matches!(
        ext,
        "json"
            | "json5"
            | "jsonc"
            | "php"
            | "yaml"
            | "yml"
            | "strings"
            | "stringsdict"
            | "po"
            | "xml"
    );
    let standalone = matches!(
        ext,
        "csv" | "tsv" | "pot" | "resx" | "properties" | "xcstrings" | "xlf" | "xliff" | "arb"
    );
    (script, dictionary, standalone)
}

pub(crate) fn watch_candidate(root: &Path, file: &Path) -> Result<bool, String> {
    let path = file
        .strip_prefix(root)
        .map_err(err)?
        .to_string_lossy()
        .replace('\\', "/");
    let ext = file.extension().and_then(|e| e.to_str()).unwrap_or("");
    let (script, dictionary, standalone) = file_kinds(ext);
    Ok(
        standalone
            || qt_catalog(root, file, ext)?
            || ((script || dictionary) && locale_path(&path)),
    )
}

fn collect(
    root: &Path,
    sources: bool,
    include: &[String],
    stop: &AtomicBool,
    progress: impl Fn(usize),
) -> Result<Snapshot, String> {
    let mut out = Snapshot::default();
    let mut bytes = 0;
    let yaml_special = regex::Regex::new(r"(?m)(?:^|[\s,\[{])(?:!|[&*][^\s]+)").map_err(err)?;
    let walker = project_walk(root);
    for (index, entry) in walker.enumerate() {
        if stop.load(Ordering::Relaxed) {
            return Err("Scan cancelled".into());
        }
        if index % 64 == 0 {
            progress(index);
        }
        if index > 50000 {
            return Err("Select a smaller folder (50,000 paths maximum)".into());
        }
        let entry = entry.map_err(err)?;
        if !entry.file_type().is_some_and(|t| t.is_file()) {
            continue;
        }
        let file = entry.path();
        let ext = file.extension().and_then(|x| x.to_str()).unwrap_or("");
        let path = file
            .strip_prefix(root)
            .map_err(err)?
            .to_string_lossy()
            .replace('\\', "/");
        let explicit = include.contains(&path);
        let locale_hint = explicit || locale_path(&path);
        let qt = qt_catalog(root, file, ext)?;
        let (script, dictionary, independent) = file_kinds(ext);
        let standalone = qt || independent;
        // Expose unassigned paths without reading their contents as translations.
        if !standalone && !locale_hint && (script || dictionary) {
            out.candidates.push(path.clone());
        }
        let mut source = !standalone
            && ((script || ext == "php") && !locale_hint || matches!(ext, "jsx" | "tsx" | "vue"));
        if !(standalone || (locale_hint && (script || dictionary)) || source && sources) {
            continue;
        }
        if file.canonicalize().map_err(err)? != file || !file.starts_with(root) {
            return Err("Path changed during scan".into());
        }
        let mut data = Vec::new();
        fs::File::open(file)
            .map_err(err)?
            .take(2_097_153)
            .read_to_end(&mut data)
            .map_err(err)?;
        bytes += data.len();
        if bytes > 64 * 1024 * 1024 || out.files.len() >= 1000 {
            return Err("Scan size exceeded. Narrow the scope.".into());
        }
        if data.len() > 2_097_152 {
            out.warnings.push(format!("{path}: over 2 MiB"));
            continue;
        }
        let Ok((mut text, encoding)) = crate::encoding::decode(&data) else {
            out.warnings
                .push(format!("{path}: invalid UTF-8 or UTF-16"));
            continue;
        };
        // Locale-looking paths can also contain application code. Keep source
        // references available without making a script an editable file.
        if script && !qt && !explicit && locale_hint {
            let body = text.trim_start_matches('\u{feff}').trim_start();
            if !["export", "const ", "module.exports", "{", "//", "/*"]
                .iter()
                .any(|start| body.starts_with(start))
            {
                out.candidates.push(path.clone());
                if !sources {
                    continue;
                }
                source = true;
            }
        }
        if source {
            out.sources += 1;
            let refs = if ext == "vue" {
                crate::scanner::vue(&text)?
            } else {
                crate::scanner::references(ext, &text)?
            };
            for (line, key) in refs {
                if out.references.len() >= 50000 {
                    return Err("Too many references".into());
                }
                out.references.push(Reference {
                    path: path.clone(),
                    line,
                    key,
                });
            }
        } else {
            let raw = matches!(ext, "yaml" | "yml" | "json5").then(|| text.clone());
            if ext == "json5" {
                match json5::from_str::<serde_json::Value>(text.trim_start_matches('\u{feff}')) {
                    Ok(value) => text = value.to_string(),
                    Err(error) => {
                        out.warnings.push(format!("{path}: {error}"));
                        continue;
                    }
                }
            }
            if matches!(ext, "yaml" | "yml") {
                if yaml_special.is_match(&text) {
                    out.files.push(FileData {
                        path,
                        text,
                        encoding,
                        raw: None,
                    });
                    continue;
                }
                if text.contains('\0') {
                    out.warnings.push(format!("{path}: restricted YAML syntax"));
                    continue;
                }
                match serde_yaml_ng::from_str::<serde_yaml_ng::Value>(&text)
                    .map_err(err)
                    .and_then(|v| serde_json::to_string(&v).map_err(err))
                {
                    Ok(json) => text = json,
                    Err(e) => {
                        out.warnings.push(format!("{path}: {e}"));
                        continue;
                    }
                }
            }
            out.files.push(FileData {
                encoding,
                path,
                text,
                raw,
            });
        }
    }
    Ok(out)
}

pub(crate) fn locale_path(path: &str) -> bool {
    use std::sync::OnceLock;
    static LOCALE: OnceLock<Regex> = OnceLock::new();
    let path = path
        .trim_start_matches("src/")
        .trim_start_matches("lib/")
        .trim_start_matches("app/");
    if matches!(
        Path::new(path).file_stem().and_then(|s| s.to_str()),
        Some("src" | "app" | "lib" | "res")
    ) && !path.contains('/')
    {
        return false;
    }
    static PREFIX: OnceLock<Regex> = OnceLock::new();
    if PREFIX
        .get_or_init(|| {
            Regex::new(r"(^|/)[a-z]{2,3}([-_][A-Za-z0-9]{2,8})*\.[^/]+\.[^.]+$").unwrap()
        })
        .is_match(path)
        || path.contains(".lproj/")
    {
        return true;
    }
    LOCALE.get_or_init(|| Regex::new(r"(^|/|[._-])[a-z]{2,3}([-_][A-Za-z0-9]{1,8})*(/|\.[^.]+$)|(^|/)values(?:-[^/]+)?/[^/]+\.xml$|\.lproj/|/LC_MESSAGES/").unwrap()).is_match(path)
}

#[tauri::command]
pub async fn git_status(
    state: State<'_, Session>,
) -> Result<(String, Vec<(String, String)>), String> {
    let root = state.path()?;
    tauri::async_runtime::spawn_blocking(move || {
        if !root.join(".git").is_dir() || root.join(".git").is_symlink() {
            return Err("Select a repository root".to_string());
        }
        let repo = git2::Repository::open(&root).map_err(err)?;
        let branch = repo
            .head()
            .ok()
            .and_then(|h| h.shorthand().map(str::to_owned))
            .unwrap_or_default();
        let mut opts = git2::StatusOptions::new();
        opts.include_untracked(true)
            .recurse_untracked_dirs(true)
            .update_index(false);
        let statuses = repo.statuses(Some(&mut opts)).map_err(err)?;
        let changes: Vec<(String, String)> = statuses
            .iter()
            .filter_map(|s| Some((s.path()?.to_owned(), format!("{:?}", s.status()))))
            .collect();
        Ok((branch, changes))
    })
    .await
    .map_err(err)?
}

#[tauri::command]
pub async fn git_detail(state: State<'_, Session>) -> Result<(String, Vec<String>), String> {
    let root = state.path()?;
    tauri::async_runtime::spawn_blocking(move || {
        if !root.join(".git").is_dir() || root.join(".git").is_symlink() {
            return Err("Select repository root".to_owned());
        }
        let repo = git2::Repository::open(&root).map_err(err)?;
        let tree = repo.head().and_then(|h| h.peel_to_tree()).map_err(err)?;
        let mut opts = git2::DiffOptions::new();
        for ext in [
            "json",
            "jsonc",
            "json5",
            "yaml",
            "yml",
            "po",
            "pot",
            "php",
            "xml",
            "strings",
            "stringsdict",
            "arb",
            "properties",
            "resx",
            "xlf",
            "xliff",
            "xcstrings",
            "csv",
            "tsv",
        ] {
            opts.pathspec(format!("*.{ext}"));
        }
        let diff = repo
            .diff_tree_to_workdir_with_index(Some(&tree), Some(&mut opts))
            .map_err(err)?;
        let mut text = String::new();
        diff.print(git2::DiffFormat::Patch, |_, _, line| {
            if text.len() + line.content().len() > 524288 {
                return false;
            }
            if matches!(line.origin(), '+' | '-' | ' ') {
                text.push(line.origin())
            }
            text.push_str(&String::from_utf8_lossy(line.content()));
            true
        })
        .map_err(err)?;
        let mut walk = repo.revwalk().map_err(err)?;
        walk.push_head().map_err(err)?;
        let mut commits = Vec::new();
        for oid in walk.take(30) {
            let commit = repo.find_commit(oid.map_err(err)?).map_err(err)?;
            commits.push(format!(
                "{} {}",
                &commit.id().to_string()[..8],
                commit.summary().unwrap_or("")
            ));
        }
        Ok::<_, String>((text, commits))
    })
    .await
    .map_err(err)?
}

pub fn cli(args: &[String]) -> Result<i32, String> {
    let mode = args.first().ok_or("Expected scan or references")?;
    if !matches!(mode.as_str(), "scan" | "references") || args.len() != 2 {
        return Err("Usage: visual10n scan|references PROJECT_FOLDER".into());
    }
    let root = Path::new(&args[1]).canonicalize().map_err(err)?;
    if !root.is_dir() || root.parent().is_none() {
        return Err("Choose a project directory".into());
    }
    let snapshot = collect(
        &root,
        mode == "references",
        &[],
        &AtomicBool::new(false),
        |_| {},
    )?;
    let paths: Vec<_> = snapshot.files.iter().map(|file| &file.path).collect();
    println!(
        "{}",
        serde_json::json!({
            "files":paths,"candidates":snapshot.candidates,"sources":snapshot.sources,"references":snapshot.references,
            "warnings":snapshot.warnings
        })
    );
    Ok(if snapshot.warnings.is_empty() { 0 } else { 1 })
}

pub(crate) fn project_walk(root: &Path) -> ignore::Walk {
    WalkBuilder::new(root)
        .follow_links(false)
        .max_depth(Some(24))
        .require_git(false)
        .parents(false)
        .git_global(false)
        .filter_entry(|item| {
            !matches!(
                item.file_name().to_str(),
                Some("node_modules" | "vendor" | "dist" | "build" | "Pods" | "target" | "cache")
            )
        })
        .build()
}

#[cfg(test)]
mod scan_tests {
    use super::*;
    #[test]
    fn watch_matches_scan_and_respects_cancel() {
        let dir = tempfile::tempdir().unwrap();
        let root = dir.path().canonicalize().unwrap();
        for (name, data, watch) in [
            ("table.csv", "Key,en\nx,a", true),
            ("table.tsv", "Key\ten\nx\ta", true),
            ("app.js", "const a=t('one')", false),
            ("qt_ui.ts", "<TS></TS>", true),
            ("tr.stringsdict", "", true),
        ] {
            let file = root.join(name);
            fs::write(&file, data).unwrap();
            assert_eq!(watch_candidate(&root, &file).unwrap(), watch, "{name}");
        }
        let scan = collect(&root, true, &[], &AtomicBool::new(false), |_| {}).unwrap();
        assert_eq!(scan.sources, 1);
        assert_eq!(scan.references.len(), 1);
        assert!(collect(&root, true, &[], &AtomicBool::new(true), |_| {}).is_err());
    }

    #[test]
    fn legacy_recents_and_same_second_order() {
        let db = Connection::open_in_memory().unwrap();
        db.execute_batch("CREATE TABLE workspaces(root TEXT PRIMARY KEY,opened INTEGER NOT NULL);INSERT INTO workspaces VALUES('legacy',1)").unwrap();
        crate::migrations::migrate(&db).unwrap();
        assert_eq!(recent_paths(&db).unwrap(), ["legacy"]);
        for root in ["a", "b", "c", "d", "e", "f", "g", "h", "i", "b"] {
            db.execute("INSERT OR REPLACE INTO workspaces VALUES(?1,2)", [root])
                .unwrap();
        }
        assert_eq!(
            recent_paths(&db).unwrap(),
            ["b", "i", "h", "g", "f", "e", "d", "c"]
        );
    }
}
