-- KV → D1 cutover: submissions inbox, SOS donations, catalog cache
-- Apply: npx wrangler d1 migrations apply wakanda-db --remote

-- Submissions (Inbox) — soft-delete via deleted_at
CREATE TABLE IF NOT EXISTS submissions (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  created_at TEXT NOT NULL,
  handled INTEGER NOT NULL DEFAULT 0,
  handled_at TEXT,
  fields_json TEXT NOT NULL DEFAULT '{}',
  message TEXT,
  page TEXT,
  ua TEXT,
  deleted_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_submissions_handled_created ON submissions(handled, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_submissions_type_created ON submissions(type, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_submissions_deleted ON submissions(deleted_at);

-- SOS normalized (single meta row + donations list)
CREATE TABLE IF NOT EXISTS sos_meta (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  goal REAL NOT NULL,
  manual_raised REAL,
  updated_at TEXT
);

CREATE TABLE IF NOT EXISTS sos_donations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  amount REAL NOT NULL,
  where_text TEXT,
  date_text TEXT,
  level TEXT,
  anonymous INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER DEFAULT 0,
  created_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_sos_donations_amount ON sos_donations(amount DESC);

-- Catalog cache (replaces KV catalog_latest; Cloudinary remains the public publish target)
CREATE TABLE IF NOT EXISTS catalog_cache (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  payload TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
