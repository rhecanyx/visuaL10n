use std::{
    fs,
    io::{Read, Write},
    path::Path,
};

fn err(e: impl std::fmt::Display) -> String {
    e.to_string()
}

pub fn snapshot(root: &Path, path: &Path) -> Result<(String, &'static str), String> {
    if !path.starts_with(root)
        || path.canonicalize().map_err(err)? != path
        || !path.is_file()
        || path.is_symlink()
    {
        return Err("File outside the selected folder or replaced".into());
    }
    let mut text = Vec::new();
    fs::File::open(path)
        .map_err(err)?
        .take(2097153)
        .read_to_end(&mut text)
        .map_err(err)?;
    if text.len() > 2097152 {
        return Err("Size limit exceeded".into());
    }
    crate::encoding::decode(&text)
}

pub fn replace(
    root: &Path,
    path: &Path,
    expected: &str,
    next: &str,
    expected_encoding: &str,
) -> Result<(), String> {
    let parent = path.parent().ok_or("No parent")?;
    let (original, encoding) = snapshot(root, path)?;
    if original != expected || encoding != expected_encoding {
        return Err("External change detected".into());
    }
    // Serialize cooperating writers across app and CLI processes. The final
    // snapshot check below also catches changes made before acquiring the lock.
    #[cfg(unix)]
    let _guard = {
        let guard = fs::File::open(path).map_err(err)?;
        guard
            .try_lock()
            .map_err(|e| format!("Cannot lock file for writing: {e}"))?;
        guard
    };
    let metadata = fs::metadata(path).map_err(err)?;
    #[cfg(unix)]
    if std::os::unix::fs::MetadataExt::nlink(&metadata) > 1 {
        return Err("Cannot replace a hard-linked file".into());
    }
    let permissions = metadata.permissions();
    if permissions.readonly() {
        return Err("File is read-only".into());
    }
    #[cfg(test)]
    tests::fail_at("create")?;
    let mut tmp = tempfile::NamedTempFile::new_in(parent).map_err(err)?;
    let output = crate::encoding::encode(next, encoding)?;
    if output.len() > 2097152 {
        return Err("Encoded file too large".into());
    }
    #[cfg(test)]
    tests::partial_write(&mut tmp, &output)?;
    tmp.write_all(&output).map_err(err)?;
    tmp.as_file().set_permissions(permissions).map_err(err)?;
    #[cfg(test)]
    tests::fail_at("flush")?;
    tmp.as_file().sync_all().map_err(err)?;
    if snapshot(root, path)? != (original, encoding) {
        return Err("File changed during review".into());
    }
    #[cfg(unix)]
    if std::os::unix::fs::MetadataExt::nlink(&fs::metadata(path).map_err(err)?) > 1 {
        return Err("Cannot replace a hard-linked file".into());
    }
    #[cfg(test)]
    tests::fail_at("rename")?;
    tmp.persist(path).map_err(err)?;
    #[cfg(unix)]
    fs::File::open(parent)
        .and_then(|f| f.sync_all())
        .map_err(err)?;
    let (after, format) = snapshot(root, path)?;
    if after != next || format != encoding {
        return Err("Check recovery journal".into());
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn round_trip_and_conflict() {
        let dir = tempfile::tempdir().unwrap();
        let root = dir.path().canonicalize().unwrap();
        let file = root.join("tr.strings");
        let original = "\u{feff}Aç\r\n";
        let edited = "\u{feff}Kapat\r\n";
        let bytes = crate::encoding::encode(original, "utf-16le").unwrap();
        fs::write(&file, &bytes).unwrap();
        assert!(replace(&root, &file, original, edited, "utf-16be").is_err());
        assert_eq!(fs::read(&file).unwrap(), bytes);
        replace(&root, &file, original, edited, "utf-16le").unwrap();
        assert!(replace(&root, &file, original, "stale", "utf-16le").is_err());
        assert_eq!(
            snapshot(&root, &file).unwrap(),
            (edited.to_string(), "utf-16le")
        );
        replace(&root, &file, edited, original, "utf-16le").unwrap();
        assert_eq!(fs::read(&file).unwrap(), bytes);
    }

    #[cfg(unix)]
    #[test]
    fn rejects_symlink_and_outside_path() {
        let dir = tempfile::tempdir().unwrap();
        let parent = dir.path().canonicalize().unwrap();
        let root = parent.join("workspace");
        fs::create_dir(&root).unwrap();
        let outside = parent.join("outside");
        fs::write(&outside, "original").unwrap();
        let file = root.join("tr.json");
        std::os::unix::fs::symlink(&outside, &file).unwrap();
        for path in [&file, &outside] {
            assert!(replace(&root, path, "original", "changed", "utf-8").is_err());
        }
        assert_eq!(fs::read_to_string(outside).unwrap(), "original");
    }

    #[cfg(unix)]
    #[test]
    fn protected_paths_stay_intact() {
        use std::os::unix::fs::{symlink, PermissionsExt};
        let dir = tempfile::tempdir().unwrap();
        let root = dir.path().canonicalize().unwrap();
        let path = root.join("en.json");
        fs::write(&path, "old").unwrap();
        let (_, encoding) = snapshot(&root, &path).unwrap();
        let check =
            |target: &Path| assert!(replace(&root, target, "old", "new", encoding).is_err());
        let alias = root.join("alias.json");
        symlink(&path, &alias).unwrap();
        check(&alias);
        fs::set_permissions(&path, fs::Permissions::from_mode(0o444)).unwrap();
        check(&path);
        fs::set_permissions(&path, fs::Permissions::from_mode(0o644)).unwrap();
        fs::hard_link(&path, root.join("linked.json")).unwrap();
        check(&path);
        assert_eq!(fs::read_to_string(path).unwrap(), "old");
    }

    thread_local! {static FAIL:std::cell::Cell<&'static str>=const {std::cell::Cell::new("")};}
    pub(super) fn partial_write(
        tmp: &mut tempfile::NamedTempFile,
        bytes: &[u8],
    ) -> Result<(), String> {
        if FAIL.get() == "space" {
            tmp.write_all(&bytes[..bytes.len() / 2]).map_err(err)?;
            return Err(err(std::io::Error::from(std::io::ErrorKind::StorageFull)));
        }
        Ok(())
    }
    pub(super) fn fail_at(operation: &str) -> Result<(), String> {
        if FAIL.get() == operation {
            return Err(format!("test failure at {operation}"));
        }
        Ok(())
    }
    #[test]
    fn failed_replacement_leaves_original_and_no_temp_file() {
        let dir = tempfile::tempdir().unwrap();
        let root = dir.path().canonicalize().unwrap();
        let file = root.join("en.json");
        fs::write(&file, "old").unwrap();
        for stage in ["create", "space", "flush", "rename"] {
            FAIL.set(stage);
            let error = replace(&root, &file, "old", "new", "utf-8").unwrap_err();
            FAIL.set("");
            if stage == "space" {
                assert_eq!(
                    error,
                    err(std::io::Error::from(std::io::ErrorKind::StorageFull))
                )
            } else {
                assert_eq!(error, format!("test failure at {stage}"));
            }
            assert_eq!(fs::read_to_string(&file).unwrap(), "old");
            assert_eq!(fs::read_dir(&root).unwrap().count(), 1);
        }
    }

    #[cfg(unix)]
    #[test]
    fn competing_writers_cannot_both_accept_one_snapshot() {
        let dir = tempfile::tempdir().unwrap();
        let root = dir.path().canonicalize().unwrap();
        let file = root.join("tr.json");
        fs::write(&file, "old").unwrap();
        let gate = std::sync::Barrier::new(8);
        std::thread::scope(|scope| {
            let threads: Vec<_> = (0..8)
                .map(|i| {
                    let next = format!("writer-{i}");
                    let (gate, file, root) = (&gate, &file, &root);
                    scope.spawn(move || {
                        gate.wait();
                        replace(root, file, "old", &next, "utf-8")
                            .ok()
                            .map(|()| next)
                    })
                })
                .collect();
            let winners: Vec<_> = threads
                .into_iter()
                .filter_map(|t| t.join().unwrap())
                .collect();
            assert_eq!(winners, [fs::read_to_string(&file).unwrap()]);
        });
    }
}
