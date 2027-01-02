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

CREATE TABLE IF NOT EXISTS blessings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  text TEXT NOT NULL,
  author TEXT NOT NULL DEFAULT '雲林旅人',
  town TEXT NOT NULL DEFAULT '',
  likes INTEGER NOT NULL DEFAULT 0,
  pos_x REAL NOT NULL DEFAULT -1,
  pos_y REAL NOT NULL DEFAULT -1,
  tilt REAL NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_blessings_created ON blessings (created_at DESC, id DESC);

CREATE TABLE IF NOT EXISTS issue_votes (
  issue_id TEXT PRIMARY KEY,
  count INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS pass_images (
  id TEXT PRIMARY KEY,
  mime TEXT NOT NULL DEFAULT 'image/jpeg',
  data TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS spot_applications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  town_id TEXT NOT NULL,
  name TEXT NOT NULL,
  address TEXT NOT NULL DEFAULT '',
  hours TEXT NOT NULL DEFAULT '',
  perk TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  contact TEXT NOT NULL DEFAULT '',
  civic_tag INTEGER NOT NULL DEFAULT 0,
  lat REAL,
  lng REAL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_spot_status ON spot_applications (status, created_at DESC);

CREATE TABLE IF NOT EXISTS map_spots (
  id TEXT PRIMARY KEY,
  town_id TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'shop',
  symbol TEXT NOT NULL DEFAULT '？',
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  walk TEXT NOT NULL DEFAULT '',
  hours TEXT NOT NULL DEFAULT '',
  perk TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  lat REAL NOT NULL,
  lng REAL NOT NULL,
  is_hidden INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_map_spots_town ON map_spots (town_id, is_hidden);

-- TDX 交通快照（functions/api/transit.js 共用；'quota:%' 列為每分鐘呼叫額度）
CREATE TABLE IF NOT EXISTS transit_snapshots (
  key TEXT PRIMARY KEY,
  data TEXT,
  fetched_at INTEGER NOT NULL DEFAULT 0,
  lease_until INTEGER NOT NULL DEFAULT 0
);

-- 公開寫入 API 的次數限制（key 為功能與 IP 雜湊，不存 IP；functions/api/_lib/rateLimit.js）
CREATE TABLE IF NOT EXISTS rate_limits (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  reset_at INTEGER NOT NULL
);

-- LINE 用戶當日應援陣營（functions/api/realm-battle.js；隔天的資料會清除）
CREATE TABLE IF NOT EXISTS battle_factions (
  line_id TEXT NOT NULL,
  battle_date TEXT NOT NULL,
  realm_id TEXT NOT NULL,
  PRIMARY KEY (line_id, battle_date)
);

-- 每日各管道造訪次數（functions/api/visit.js；不含訪客識別資料）
CREATE TABLE IF NOT EXISTS visit_sources (
  visit_date TEXT NOT NULL,
  source TEXT NOT NULL,
  visits INTEGER NOT NULL DEFAULT 0,
  new_visitors INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (visit_date, source)
);
