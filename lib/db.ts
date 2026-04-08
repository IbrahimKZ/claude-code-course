import { Database, constants } from 'bun:sqlite';
import { mkdirSync } from 'fs';
import { dirname } from 'path';

const dbPath = process.env.DB_PATH || 'data/app.db';

mkdirSync(dirname(dbPath), { recursive: true });

export const db = new Database(dbPath);

db.exec('PRAGMA journal_mode=WAL');
// On macOS, Apple's SQLite keeps WAL sidecar files (-wal, -shm) alive after close.
// Disabling WAL persistence ensures they are cleaned up on all platforms.
db.fileControl(constants.SQLITE_FCNTL_PERSIST_WAL, 0);

db.exec(`
  CREATE TABLE IF NOT EXISTS notes (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES user(id),
    title TEXT,
    content JSON NOT NULL,
    is_public INTEGER NOT NULL DEFAULT 0,
    public_token TEXT UNIQUE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE INDEX IF NOT EXISTS idx_notes_user_id ON notes(user_id);
  CREATE INDEX IF NOT EXISTS idx_notes_public_token ON notes(public_token);
`);
