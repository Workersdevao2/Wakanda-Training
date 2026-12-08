# Wakanda Training — Publish + Forms + Members Worker

Cloudflare Worker that:

1. Publishes `catalog.json` to Cloudinary (signed upload)
2. Stores form submissions in **KV** (inscrição, perguntas, contacto, **doacao / SOS**)
3. Serves admin inbox (list + mark handled + **delete**)
4. Stores **members / clientes** in the same KV (`mem_*` keys)

### Form types (public `POST /submit`)

| `type` | Source | Notes |
|--------|--------|--------|
| `inscricao` | `/inscricao` | Smart enrollment / trial |
| `contacto` / `contact` | `/contacto` | Contact form |
| `pergunta-modalidade` | Modalidades | |
| `pergunta-evento` | Events / projetos | |
| `doacao` / `sos` | `/sos` | Donation register; optional `fields.comprovativo_url` (Cloudinary URL from the site, not stored as a file in KV) |

Admin Inbox filters **Doações** client-side on `type === 'doacao' \|\| type === 'sos'`.

## Endpoints

| Method | Path | Auth | Role |
|--------|------|------|------|
| GET | `/health` | — | Health |
| POST | `/publish` | admin password | Catalog → Cloudinary |
| POST | `/submit` | public | Save form submission |
| GET | `/submissions?password=&filter=` | admin | List inbox |
| POST | `/submissions/status` | admin | Mark handled / open |
| POST | `/submissions/delete` | admin | Delete submission |
| GET | `/members?password=` | admin | List members |
| POST | `/members` | admin | Create / update member |
| POST | `/members/delete` | admin | Delete member |

## Deploy

```bash
cd worker
npx wrangler deploy
```

## Live URL

```
https://wakanda-publish.workersdevao.workers.dev
```

## D1 clients + trainings

Binding: `DB` → database `wakanda-db` (see `wrangler.toml`).

```bash
npx wrangler d1 create wakanda-db
# set database_id in wrangler.toml
npx wrangler d1 migrations apply wakanda-db --remote
npx wrangler deploy
```

| Method | Path | Role |
|--------|------|------|
| POST | `/admin/data` | Clients + trainings CRUD (password + action) |

Actions: `d1_get_clients`, `update_client`, `delete_client`, `restore_client`, `add_training`, `delete_training`, `list_trainings`, `trainings_summary`, `get_training_sheet`, `save_training_sheet`, `import_members_from_kv`.

Inbox/submissions remain on KV. Legacy `GET/POST /members` still works (reads D1 when bound).
