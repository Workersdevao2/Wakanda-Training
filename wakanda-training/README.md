# Wakanda Training — Site + Worker

Static site (Cloudflare Pages) + Worker `wakanda-publish` for publish, forms, clients, SOS.

**Data layer:** Cloudflare **D1** only (`wakanda-db`). KV has been removed.

See:

- `worker/README.md` — endpoints, deploy, migrations
- `BLUEPRINT.md` — product / architecture notes
- `worker/migrations/` — D1 schema

```bash
cd worker
npx wrangler d1 migrations apply wakanda-db --remote
npx wrangler deploy
```

Live Worker: `https://wakanda-publish.workersdevao.workers.dev`
