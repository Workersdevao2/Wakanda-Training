-- Academy Online: videos + member sessions
-- clients already has password_hash, account_status, last_login_at

CREATE TABLE IF NOT EXISTS academy_videos (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  title_en TEXT,
  description TEXT,
  description_en TEXT,
  cloudinary_public_id TEXT,
  cloudinary_url TEXT NOT NULL,
  thumbnail_url TEXT,
  sort_order INTEGER DEFAULT 0,
  published_at TEXT,
  created_at TEXT,
  updated_at TEXT,
  deleted_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_academy_videos_sort ON academy_videos(sort_order, published_at);
CREATE INDEX IF NOT EXISTS idx_academy_videos_deleted ON academy_videos(deleted_at);

CREATE TABLE IF NOT EXISTS member_sessions (
  token TEXT PRIMARY KEY,
  client_id TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_member_sessions_client ON member_sessions(client_id);
CREATE INDEX IF NOT EXISTS idx_member_sessions_expires ON member_sessions(expires_at);

CREATE INDEX IF NOT EXISTS idx_clients_email ON clients(email);
CREATE INDEX IF NOT EXISTS idx_clients_account_status ON clients(account_status);
