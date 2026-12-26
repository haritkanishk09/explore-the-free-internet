-- ============================================================================
-- Explore The Free Internet — Cloudflare D1 Link Health Schema
-- ============================================================================

CREATE TABLE IF NOT EXISTS links (
  url_hash     TEXT PRIMARY KEY,
  url          TEXT NOT NULL UNIQUE,
  domain       TEXT NOT NULL,
  category     TEXT NOT NULL,
  title        TEXT NOT NULL,
  status       TEXT NOT NULL DEFAULT 'unchecked'
               CHECK (status IN ('online', 'blocked', 'dead', 'tor', 'unchecked')),
  http_code    INTEGER,
  latency_ms   INTEGER,
  fail_count   INTEGER NOT NULL DEFAULT 0,
  last_error   TEXT,
  last_checked INTEGER NOT NULL DEFAULT 0,
  created_at   INTEGER NOT NULL
);

-- Covers Cron batch selection (always grabs oldest non-tor links with minimal row scans)
CREATE INDEX IF NOT EXISTS idx_links_cron
  ON links (status, last_checked);

CREATE INDEX IF NOT EXISTS idx_links_oldest
  ON links (last_checked ASC);

-- Covers per-category status API & summary counts
CREATE INDEX IF NOT EXISTS idx_links_category_status
  ON links (category, status);

CREATE TABLE IF NOT EXISTS check_runs (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  ran_at      INTEGER NOT NULL,
  checked     INTEGER NOT NULL,
  online      INTEGER NOT NULL,
  blocked     INTEGER NOT NULL,
  dead        INTEGER NOT NULL,
  duration_ms INTEGER NOT NULL
);
