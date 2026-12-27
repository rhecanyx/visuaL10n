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
    if version == 0 {
        db.execute_batch(
            "BEGIN IMMEDIATE;
          CREATE TABLE IF NOT EXISTS workspaces(root TEXT PRIMARY KEY, opened INTEGER NOT NULL);
          CREATE TABLE IF NOT EXISTS journal(id INTEGER PRIMARY KEY, root TEXT, path TEXT,
            original TEXT, edited TEXT, status TEXT, created INTEGER DEFAULT (unixepoch()));
          CREATE TABLE IF NOT EXISTS resources(root TEXT PRIMARY KEY, payload TEXT NOT NULL);
          PRAGMA user_version=1;
          COMMIT;",
        )
        .map_err(err)?;
    }
    if version < 2 {
        db.execute_batch(
            "BEGIN IMMEDIATE;
          ALTER TABLE journal ADD COLUMN encoding TEXT;
          PRAGMA user_version=2;
          COMMIT;",
        )
        .map_err(err)?;
    }
    Ok(())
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
}
