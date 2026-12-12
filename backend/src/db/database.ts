import Database from 'better-sqlite3';

export type Db = Database.Database;

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin'))
);

CREATE TABLE IF NOT EXISTS events (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  code            TEXT NOT NULL,
  name            TEXT NOT NULL,
  venue           TEXT NOT NULL,
  category        TEXT NOT NULL,
  starts_at       TEXT NOT NULL,               -- ISO 8601 UTC, so text order is time order
  price_paise     INTEGER NOT NULL CHECK (price_paise >= 0),
  seats_available INTEGER NOT NULL CHECK (seats_available >= 0),
  deleted_at      TEXT                         -- soft delete keeps booking history intact
);

CREATE UNIQUE INDEX IF NOT EXISTS events_live_code ON events (code) WHERE deleted_at IS NULL;
`;

/** Opens (creating if necessary) the SQLite database at `path` and applies the schema. */
export function openDatabase(path: string): Db {
  const db = new Database(path);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.exec(SCHEMA);
  return db;
}
