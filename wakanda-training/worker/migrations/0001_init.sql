-- Wakanda Training operational data (clients + trainings)
-- Catalog stays on Cloudinary; inbox/submissions stay on KV for this phase.

CREATE TABLE IF NOT EXISTS clients (
  id TEXT PRIMARY KEY,
  member_number INTEGER,
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  area TEXT,
  age REAL,
  schedule TEXT,
  has_card TEXT,
  plan_id TEXT,
  plan_name TEXT,
  price REAL,
  billing_cycle TEXT,
  plan_start TEXT,
  plan_end TEXT,
  membership_status TEXT,
  billing_status TEXT,
  last_payment_at TEXT,
  payments_json TEXT,
  notes TEXT,
  emergency_name TEXT,
  emergency_phone TEXT,
  from_import INTEGER DEFAULT 0,
  from_submission TEXT,
  created_at TEXT,
  updated_at TEXT,
  -- Wakanda domain
  tipo TEXT,
  modalidade TEXT,
  pack TEXT,
  classes_total INTEGER,
  classes_used INTEGER DEFAULT 0,
  taxa_paga INTEGER DEFAULT 0,
  -- Portal / docs (same shape as Búzios for parity)
  password_hash TEXT,
  photo_url TEXT,
  documents_json TEXT,
  account_status TEXT,
  last_login_at TEXT,
  -- Trash
  deleted_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_clients_phone ON clients(phone);
CREATE INDEX IF NOT EXISTS idx_clients_status ON clients(membership_status);
CREATE INDEX IF NOT EXISTS idx_clients_plan_end ON clients(plan_end);
CREATE INDEX IF NOT EXISTS idx_clients_member_number ON clients(member_number);
CREATE INDEX IF NOT EXISTS idx_clients_deleted ON clients(deleted_at);
CREATE INDEX IF NOT EXISTS idx_clients_member_name ON clients(member_number, name);

CREATE TABLE IF NOT EXISTS trainings (
  id TEXT PRIMARY KEY,
  client_id TEXT NOT NULL,
  trained_at TEXT NOT NULL,
  trained_date TEXT NOT NULL,
  recorded_by TEXT,
  note TEXT,
  created_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_trainings_client ON trainings(client_id);
CREATE INDEX IF NOT EXISTS idx_trainings_date ON trainings(trained_date);
CREATE INDEX IF NOT EXISTS idx_trainings_client_date ON trainings(client_id, trained_date);

CREATE TABLE IF NOT EXISTS training_sheets (
  client_id TEXT PRIMARY KEY,
  data_json TEXT NOT NULL DEFAULT '{}',
  updated_at TEXT,
  updated_by TEXT
);

CREATE INDEX IF NOT EXISTS idx_training_sheets_updated ON training_sheets(updated_at);

CREATE TABLE IF NOT EXISTS audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at TEXT NOT NULL,
  action TEXT,
  entity TEXT,
  entity_id TEXT,
  detail TEXT
);

CREATE INDEX IF NOT EXISTS idx_audit_entity_id ON audit_log(entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_id_desc ON audit_log(id DESC);

CREATE TABLE IF NOT EXISTS admin_settings (
  key TEXT PRIMARY KEY,
  value TEXT
);

INSERT OR IGNORE INTO admin_settings (key, value) VALUES ('auth_epoch', '1');
