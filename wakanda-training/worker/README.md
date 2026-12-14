# Wakanda Training — Publish + Forms + Clients Worker

Cloudflare Worker that:

1. Publishes `catalog.json` to Cloudinary (signed upload) and caches it in **D1**
2. Stores form submissions in **D1** (inscrição, perguntas, contacto, **doacao / SOS**)
3. Serves admin inbox (list + mark handled + **soft-delete**)
4. Clients / trainings / SOS donations live on **D1** only (no KV)

### Form types (public `POST /submit`)

| `type` | Source | Notes |
|--------|--------|--------|
| `inscricao` | `/inscricao` | Smart enrollment / trial |
| `contacto` / `contact` | `/contacto` | Contact form |
| `pergunta-modalidade` | Modalidades | |
| `pergunta-evento` | Events / projetos | |
| `doacao` / `sos` | `/sos` | Donation register; optional `fields.comprovativo_url` (Cloudinary URL) |

Admin Inbox filters **Doações** client-side on `type === 'doacao' || type === 'sos'`.

## Endpoints

| Method | Path | Auth | Role |
|--------|------|------|------|
| GET | `/health` | — | Health (`d1: true`) |
| POST | `/publish` | admin password | Catalog → Cloudinary + D1 cache |
| GET | `/catalog` | public | Latest catalog (D1, Cloudinary fallback) |
| POST | `/submit` | public | Save form submission → D1 |
| GET | `/submissions?password=&filter=` | admin | List inbox (`open` / `handled` / `all`) |
| POST | `/submissions/status` | admin | Mark handled / open |
| POST | `/submissions/delete` | admin | Soft-delete submission |
| GET | `/members?password=` | admin | List clients from D1 (compat) |
| POST | `/admin/data` | admin | Clients + trainings CRUD |
| GET | `/sos-donations` | public | SOS list + progress |
| POST | `/sos-donations` | admin | Save SOS payload |
| POST | `/admin/migrate-kv` | admin | One-shot KV→D1 (temporary) |
| POST | `/media/delete` | admin | Cloudinary destroy |

Legacy `POST /members` and `POST /members/delete` return **410** — use `/admin/data`.

## Deploy

```bash
cd worker
npx wrangler d1 migrations apply wakanda-db --remote
npx wrangler deploy
```

## Live URL

```
https://wakanda-publish.workersdevao.workers.dev
```

## D1

Binding: `DB` → database `wakanda-db` (see `wrangler.toml`).

Migrations:

- `0001_init.sql` — clients, trainings, sheets, audit, settings
- `0002_kv_to_d1.sql` — submissions, sos_meta, sos_donations, catalog_cache

### Admin data actions

`d1_get_clients`, `update_client`, `delete_client`, `restore_client`, `add_training`, `delete_training`, `list_trainings`, `trainings_summary`, `get_training_sheet`, `save_training_sheet`, `get_client_history`, `auth`.

### KV → D1 cutover (once)

1. Apply migration `0002` remote  
2. Temporarily restore `[[kv_namespaces]]` in `wrangler.toml`, deploy  
3. `POST /admin/migrate-kv` with `{ "password": "..." }`  
4. Remove KV block, redeploy  
5. Unbind/delete the KV namespace in the dashboard when verified  
