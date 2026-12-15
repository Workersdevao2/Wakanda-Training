# HANDOFF — Member Portal / Academia Online (Área do Membro)

**Last updated:** 2026-12-15  
**Status:** v1 implemented in repo — apply D1 migration + deploy Worker + publish static site  
**Goal:** Gated online daily-training experience while the physical gym is offline after the fire (Dec–Jan programme).

---

## Locked product decisions

| Item | Decision |
|------|----------|
| Experience | Full client panel (Búzios-style), not a single locked page |
| URLs | `/conta` (login + create account) → `/membro` (panel) |
| Panel sections v1 | **Treino** · **Plano** · **Minha conta** · **Sair** |
| Auth | Member creates account with **email already in `clients`** + password → auto-activate |
| Activation | Auto `account_status = 'active'` if client exists and is not deleted/suspended |
| New people | Must submit enrollment form first → staff creates client → then they can register |
| Videos | Cloudinary video files · staff-managed in admin · **only logged-in members** can list/play |
| Video content at launch | Empty list OK — staff add later |
| Visual | Wakanda black/gold (not Búzios white) |
| i18n | Bilingual (pt/en) via existing `js/i18n.js` |
| Enrollment | Simplify `inscricao.html` + intent “Quero acesso ao Treino Online” |
| Homepage | Flyer added as **extra hero slide** (does not replace existing media) |
| Paid members | Free for online period (per plan they had before the fire) |

### Explicitly deferred
- Payments / renewal flow
- Training history inside the panel
- Lives calendar / push

### Change password
- `POST /member/change-password` — Bearer + `{ currentPassword, newPassword }` (min 6)
- UI: Minha conta — current / new / confirm with Mostrar toggles

### Signed play URLs (member)
- `GET /member/videos` returns `playUrl` + `expiresAt` only (no permanent `cloudinaryUrl` / public_id to the client)
- TTL **2 hours**; `GET /member/video-url?id=` refreshes one URL
- With secret `CLOUDINARY_AUTH_TOKEN_KEY` (hex from Cloudinary Console → Settings → Security → Auth token): appends `__cld_token__`
- Without that secret, list is still session-gated; set the key + enable token validation in Cloudinary for CDN enforcement
- Staff still upload once; signing is Worker-side only

### Academy upload (staff)
- Admin → **Academy** → **+ Vídeo** → **Carregar vídeo** (unsigned preset `forever_unsigned` → `/video/upload`, folder `wakanda-training/academy`)
- Optional member-visible **Descrição PT/EN**; optional **thumbnail** (manual image upload or URL)
- URL field remains as fallback if upload fails or staff pastes an existing Cloudinary URL
- Soft max ~100 MB; Cloudinary preset must allow **Video**

---

## Architecture (existing foundation)

| Layer | Tech |
|-------|------|
| Public site | Static HTML/CSS/JS on Cloudflare Pages |
| Worker | `wakanda-publish` → `https://wakanda-publish.workersdevao.workers.dev` |
| DB | D1 `wakanda-db` (`749f58e8-f40b-41c2-a4f0-40ed9cfe1d0e`) |
| Media | Cloudinary cloud `qcyzyqdm`, unsigned preset `forever_unsigned` |
| Admin | `/admin.html` + `POST /admin/data` (password) |

### Clients table (already ready for portal)

`clients` already has:
- `password_hash TEXT`
- `account_status TEXT`
- `last_login_at TEXT`
- `deleted_at TEXT`
- `photo_url`, `plan_*`, membership fields

**Do not invent a second user system.** One row per member in `clients`.

### New tables (migration `0003_academy_videos.sql`)

```sql
academy_videos (
  id, title, title_en, description, description_en,
  cloudinary_public_id, cloudinary_url, thumbnail_url,
  sort_order, published_at, created_at, updated_at, deleted_at
)

member_sessions (
  token TEXT PRIMARY KEY,
  client_id TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT
)
```

---

## API contracts (Worker)

Base: `https://wakanda-publish.workersdevao.workers.dev`

### Public member endpoints (no admin password)

| Method | Path | Body / headers | Behaviour |
|--------|------|----------------|-----------|
| POST | `/member/register` | `{ email, password }` | Email must exist in `clients`, not deleted/suspended. Sets `password_hash`, `account_status='active'`. |
| POST | `/member/login` | `{ email, password }` | Verifies hash → creates session token (TTL ~7–14 days) → updates `last_login_at`. Returns `{ token, member }`. |
| GET | `/member/me` | `Authorization: Bearer <token>` | Validates session → safe profile (no hash). |
| GET | `/member/videos` | `Authorization: Bearer <token>` | **Requires valid session.** Returns published videos ordered by `sort_order` / date. |
| POST | `/member/logout` | `Authorization: Bearer <token>` | Deletes session row. |

