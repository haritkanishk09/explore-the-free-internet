-- ============================================================================
-- Explore The Free Internet — Manual Admin Overrides & 5-Report Threshold DB
-- (Pure manual control — NO automatic cron link checker!)
-- ============================================================================

CREATE TABLE IF NOT EXISTS overrides (
  orig_hash    TEXT PRIMARY KEY,
  orig_url     TEXT NOT NULL,
  category     TEXT NOT NULL,
  action       TEXT NOT NULL CHECK (action IN ('edit', 'add', 'hide')),
  title        TEXT,
  url          TEXT,
  description  TEXT,
  updated_at   INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_overrides_category
  ON overrides (category, action);

CREATE TABLE IF NOT EXISTS reports (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  url_hash       TEXT NOT NULL,
  reporter_hash  TEXT NOT NULL,
  url            TEXT NOT NULL,
  title          TEXT NOT NULL,
  category       TEXT NOT NULL,
  reason         TEXT NOT NULL,
  note           TEXT,
  created_at     INTEGER NOT NULL,
  UNIQUE(url_hash, reporter_hash)
);

CREATE INDEX IF NOT EXISTS idx_reports_url_hash
  ON reports (url_hash);
