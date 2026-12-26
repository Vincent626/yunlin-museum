CREATE TABLE IF NOT EXISTS counters (
  name TEXT PRIMARY KEY,
  val INTEGER NOT NULL DEFAULT 0
);

INSERT OR IGNORE INTO counters (name, val) VALUES ('pass_serial', 0);

CREATE TABLE IF NOT EXISTS users (
  line_id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL DEFAULT '',
  picture_url TEXT NOT NULL DEFAULT '',
  serial TEXT UNIQUE NOT NULL,
  card_json TEXT NOT NULL DEFAULT '{}',
  realms_json TEXT NOT NULL DEFAULT '{}',
  towns_json TEXT NOT NULL DEFAULT '{}',
  vouchers_json TEXT NOT NULL DEFAULT '{}',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
