# HANDOFF — KV → D1 full cutover (Wakanda Training)

**Status:** Code cutover implemented (2026-12-14). Remaining: apply migration remote → optional migrate-kv with temporary KV binding → deploy without KV → smoke tests → **delete this file**.

**Goal:** Remove Cloudflare KV entirely. All durable Worker data lives in D1 `wakanda-db`. Prefer D1; do what is best operationally.

**When this work is finished:** Delete this file (or empty it to a one-line “done” note). Do not leave a permanent dual-source-of-truth doc.

---

## Owner decisions (locked)

| # | Topic | Decision |
|---|--------|----------|
| 1 | Existing KV data | **Migrate** production `sub_*`, SOS payload, and any leftover `mem_*` into D1 once, then drop KV. Not a clean empty cutover. |
| 2 | Catalog | Owner said “just want D1”. **Best practice chosen:** keep publishing `catalog.json` to **Cloudinary** (CDN / public artifact), store the **latest JSON in D1** as the fresh cache that `GET /catalog` serves. Do **not** keep a KV cache. |
| 3 | SOS model | **B — normalized:** `sos_donations` table + meta (goal, manual_raised) in settings or a small meta table. |
| 4 | Submissions filters | Keep: open / handled / all; client still filters Doações by `type`. |
| 4b | Submission delete | **Soft-delete** (`deleted_at`), not hard-only. List endpoints exclude soft-deleted by default. |
| 5 | Deploy / ops | Do what is best: schema migration → one-shot data migrate → deploy Worker without KV binding → verify → unbind/delete KV namespace when safe. |

---

## Current architecture (before cutover)

### Bindings (`worker/wrangler.toml`)

- **KV** `SUBMISSIONS` — id `8c1cb8293aae4fc6bb0cb5e5d11e08e1`
- **D1** `DB` — database `wakanda-db`, id `749f58e8-f40b-41c2-a4f0-40ed9cfe1d0e`, migrations in `worker/migrations/`

### Already on D1 (`0001_init.sql`)

- `clients`, `trainings`, `training_sheets`, `audit_log`, `admin_settings`

### Still on KV

| Key / prefix | Purpose |
|--------------|---------|
| `sub_*` | Form submissions / admin Inbox |
| `catalog_latest` | Fresh catalog JSON for `GET /catalog` |
| `sos_donations_latest` | SOS goal + donations list JSON |
| `mem_*` | Legacy members (admin prefers D1 via `/admin/data`; writes may still hit KV) |

### Worker entry

- File: `worker/src/index.js` (~1391 lines)
- Live base (client): `https://wakanda-publish.workersdevao.workers.dev`
- Admin clients: `js/admin.js` (`API_BASE`, `ADMIN_DATA_URL`, `CATALOG_API`, `SOS_DONATIONS_URL`)
- Public catalog/forms: `js/main.js`

### Key endpoints today

| Method | Path | Store |
|--------|------|--------|
| POST | `/submit` | KV |
| GET | `/submissions` | KV |
| POST | `/submissions/status` | KV |
| POST | `/submissions/delete` | KV |
| GET | `/catalog` | KV → Cloudinary fallback |
| POST | `/publish` | Cloudinary + KV write-through |
| GET/POST | `/sos-donations` | KV |
| POST | `/admin/data` | D1 (clients/trainings) |
| GET/POST | `/members` | Prefer D1 list; **save/delete still KV** |

---

## Target architecture (after cutover)

- **Only binding for data:** D1 `DB`
- **Remove:** `[[kv_namespaces]]` from `wrangler.toml` and all `env.SUBMISSIONS` usage
- **API paths unchanged** where possible so `admin.js` / `main.js` need minimal diffs
- Legacy KV member write paths removed; members/clients only via D1

### New / extended schema (`0002_kv_to_d1.sql`)