Errors:
- Unknown email / wrong password → generic message (no email enumeration beyond “email not in registry” for register, matching Búzios copy).
- Suspended / deleted → cannot login or register.

### Admin (`POST /admin/data`)

New actions (password-gated, same as existing):
- `list_academy_videos`
- `save_academy_video` (create/update)
- `delete_academy_video` (soft-delete)
- Optional: `set_member_account` (suspend / clear password / reactivate)

Existing client actions already support soft-delete / restore.

---

## Password hashing

- PBKDF2-SHA-256, 100 000 iterations, random 16-byte salt
- Stored as `base64(salt):base64(hash)` in `clients.password_hash`
- Implemented only inside the Worker (Web Crypto). Never in client JS.

---

## Pages & files

| File | Role |
|------|------|
| `conta.html` | Login + Criar conta (tabs), Wakanda styling |
| `membro.html` | Protected panel shell + Treino / Plano / Minha conta |
| `js/conta.js` | Register / login forms → sessionStorage token |
| `js/membro.js` | Session guard, section nav, fetch videos, logout |
| `css/membro.css` | Panel layout only (sidebar + content) |
| `inscricao.html` | Simplified + new option “Treino Online” |
| `index.html` | Extra hero slide with `images/flyer-treino-online.jpg` |
| `admin.html` + `js/admin.js` | Academy Videos panel + account status on Clientes |
| `js/i18n.js` | New keys for conta / membro / enroll |
| `worker/src/index.js` | Member routes + academy video admin actions |
| `worker/migrations/0003_academy_videos.sql` | Schema |
| `images/flyer-treino-online.jpg` | Homepage flyer asset |

### Client session storage
- Key: `wt_member_token` in `sessionStorage` (or `localStorage` if “Manter sessão” is checked)
- On every protected request: `Authorization: Bearer <token>`

---

## Staff workflow (v1)

1. Existing clients already in Clientes (with email).
2. Member opens `/conta` → Criar conta with that email + password → auto-active.
3. Member logs in → `/membro` → Treino (empty until staff add videos).
4. Staff: Admin → **Academy Videos** → paste Cloudinary URL / public_id after uploading video in Cloudinary (folder suggestion: `wakanda-training/academy`).
5. Staff can suspend or soft-delete any client from Clientes; that blocks login.

### Cloudinary
- Cloud: `qcyzyqdm`
- Existing unsigned preset: `forever_unsigned`
- Optional: create a dedicated preset (e.g. `academy_unsigned`) with folder `wakanda-training/academy` if you want stricter organisation. Not required for v1 — staff can upload via dashboard and paste the resulting URL into admin.

**Video privacy note:** List is gated by session. Delivery URL itself is a normal Cloudinary public URL in v1. True signed delivery can be added later.

---

## Security rules (do not regress)

- No secrets / admin password / Cloudinary API secret in client bundles
- Password hashing only in Worker
- `/member/videos` never returns data without valid session
- Soft-deleted and suspended clients cannot authenticate
- Minimal CORS already on Worker; keep member endpoints on same pattern
- Static pages remain pure static; all auth logic hits the Worker

---

## Deploy checklist

```bash
cd worker
npx wrangler d1 migrations apply wakanda-db --remote
npx wrangler deploy
```

Then publish static site (Pages) with new HTML/CSS/JS.

---

## Verification steps (acceptance)

1. Client with email in D1 can register at `/conta` and is activated.
2. Same user can log in and land on `/membro`.
3. Unauthenticated visit to `/membro` redirects to `/conta`.
4. Treino shows empty state; after staff adds a video, only logged-in members see it.
5. Suspended / deleted client cannot log in.
6. Homepage hero includes the flyer as an additional slide.
7. Enrollment form offers “Treino Online” and simplified fields for that path.
8. Admin can list/add/soft-delete academy videos.

---

## What the next AI should do if interrupted

1. Read this file + `BLUEPRINT.md` + `worker/migrations/*`.
2. Check whether `0003_academy_videos.sql` is applied and whether `/member/login` exists in `worker/src/index.js`.
3. Prefer minimal diffs; do not refactor unrelated admin or catalog code.
4. Never expose `password_hash` or admin password to the client.
5. Keep bilingual keys in `js/i18n.js`.

---

## Contact / product context

- Coach Wilson / Wakanda Training — Luanda
- WhatsApp: +244 940 668 530
- Programme: daily training Dec–Jan, free for athletes with paid membership; value for others TBA
- Poster copy: “A Wakanda continua a treinar” / “Wakanda Forever”
