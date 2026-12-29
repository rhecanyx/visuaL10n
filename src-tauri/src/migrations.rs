use rusqlite::Connection;

fn err(e: impl std::fmt::Display) -> String {
    e.to_string()
}

pub fn migrate(db: &Connection) -> Result<(), String> {
    let version: i32 = db
        .query_row("PRAGMA user_version", [], |row| row.get(0))
        .map_err(err)?;
    if version > 2 {
        return Err("Database requires a newer VisuaL10n".into());
    }
    if version == 2 {
        return Ok(());
    }
    let tx = db.unchecked_transaction().map_err(err)?;
    if version == 0 {
        tx.execute_batch(
            "CREATE TABLE IF NOT EXISTS workspaces(root TEXT PRIMARY KEY, opened INTEGER NOT NULL);
          CREATE TABLE IF NOT EXISTS journal(id INTEGER PRIMARY KEY, root TEXT, path TEXT,
            original TEXT, edited TEXT, status TEXT, created INTEGER DEFAULT (unixepoch()));
          CREATE TABLE IF NOT EXISTS resources(root TEXT PRIMARY KEY, payload TEXT NOT NULL);
          PRAGMA user_version=1;",
        )
        .map_err(err)?;
    }
    if version < 2 {
        tx.execute_batch(
            "ALTER TABLE journal ADD COLUMN encoding TEXT;
          PRAGMA user_version=2;",
        )
        .map_err(err)?;
    }
    tx.commit().map_err(err)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn new_database_can_reopen() {
        let db = Connection::open_in_memory().unwrap();
        migrate(&db).unwrap();
        migrate(&db).unwrap();
        assert_eq!(
            db.query_row("PRAGMA user_version", [], |r| r.get::<_, i32>(0))
                .unwrap(),
            2
        );
    }

    #[test]
    fn migration_preserves_history() {
        let db = Connection::open_in_memory().unwrap();
        db.execute_batch(
            "CREATE TABLE journal(id INTEGER PRIMARY KEY,original TEXT);
          INSERT INTO journal VALUES(1,'before'); PRAGMA user_version=1;",
        )
        .unwrap();
        migrate(&db).unwrap();
        let row: (String, Option<String>) = db
            .query_row("SELECT original,encoding FROM journal", [], |r| {
                Ok((r.get(0)?, r.get(1)?))
            })
            .unwrap();
        assert_eq!(row, ("before".into(), None));
    }

    #[test]
    fn never_downgrade() {
        let db = Connection::open_in_memory().unwrap();
        db.execute_batch("PRAGMA user_version=3").unwrap();
        assert!(migrate(&db).is_err());
        assert_eq!(
            db.query_row("PRAGMA user_version", [], |r| r.get::<_, i32>(0))
                .unwrap(),
            3
        );
    }

    #[test]
    fn locked_readonly_and_corrupt_database() {
        let dir = tempfile::tempdir().unwrap();
        let path = dir.path().join("db");
        let db = Connection::open(&path).unwrap();
        db.execute_batch("BEGIN EXCLUSIVE").unwrap();
        let next = Connection::open(&path).unwrap();
        next.busy_timeout(std::time::Duration::ZERO).unwrap();
        assert!(migrate(&next).is_err());
        db.execute_batch("ROLLBACK").unwrap();
        let readonly =
            Connection::open_with_flags(&path, rusqlite::OpenFlags::SQLITE_OPEN_READ_ONLY).unwrap();
        assert!(migrate(&readonly).is_err());
        migrate(&next).unwrap();
        let bad = dir.path().join("broken");
        std::fs::write(&bad, [42; 1024]).unwrap();
        assert!(migrate(&Connection::open(&bad).unwrap()).is_err());
        assert_eq!(std::fs::read(bad).unwrap(), [42; 1024]);
    }
}
