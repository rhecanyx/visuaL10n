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
    let permissions = fs::metadata(path).map_err(err)?.permissions();
    if permissions.readonly() {
        return Err("File is read-only".into());
    }
    let mut tmp = tempfile::NamedTempFile::new_in(parent).map_err(err)?;
    let output = crate::encoding::encode(next, encoding)?;
    if output.len() > 2097152 {
        return Err("Encoded file too large".into());
    }
    tmp.write_all(&output).map_err(err)?;
    tmp.as_file().set_permissions(permissions).map_err(err)?;
    tmp.as_file().sync_all().map_err(err)?;
    if snapshot(root, path)? != (original, encoding) {
        return Err("File changed during review".into());
    }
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
}
