# Wakanda Training — Site + Admin Blueprint

Adapted from the reusable small e-commerce / brochure architecture.

## Stack

| Layer | Tech |
|-------|------|
| Public site | Pure HTML / CSS / JS · Cloudflare Pages |
| Admin | `/admin.html` · password gate · localStorage drafts |
| Publish API | Cloudflare Worker `wakanda-publish` |
| Media + catalog | Cloudinary (`qcyzyqdm`) |
| Orders | WhatsApp `+244 940 668 530` |



## Clients + Treinos (D1)

Operational data for **Clientes** and **Treinos** lives in Cloudflare **D1** (`wakanda-db`), same pattern as Búzios Health Club.

| Layer | Tech |
|-------|------|
| Clients / trainings / sheets | D1 `wakanda-db` |
| Inbox / submissions / SOS / catalog cache | D1 `wakanda-db` (KV removed) |
| Catalog publish + media | Cloudinary (public artifact); Worker serves `/catalog` from D1 |

### Setup

```bash
cd worker
npx wrangler d1 create wakanda-db
# paste database_id into wrangler.toml → [[d1_databases]]

npx wrangler d1 migrations apply wakanda-db --remote
npx wrangler deploy
```

Admin actions go through `POST /admin/data` with `{ password, action, data }`.

### Staff flow (clients)

1. **Clientes** — search, filters (activos / a expirar / expirados / lixeira), bulk WhatsApp/suspend/archive/delete, export CSV
2. Create or convert from Inbox; pack, validity, classes remaining
3. **Treinos** — pick day, **+ Treino**, attendance list; optional training sheet per client

## Cloudinary setup

1. **Unsigned upload preset** (required for browser media uploads)
   - Dashboard → Settings → Upload → Upload presets → Add
   - Signing mode: **Unsigned**
   - Name: `forever_unsigned`
   - Folder: `wakanda-training/media` (optional)
   - Overwrite: **off**
   - Unique filename: **on**
   - Allow image + raw (PDF) if SOS receipts use the same preset

2. **Catalog** is written only by the Worker (signed raw upload) to:
   ```
   wakanda-training/catalog  →  catalog.json
   Public URL:
   https://res.cloudinary.com/qcyzyqdm/raw/upload/wakanda-training/catalog.json
   ```

## Worker deploy

```bash
cd worker
npx wrangler deploy

npx wrangler secret put ADMIN_PASSWORD
# strong password for staff

npx wrangler secret put CLOUDINARY_CLOUD_NAME
# qcyzyqdm

npx wrangler secret put CLOUDINARY_API_KEY
# 668671355643653

npx wrangler secret put CLOUDINARY_API_SECRET
# Z39jke14mH09vreZEKMZgfLej-c
```

Live publish URL (already set in `js/admin.js`):

```js
const PUBLISH_URL = 'https://wakanda-publish.workersdevao.workers.dev/publish';
```

## Admin password

- Local first-login fallback: `wakanda2026` (change after handoff)
- Production: only the Worker `ADMIN_PASSWORD` matters for publish / inbox / members
- Session: `sessionStorage` only (password + auth flag). No localStorage auth — shared gym devices. Hard reload keeps the session; full tab/PWA close requires login again.
- Worker **401** (wrong password) forces re-login. Network blips do not log the staff out.

## Staff flow

1. Open `/admin.html` → password (show/hide toggle on the field)
2. **Inbox** — filters: Abertas | Tratadas | **Doações** | Todas; mark treated, delete, or convert inscrição to client; open **Comprovativo** when a donation includes `comprovativo_url`
3. **Clientes** — pack, validity, classes remaining, status
4. Edit products / zones / site images / upload media
5. **Guardar rascunho** → preview loja on same device
6. **Publicar na loja** → all visitors get new catalog

Layout: left sidebar (desktop), bottom icons (mobile).

SOS donations: public form on `/sos` (`type: doacao`) → `POST /submit` → D1 Inbox. Progress list lives in D1 (`sos_meta` + `sos_donations`). Optional receipt is uploaded from the browser to Cloudinary (`wakanda-training/comprovativos`); only the URL is stored on the submission.

## Public data load order

1. `products.js` defaults  
2. Remote `catalog.json`  
3. localStorage drafts (`wt_*_override`) win on the admin’s browser  

## Key files

| File | Role |
|------|------|
| `admin.html` | Staff panel (sidebar, inbox, clients) |
| `css/admin.css` | Admin UI |
| `js/admin.js` | CRUD, media, publish, members, inbox |
| `js/products.js` | Seed products + zones |
| `js/main.js` | Cart + catalog fetch + shop + forms (inscrição, contacto, **doacao** + receipt upload) |
| `worker/` | Publish + forms + members API |
| `/loja (loja.html)` | Dynamic product grids `#shop-apparel` / `#shop-accessories` |
| `/inscricao (inscricao.html)` | Enrollment / trial form |
| `/sos (sos.html)` | Fire campaign: payments, videos, doação form |

## Security notes

- Never commit API secret to client JS or git.
- Unsigned preset cannot list or delete assets; cannot touch catalog.
- Change default admin password after go-live.
- Optional: Cloudflare Access in front of `/admin.html`.

## Media CMS

Full plan + build contract: **`HANDOFF-MEDIA-CMS.md`**.

- Phase 1 (code complete): image upload to media library; Cloudinary **destroy** via Worker `POST /media/delete`; clear draft refs; staff must **Publicar** after delete. Video upload deferred.
- Phase 2 (next): home hero managed from admin (images).
- Phase 3: dynamic sections (create modalities/coaches/etc. from admin).
- Phase 4: remaining fixed image slots.