```sql
-- Submissions (Inbox)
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

-- SOS normalized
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

-- Catalog cache (replaces KV catalog_latest)
CREATE TABLE IF NOT EXISTS catalog_cache (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  payload TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

Notes:

- Column `where_text` / `date_text` avoid SQL reserved-word pain for SOS `where` / `date` fields; map to JSON keys `where` / `date` in API responses.
- `sos_meta.id = 1` and `catalog_cache.id = 1` enforce single-row tables.
- Soft-delete on submissions: set `deleted_at`; list filters `WHERE deleted_at IS NULL`.

### Optional: one-shot migrate route

Temporary admin-only action (password) e.g. `POST /admin/migrate-kv` **or** a local script using wrangler + KV export, that:

1. Lists KV `sub_*` → INSERT into `submissions`
2. Reads `sos_donations_latest` → upsert `sos_meta` + `sos_donations`
3. Reads `catalog_latest` → upsert `catalog_cache`
4. Optionally maps leftover `mem_*` into `clients` if not already in D1 (dedupe by phone/id)

Remove the migrate route after successful production run.

If KV is already empty or inaccessible, seed SOS from existing `SOS_SEED` in Worker code into D1 on first GET (same as today).

---

## Implementation checklist (minimal diffs)

### 1. Schema

- [ ] Add `worker/migrations/0002_kv_to_d1.sql` as above
- [ ] `npx wrangler d1 migrations apply wakanda-db --remote` (and local if used)

### 2. Worker `worker/src/index.js`

- [ ] `handleSubmit` → INSERT D1 `submissions`
- [ ] `handleListSubmissions` → SELECT with filter open/handled/all, exclude `deleted_at`
- [ ] `handleStatus` → UPDATE handled / handled_at
- [ ] `handleDeleteSubmission` → soft-delete (`deleted_at = now`)
- [ ] `handleGetCatalog` → read `catalog_cache`; fallback Cloudinary; optionally backfill D1
- [ ] `handlePublish` → Cloudinary upload + UPSERT `catalog_cache` (no KV)
- [ ] `handleGetSosDonations` / `handleSaveSosDonations` → `sos_meta` + `sos_donations`; response JSON shape **unchanged** for public page (`goal`, `manualRaised`, `donations[]`, `updatedAt`)
- [ ] Remove `handleListMembers` / `handleSaveMember` / `handleDeleteMember` KV implementations; `GET /members` D1-only or deprecate
- [ ] Health: `{ d1: !!env.DB }` only (drop `kv`)
- [ ] File header comment: drop KV references

### 3. Config / docs

- [ ] `wrangler.toml`: remove `[[kv_namespaces]]` block
- [ ] `worker/README.md`, `BLUEPRINT.md`, root `README.md`: state D1-only; remove KV setup
- [ ] Do **not** commit secrets

### 4. Client (minimal)

- [ ] `js/admin.js`: remove fallbacks that POST/GET legacy `/members` when D1 fails for “not configured”; keep `/admin/data`
- [ ] Update comments “KV-backed” → “Worker / D1”
- [ ] `js/main.js`: catalog still hits `WT_CATALOG_API` (`/catalog`); no store change required if API contract holds
- [ ] Auth still uses `/submissions?password=` or prefer a thin `/admin/data` `auth` action if already present

### 5. Cutover ops (production)

1. Deploy migration `0002` to remote D1  
2. Deploy Worker **still with KV binding** if migrate route needs KV, run migrate once  
3. Verify rows in D1  
4. Deploy Worker **without** KV binding  
5. Smoke test (below)  
6. Delete or unbind KV namespace in Cloudflare dashboard when confirmed  
7. **Delete this HANDOFF file**

### Smoke tests (acceptance)

- [ ] Public form submit (inscrição / contacto / doacao) → appears in admin Inbox  
- [ ] Mark handled / soft-delete submission  
- [ ] Publish catalog → `GET /catalog` returns new payload within seconds  
- [ ] Public shop loads products from `/catalog`  
- [ ] SOS page loads donations + progress; admin save SOS updates public list  
- [ ] Clients + trainings still work via `/admin/data`  
- [ ] `GET /health` shows `d1: true`, no dependency on KV  
- [ ] Worker with KV binding removed does not 503 on submit/catalog/sos  

---

## Files to touch (expected)

| Path | Change |
|------|--------|
| `worker/migrations/0002_kv_to_d1.sql` | **New** |
| `worker/src/index.js` | Rewrite KV handlers → D1; remove KV |
| `worker/wrangler.toml` | Remove KV namespace |
| `worker/README.md` | D1-only docs |
| `BLUEPRINT.md` | D1-only data layer |
| `README.md` | Brief note if it mentions KV |
| `js/admin.js` | Drop legacy members KV fallback; comment fixes |
| `js/main.js` | Comment-only if needed |
| `HANDOFF-D1-MIGRATION.md` | **This file — delete when done** |

**Do not** refactor unrelated admin UI, CSS, or Cloudinary client upload flow.

---

## Security / Cloudflare constraints

- No secrets in client bundles or git
- Admin mutations still require `ADMIN_PASSWORD`
- Soft-deleted submissions must not leak on public endpoints (there are none for list)
- D1 edge limits: batch inserts on migrate; list submissions still capped (~200) like today
- Static site remains static; only Worker is dynamic

---

## Least confident / risks

1. **Production KV contents unknown in this workspace** — migrate must run against live KV or accept empty + SOS seed.  
2. **Admin still has dual path for members save** — must be forced to D1 only or converts may write only KV.  
3. **Catalog size** — full JSON in one D1 TEXT row is fine for this catalog; watch size if media metadata grows huge.  
4. **SOS response compatibility** — public `sos.html` / admin expect exact field names (`where`, `date`, `manualRaised`).

---

## Style rules for the implementing agent

Principal Full-Stack / Cloudflare static + Worker:

1. Clarify remaining unknowns only if blocked.  
2. Minimal diffs only.  
3. No Node-only APIs in Worker.  
4. Self-audit paths, CORS, and D1 `prepare`/`bind`.  
5. After finish: delete this handoff file.

**Product preference:** D1 dominant / D1 only. No KV.

---

## Progress log

| Date | Note |
|------|------|
| 2026-12-14 | Decisions locked; handoff written; implementation not started. |

*(Append rows as work proceeds.)*
