/**
 * Wakanda Training — Publish + Forms + Clients (D1) Worker
 *
 * POST /publish              — admin password + catalog → Cloudinary + D1 catalog_cache
 * GET  /catalog              — public latest catalog (D1 cache, Cloudinary fallback)
 * POST /submit               — public form submission → D1 submissions
 * GET  /submissions          — admin password → list submissions (soft-delete aware)
 * POST /submissions/status   — admin password + id + handled → update
 * POST /submissions/delete   — admin password + id → soft-delete
 * POST /admin/data           — admin: clients + trainings + academy videos on D1 (password)
 * GET  /members              — list clients from D1 (compat; prefer /admin/data)
 * POST /media/delete         — admin password + publicId → Cloudinary destroy
 * GET  /sos-donations        — public SOS donation list + progress (D1)
 * POST /sos-donations        — admin password + full payload → D1
 * POST /member/register      — public: create portal account (email must exist in clients)
 * POST /member/login         — public: email + password → session token
 * GET  /member/me            — Bearer token → safe member profile
 * GET  /member/videos        — Bearer token → published academy videos
 * POST /member/logout        — Bearer token → revoke session
 * POST /member/change-password — Bearer + currentPassword + newPassword
 * GET  /member/video-url?id=   — Bearer → refresh one signed play URL
 * GET  /health
 *
 * Secrets: ADMIN_PASSWORD, CLOUDINARY_*, optional CLOUDINARY_AUTH_TOKEN_KEY (hex) for expiring delivery tokens
 * D1 binding: DB (wakanda-db) — clients, trainings, submissions, sos_*, catalog_cache,
 *            academy_videos, member_sessions
 */

/** Member play URL lifetime (seconds) */
const MEMBER_PLAY_URL_TTL_SEC = 2 * 60 * 60;

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Max-Age': '86400'
};

const MAX_SUBMISSIONS_LIST = 200;

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    const path = url.pathname.replace(/\/$/, '') || '/';

    try {
      if (request.method === 'GET' && (path === '/' || path === '/health')) {
        return json({
          ok: true,
          service: 'wakanda-publish',
          d1: !!env.DB,
          ts: new Date().toISOString()
        });
      }

      if (request.method === 'POST' && path === '/publish') {
        return handlePublish(request, env);
      }

      // Public catalog — D1 cache (avoids Cloudinary CDN 30-day stale on unversioned raw)
      if (request.method === 'GET' && path === '/catalog') {
        return handleGetCatalog(env);
      }

      if (request.method === 'POST' && path === '/submit') {
        return handleSubmit(request, env);
      }

      if (request.method === 'GET' && path === '/submissions') {
        return handleListSubmissions(request, env, url);
      }

      if (request.method === 'POST' && path === '/submissions/status') {
        return handleStatus(request, env);
      }

      if (request.method === 'POST' && path === '/submissions/delete') {
        return handleDeleteSubmission(request, env);
      }

      if (request.method === 'POST' && path === '/admin/data') {
        return handleAdminData(request, env);
      }

      if (request.method === 'GET' && path === '/members') {
        return handleListMembersFromD1(request, env, url);
      }

      // Legacy KV member write paths removed — use POST /admin/data
      if (request.method === 'POST' && (path === '/members' || path === '/members/delete')) {
        return json({
          error: 'Legacy /members write removed. Use POST /admin/data (D1 clients).'
        }, 410);
      }

      if (request.method === 'POST' && path === '/media/delete') {
        return handleMediaDelete(request, env);
      }

      if (request.method === 'GET' && path === '/sos-donations') {
        return handleGetSosDonations(env);
      }

      if (request.method === 'POST' && path === '/sos-donations') {
        return handleSaveSosDonations(request, env);
      }

      // Member portal (Área do Membro)
      if (request.method === 'POST' && path === '/member/register') {
        return handleMemberRegister(request, env);
      }
      if (request.method === 'POST' && path === '/member/login') {
        return handleMemberLogin(request, env);
      }
      if (request.method === 'GET' && path === '/member/me') {
        return handleMemberMe(request, env);
      }
      if (request.method === 'GET' && path === '/member/videos') {
        return handleMemberVideos(request, env);
      }
      if (request.method === 'GET' && path === '/member/video-url') {
        return handleMemberVideoUrl(request, env);
      }
      if (request.method === 'POST' && path === '/member/logout') {
        return handleMemberLogout(request, env);
      }
      if (request.method === 'POST' && path === '/member/change-password') {
        return handleMemberChangePassword(request, env);
      }

      return json({ error: 'Not found' }, 404);
    } catch (err) {
      console.error(err);
      return json({ error: err.message || 'Server error' }, 500);
    }
  }
};

/* ---------- Auth helper ---------- */
function checkPassword(env, password) {
  if (!env.ADMIN_PASSWORD) return { ok: false, status: 500, error: 'ADMIN_PASSWORD not set' };
  if (!password || password !== env.ADMIN_PASSWORD) {
    return { ok: false, status: 401, error: 'Invalid password' };
  }
  return { ok: true };
}

function authFromRequest(request, env, bodyPassword) {
  const headerPwd = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  return checkPassword(env, (bodyPassword || headerPwd || '').trim());
}

/* ---------- Form submit (public) → D1 ---------- */
async function handleSubmit(request, env) {
  if (!env.DB) {
    return json({ error: 'D1 not configured' }, 503);
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') {
    return json({ error: 'Invalid body' }, 400);
  }

  const type = String(body.type || 'form').slice(0, 64);
  const fields = body.fields && typeof body.fields === 'object' ? body.fields : {};
  const message = String(body.message || '').slice(0, 8000);
  const page = String(body.page || '').slice(0, 300);

  const nome = String(fields.nome || fields.name || '').trim();
  const telefone = String(fields.telefone || fields.phone || '').trim();
  if (!nome && !telefone && !message) {
    return json({ error: 'Empty submission' }, 400);
  }

  const id = 'sub_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
  const createdAt = new Date().toISOString();
  const ua = (request.headers.get('user-agent') || '').slice(0, 200);

  await env.DB.prepare(
    `INSERT INTO submissions (id, type, created_at, handled, handled_at, fields_json, message, page, ua, deleted_at)
     VALUES (?, ?, ?, 0, NULL, ?, ?, ?, ?, NULL)`
  )
    .bind(id, type, createdAt, JSON.stringify(fields), message || null, page || null, ua || null)
    .run();

  return json({ ok: true, id });
}

/* ---------- List submissions (admin) → D1 ---------- */
async function handleListSubmissions(request, env, url) {
  if (!env.DB) {
    return json({ error: 'D1 not configured' }, 503);
  }

  const password =
    url.searchParams.get('password') ||
    (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');

  const auth = checkPassword(env, password);
  if (!auth.ok) return json({ error: auth.error }, auth.status);

  const filter = url.searchParams.get('filter') || 'all';

  let sql =
    `SELECT id, type, created_at, handled, handled_at, fields_json, message, page, ua
     FROM submissions WHERE deleted_at IS NULL`;
  if (filter === 'open') sql += ' AND handled = 0';
  else if (filter === 'handled') sql += ' AND handled = 1';
  sql += ' ORDER BY created_at DESC LIMIT ?';

  const { results } = await env.DB.prepare(sql).bind(MAX_SUBMISSIONS_LIST).all();

  const items = (results || []).map((row) => {
    let fields = {};
    try {
      fields = JSON.parse(row.fields_json || '{}');
    } catch (_) {}
    return {
      id: row.id,
      type: row.type,
      createdAt: row.created_at,
      handled: !!row.handled,
      handledAt: row.handled_at || null,
      fields,
      message: row.message || '',
      page: row.page || '',
      ua: row.ua || ''
    };
  });

  return json({
    ok: true,
    count: items.length,
    open: items.filter((i) => !i.handled).length,
    submissions: items
  });
}

/* ---------- Mark handled / unread (admin) → D1 ---------- */
async function handleStatus(request, env) {
  if (!env.DB) {
    return json({ error: 'D1 not configured' }, 503);
  }

  const body = await request.json().catch(() => null);
  if (!body) return json({ error: 'Invalid body' }, 400);

  const auth = checkPassword(env, (body.password || '').trim());
  if (!auth.ok) return json({ error: auth.error }, auth.status);

  const id = String(body.id || '');
  if (!id.startsWith('sub_')) return json({ error: 'Invalid id' }, 400);

  const existing = await env.DB.prepare(
    'SELECT id FROM submissions WHERE id = ? AND deleted_at IS NULL'
  )
    .bind(id)
    .first();
  if (!existing) return json({ error: 'Not found' }, 404);

  const handled = body.handled ? 1 : 0;
  const handledAt = handled ? new Date().toISOString() : null;

  await env.DB.prepare(
    'UPDATE submissions SET handled = ?, handled_at = ? WHERE id = ?'
  )
    .bind(handled, handledAt, id)
    .run();

  return json({ ok: true, id, handled: !!handled });
}

/* ---------- Soft-delete submission (admin) → D1 ---------- */
async function handleDeleteSubmission(request, env) {
  if (!env.DB) {
    return json({ error: 'D1 not configured' }, 503);
  }

  const body = await request.json().catch(() => null);
  if (!body) return json({ error: 'Invalid body' }, 400);

  const auth = checkPassword(env, (body.password || '').trim());
  if (!auth.ok) return json({ error: auth.error }, auth.status);

  const id = String(body.id || '');
  if (!id.startsWith('sub_')) return json({ error: 'Invalid id' }, 400);

  const now = new Date().toISOString();
  const result = await env.DB.prepare(
    'UPDATE submissions SET deleted_at = ? WHERE id = ? AND deleted_at IS NULL'
  )
    .bind(now, id)
    .run();

  if (!result.meta || result.meta.changes === 0) {
    return json({ error: 'Not found' }, 404);
  }

  return json({ ok: true, id, deleted: true });
}

/* ---------- Media delete (Cloudinary destroy) ---------- */
async function handleMediaDelete(request, env) {
  try {
    const body = await request.json().catch(() => null);
    if (!body) return json({ error: 'Invalid body' }, 400);

    const auth = checkPassword(env, (body.password || '').trim());
    if (!auth.ok) return json({ error: auth.error }, auth.status);

    let publicId = String(body.publicId || body.public_id || '').trim();
    if (!publicId || publicId.length > 500) {
      return json({ error: 'Missing or invalid publicId' }, 400);
    }
    // Reject path tricks / empty segments
    if (publicId.includes('..') || publicId.startsWith('/')) {
      return json({ error: 'Invalid publicId' }, 400);
    }

    let resourceType = String(body.resourceType || body.resource_type || 'image').trim().toLowerCase();
    if (resourceType !== 'image' && resourceType !== 'video' && resourceType !== 'raw') {
      resourceType = 'image';
    }

    const cloudName = env.CLOUDINARY_CLOUD_NAME;
    const apiKey = env.CLOUDINARY_API_KEY;
    const apiSecret = env.CLOUDINARY_API_SECRET;
    if (!cloudName || !apiKey || !apiSecret) {
      return json({ error: 'Server misconfigured: Cloudinary secrets missing' }, 500);
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const paramsToSign = {
      public_id: publicId,
      timestamp: String(timestamp)
    };
    const signature = await signParams(paramsToSign, apiSecret);

    const form = new FormData();
    form.append('public_id', publicId);
    form.append('api_key', apiKey);
    form.append('timestamp', String(timestamp));
    form.append('signature', signature);

    const destroyUrl = `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/destroy`;
    const res = await fetch(destroyUrl, { method: 'POST', body: form });
    const data = await res.json().catch(() => ({}));

    // Cloudinary returns { result: 'ok' } or { result: 'not found' }
    if (!res.ok) {
      const detail = data.error?.message || data.message || JSON.stringify(data);
      return json({ error: 'Cloudinary destroy failed: ' + detail, detail }, 502);
    }

    const result = data.result || 'ok';
    if (result !== 'ok' && result !== 'not found') {
      return json({ error: 'Cloudinary destroy unexpected result: ' + result, data }, 502);
    }

    return json({
      ok: true,
      publicId,
      resourceType,
      result,
      deleted: result === 'ok'
    });
  } catch (err) {
    console.error(err);
    return json({ error: err.message || 'Media delete failed' }, 500);
  }
}

/* ---------- Public catalog (D1 cache — avoids Cloudinary raw CDN cache) ---------- */
async function handleGetCatalog(env) {
  try {
    if (env.DB) {
      const row = await env.DB.prepare(
        'SELECT payload FROM catalog_cache WHERE id = 1'
      ).first();
      if (row && row.payload) {
        return new Response(row.payload, {
          status: 200,
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'public, max-age=30, stale-while-revalidate=60',
            ...CORS_HEADERS
          }
        });
      }
    }

    // Fallback: Cloudinary (unversioned path is often stuck ~30d on CDN)
    const cloudName = env.CLOUDINARY_CLOUD_NAME || 'qcyzyqdm';
    const folder = env.CLOUDINARY_FOLDER || 'wakanda-training';
    const fallbacks = [
      `https://res.cloudinary.com/${cloudName}/raw/upload/v1/${folder}/catalog.json`,
      `https://res.cloudinary.com/${cloudName}/raw/upload/${folder}/catalog.json`
    ];
    for (const u of fallbacks) {
      try {
        const res = await fetch(u, { cf: { cacheTtl: 30, cacheEverything: false } });
        if (!res.ok) continue;
        const text = await res.text();
        JSON.parse(text); // validate
        if (env.DB) {
          try {
            await env.DB.prepare(
              `INSERT INTO catalog_cache (id, payload, updated_at) VALUES (1, ?, ?)
               ON CONFLICT(id) DO UPDATE SET payload = excluded.payload, updated_at = excluded.updated_at`
            )
              .bind(text, new Date().toISOString())
              .run();
          } catch (_) {}
        }
        return new Response(text, {
          status: 200,
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'public, max-age=30, stale-while-revalidate=60',
            ...CORS_HEADERS
          }
        });
      } catch (_) {}
    }

    return json({ error: 'Catalog not available' }, 404);
  } catch (err) {
    return json({ error: err.message || 'Catalog failed' }, 500);
  }
}

/* ---------- Catalog publish (admin) ---------- */
async function handlePublish(request, env) {
  try {
    const body = await request.json();
    const password = (body.password || '').trim();
    const catalog = body.catalog;

    if (!password || !catalog || typeof catalog !== 'object') {
      return json({ error: 'Missing password or catalog' }, 400);
    }

    const auth = checkPassword(env, password);
    if (!auth.ok) return json({ error: auth.error }, auth.status);

    const cloudName = env.CLOUDINARY_CLOUD_NAME;
    const apiKey = env.CLOUDINARY_API_KEY;
    const apiSecret = env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
      return json({ error: 'Server misconfigured: Cloudinary secrets missing' }, 500);
    }

    const folder = env.CLOUDINARY_FOLDER || 'wakanda-training';
    const publicId = env.CATALOG_PUBLIC_ID || `${folder}/catalog.json`;

    catalog.updatedAt = new Date().toISOString();
    if (!Array.isArray(catalog.products)) catalog.products = [];
    if (!Array.isArray(catalog.zones)) catalog.zones = [];
    if (!catalog.texts || typeof catalog.texts !== 'object') catalog.texts = { pt: {}, en: {} };
    if (!catalog.images || typeof catalog.images !== 'object') catalog.images = {};

    const payload = JSON.stringify(catalog, null, 2);
    const timestamp = Math.floor(Date.now() / 1000);

    const paramsToSign = {
      overwrite: 'true',
      public_id: publicId,
      timestamp: String(timestamp)
    };

    const signature = await signParams(paramsToSign, apiSecret);

    const form = new FormData();
    form.append('file', new Blob([payload], { type: 'application/json' }), 'catalog.json');
    form.append('api_key', apiKey);
    form.append('timestamp', String(timestamp));
    form.append('public_id', publicId);
    form.append('overwrite', 'true');
    form.append('signature', signature);

    const uploadUrl = `https://api.cloudinary.com/v1_1/${cloudName}/raw/upload`;
    const res = await fetch(uploadUrl, { method: 'POST', body: form });
    const data = await res.json();

    if (!res.ok) {
      const detail = data.error?.message || data.message || JSON.stringify(data);
      return json({ error: 'Cloudinary upload failed: ' + detail, detail }, 502);
    }

    // Always store latest in D1 so public GET /catalog is fresh (Cloudinary unversioned raw is CDN-cached ~30d)
    if (env.DB) {
      try {
        await env.DB.prepare(
          `INSERT INTO catalog_cache (id, payload, updated_at) VALUES (1, ?, ?)
           ON CONFLICT(id) DO UPDATE SET payload = excluded.payload, updated_at = excluded.updated_at`
        )
          .bind(payload, catalog.updatedAt)
          .run();
      } catch (e) {
        console.error('D1 catalog_cache put failed', e);
      }
    }

    const version = data.version;
    const versionedUrl = version
      ? `https://res.cloudinary.com/${cloudName}/raw/upload/v${version}/${data.public_id || publicId}`
      : data.secure_url || data.url;

    // Prefer Worker catalog URL for clients (no CDN staleness)
    const workerCatalogUrl = new URL(request.url);
    workerCatalogUrl.pathname = '/catalog';
    workerCatalogUrl.search = '';

    return json({
      ok: true,
      updatedAt: catalog.updatedAt,
      url: workerCatalogUrl.toString(),
      cloudinaryUrl: versionedUrl,
      version: version || null,
      public_id: data.public_id,
      products: catalog.products.length,
      zones: catalog.zones.length,
      images: Object.keys(catalog.images || {}).length
    });
  } catch (err) {
    console.error(err);
    return json({ error: err.message || 'Publish failed' }, 500);
  }
}

async function signParams(params, apiSecret) {
  const sorted = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join('&');
  const toSign = sorted + apiSecret;
  const hashBuffer = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(toSign));
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...CORS_HEADERS
    }
  });
}

/* ---------- SOS public donations (D1) ---------- */
const SOS_DEFAULT_GOAL = 500000000;

const SOS_SEED = {
  updatedAt: '2026-12-11T14:00:00.000Z',
  goal: SOS_DEFAULT_GOAL,
  manualRaised: null,
  donations: [
    {
      id: 'd_seed_anon_2m',
      name: 'Doador anónimo',
      amount: 2000000,
      where: 'Angola',
      date: '10/12/2026',
      level: 'fundacao',
      anonymous: true
    },
    {
      id: 'd_seed_leticia',
      name: 'Letícia Monteiro',
      amount: 25000,
      where: 'Angola',
      date: '10/12/2026',
      level: 'forte',
      anonymous: false
    },
    // Multicaixa Express recebidas (vídeo 10–11/12) — anónimas
    { id: 'd_seed_50k', name: 'Doador anónimo', amount: 50000, where: 'Angola', date: '08/12/2026', level: 'forte', anonymous: true },
    { id: 'd_seed_35k', name: 'Doador anónimo', amount: 35000, where: 'Angola', date: '08/12/2026', level: 'forte', anonymous: true },
    { id: 'd_seed_30k', name: 'Doador anónimo', amount: 30000, where: 'Angola', date: '09/12/2026', level: 'forte', anonymous: true },
    { id: 'd_seed_10k_ontem', name: 'Doador anónimo', amount: 10000, where: 'Angola', date: '09/12/2026', level: 'regular', anonymous: true },
    { id: 'd_seed_10k', name: 'Doador anónimo', amount: 10000, where: 'Angola', date: '10/12/2026', level: 'regular', anonymous: true },
    { id: 'd_seed_5k', name: 'Doador anónimo', amount: 5000, where: 'Angola', date: '10/12/2026', level: 'solidario', anonymous: true },
    { id: 'd_seed_2k_a', name: 'Doador anónimo', amount: 2000, where: 'Angola', date: '10/12/2026', level: 'solidario', anonymous: true },
    { id: 'd_seed_2k_b', name: 'Doador anónimo', amount: 2000, where: 'Angola', date: '10/12/2026', level: 'solidario', anonymous: true },
    { id: 'd_seed_1k_a', name: 'Doador anónimo', amount: 1000, where: 'Angola', date: '10/12/2026', level: 'solidario', anonymous: true },
    { id: 'd_seed_1k_b', name: 'Doador anónimo', amount: 1000, where: 'Angola', date: '10/12/2026', level: 'solidario', anonymous: true },
    { id: 'd_seed_1k_c', name: 'Doador anónimo', amount: 1000, where: 'Angola', date: '10/12/2026', level: 'solidario', anonymous: true },
    { id: 'd_seed_1k_d', name: 'Doador anónimo', amount: 1000, where: 'Angola', date: '10/12/2026', level: 'solidario', anonymous: true },
    { id: 'd_seed_1k_e', name: 'Doador anónimo', amount: 1000, where: 'Angola', date: '10/12/2026', level: 'solidario', anonymous: true },
    { id: 'd_seed_200', name: 'Doador anónimo', amount: 200, where: 'Angola', date: '10/12/2026', level: 'solidario', anonymous: true }
  ]
};

function normalizeSosDonationsPayload(input) {
  const goal = Number(input && input.goal);
  const list = Array.isArray(input && input.donations) ? input.donations : [];
  const donations = list
    .map((row, i) => {
      if (!row || typeof row !== 'object') return null;
      const amount = Number(row.amount);
      if (!Number.isFinite(amount) || amount <= 0) return null;
      const anonymous = !!row.anonymous;
      let name = String(row.name || '').trim().slice(0, 120);
      if (anonymous || !name) name = 'Doador anónimo';
      const where = String(row.where || 'Angola').trim().slice(0, 80) || 'Angola';
      const date = String(row.date || '').trim().slice(0, 32) || '';
      const level = String(row.level || '').trim().slice(0, 32) || levelFromAmount(amount);
      const id = String(row.id || '').trim().slice(0, 64) || ('d_' + Date.now().toString(36) + '_' + i);
      return { id, name, amount: Math.round(amount), where, date, level, anonymous };
    })
    .filter(Boolean);

  // Optional manual override for the public "Já angariado" total.
  // When null / missing / ≤ 0 the public page falls back to sum(donations).
  let manualRaised = null;
  if (input && input.manualRaised != null && input.manualRaised !== '') {
    const m = Number(input.manualRaised);
    if (Number.isFinite(m) && m > 0) manualRaised = Math.round(m);
  }

  return {
    updatedAt: new Date().toISOString(),
    goal: Number.isFinite(goal) && goal > 0 ? Math.round(goal) : SOS_DEFAULT_GOAL,
    manualRaised,
    donations
  };
}

function levelFromAmount(amount) {
  const n = Number(amount) || 0;
  if (n >= 100000000) return 'lenda';
  if (n >= 10000000) return 'reerguer';
  if (n >= 5000000) return 'estrutura';
  if (n >= 1000000) return 'fundacao';
  if (n >= 500000) return 'pilar';
  if (n >= 100000) return 'embaixador';
  if (n >= 25000) return 'forte';
  if (n >= 10000) return 'regular';
  return 'solidario';
}

async function sosReadFromD1(env) {
  const meta = await env.DB.prepare('SELECT goal, manual_raised, updated_at FROM sos_meta WHERE id = 1').first();
  if (!meta) return null;
  const { results } = await env.DB.prepare(
    `SELECT id, name, amount, where_text, date_text, level, anonymous, sort_order
     FROM sos_donations ORDER BY sort_order ASC, amount DESC`
  ).all();
  const donations = (results || []).map((r) => ({
    id: r.id,
    name: r.name,
    amount: Number(r.amount),
    where: r.where_text || 'Angola',
    date: r.date_text || '',
    level: r.level || '',
    anonymous: !!r.anonymous
  }));
  return {
    updatedAt: meta.updated_at || new Date().toISOString(),
    goal: Number(meta.goal) || SOS_DEFAULT_GOAL,
    manualRaised:
      meta.manual_raised != null && Number(meta.manual_raised) > 0
        ? Math.round(Number(meta.manual_raised))
        : null,
    donations
  };
}

async function sosWriteToD1(env, normalized) {
  const stmts = [];
  stmts.push(
    env.DB.prepare(
      `INSERT INTO sos_meta (id, goal, manual_raised, updated_at) VALUES (1, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET goal = excluded.goal, manual_raised = excluded.manual_raised, updated_at = excluded.updated_at`
    ).bind(normalized.goal, normalized.manualRaised, normalized.updatedAt)
  );
  stmts.push(env.DB.prepare('DELETE FROM sos_donations'));
  normalized.donations.forEach((d, i) => {
    stmts.push(
      env.DB.prepare(
        `INSERT INTO sos_donations (id, name, amount, where_text, date_text, level, anonymous, sort_order, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).bind(
        d.id,
        d.name,
        d.amount,
        d.where || 'Angola',
        d.date || '',
        d.level || '',
        d.anonymous ? 1 : 0,
        i,
        normalized.updatedAt
      )
    );
  });
  await env.DB.batch(stmts);
}

async function handleGetSosDonations(env) {
  try {
    if (!env.DB) {
      return json({ error: 'D1 not configured' }, 503);
    }
    let payload = await sosReadFromD1(env);
    if (!payload) {
      // First read: seed with confirmed donations so public page is never empty after deploy
      const seeded = normalizeSosDonationsPayload(SOS_SEED);
      seeded.updatedAt = SOS_SEED.updatedAt;
      await sosWriteToD1(env, seeded);
      payload = seeded;
    }
    const body = JSON.stringify(payload);
    return new Response(body, {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=15, stale-while-revalidate=60',
        ...CORS_HEADERS
      }
    });
  } catch (err) {
    return json({ error: err.message || 'SOS donations failed' }, 500);
  }
}

async function handleSaveSosDonations(request, env) {
  try {
    if (!env.DB) {
      return json({ error: 'D1 not configured' }, 503);
    }
    const body = await request.json();
    const password = (body.password || '').trim();
    const auth = checkPassword(env, password);
    if (!auth.ok) return json({ error: auth.error }, auth.status);

    const normalized = normalizeSosDonationsPayload(body);
    await sosWriteToD1(env, normalized);
    const listTotal = normalized.donations.reduce((s, d) => s + d.amount, 0);
    const effective =
      normalized.manualRaised != null && normalized.manualRaised > 0
        ? normalized.manualRaised
        : listTotal;
    return json({
      ok: true,
      updatedAt: normalized.updatedAt,
      count: normalized.donations.length,
      total: listTotal,
      manualRaised: normalized.manualRaised,
      effectiveTotal: effective
    });
  } catch (err) {
    return json({ error: err.message || 'Save SOS donations failed' }, 500);
  }
}

/* ========================================================================
 * D1 clients + trainings (Búzios-parity operational layer)
 * ======================================================================== */

function ageFromBirthDateISO(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(String(iso))) return null;
  const parts = String(iso).split('-').map(Number);
  const y = parts[0], m = parts[1], day = parts[2];
  if (!y || !m || !day) return null;
  const today = new Date();
  let age = today.getFullYear() - y;
  const md = today.getMonth() + 1;
  const dd = today.getDate();
  if (md < m || (md === m && dd < day)) age -= 1;
  if (age < 0 || age > 120) return null;
  return age;
}

function clientToRow(c) {
  const now = new Date().toISOString();
  let documents_json = null;
  try {
    const docsPayload = {
      attachments: Array.isArray(c.attachments) ? c.attachments : [],
      documents: c.documents && typeof c.documents === 'object' ? c.documents : null,
      paymentProof: c.paymentProof || null,
      birthDate: c.birthDate || null,
      historyNotes: Array.isArray(c.historyNotes) ? c.historyNotes : [],
      goals: c.goals ? String(c.goals) : '',
      medicalConditions: c.medicalConditions ? String(c.medicalConditions) : ''
    };
    const has =
      (docsPayload.attachments && docsPayload.attachments.length) ||
      (docsPayload.documents && Object.keys(docsPayload.documents).length) ||
      docsPayload.paymentProof ||
      docsPayload.birthDate ||
      (docsPayload.historyNotes && docsPayload.historyNotes.length) ||
      docsPayload.goals ||
      docsPayload.medicalConditions;
    if (has) documents_json = JSON.stringify(docsPayload);
    else if (c.documents_json != null) {
      documents_json = typeof c.documents_json === 'string' ? c.documents_json : JSON.stringify(c.documents_json);
    }
  } catch (_) {
    documents_json = null;
  }

  // Accept both Búzios-style and legacy Wakanda KV field names
  const name = c.name || c.nome || '';
  const phone = c.phone || c.telefone || null;
  const planStart = c.planStart || c.startDate || null;
  const planEnd = c.planEnd || c.endDate || null;
  const planName = c.planName || c.pack || null;
  const membershipStatus = c.membershipStatus || c.status || null;
  const classesTotal = c.classesTotal != null ? Number(c.classesTotal) : (c.classes_total != null ? Number(c.classes_total) : null);
  const classesUsed = c.classesUsed != null ? Number(c.classesUsed) : (c.classes_used != null ? Number(c.classes_used) : 0);
  const taxaPaga = c.taxaPaga != null ? (c.taxaPaga ? 1 : 0) : (c.taxa_paga ? 1 : 0);

  return {
    id: String(c.id),
    member_number: c.memberNumber != null ? Number(c.memberNumber) : null,
    name,
    phone,
    email: c.email || null,
    area: c.area || null,
    age: c.age != null && c.age !== '' ? Number(c.age) : null,
    schedule: c.schedule != null ? (typeof c.schedule === 'string' ? c.schedule : JSON.stringify(c.schedule)) : null,
    has_card: c.hasCard != null ? String(c.hasCard) : null,
    plan_id: c.planId || null,
    plan_name: planName,
    price: c.price != null && c.price !== '' ? Number(c.price) : null,
    billing_cycle: c.billingCycle || null,
    plan_start: planStart,
    plan_end: planEnd,
    membership_status: membershipStatus,
    billing_status: c.billingStatus || null,
    last_payment_at: c.lastPaymentAt || null,
    payments_json: c.payments ? JSON.stringify(c.payments) : null,
    notes: c.notes || null,
    emergency_name: c.emergencyName || null,
    emergency_phone: c.emergencyPhone || null,
    from_import: c.fromImport ? 1 : 0,
    from_submission: c.fromSubmission || c.sourceSubmissionId || null,
    created_at: c.createdAt || now,
    updated_at: now,
    tipo: c.tipo || null,
    modalidade: c.modalidade || null,
    pack: c.pack || planName || null,
    classes_total: classesTotal,
    classes_used: classesUsed,
    taxa_paga: taxaPaga,
    photo_url: c.photoUrl || c.photo_url || null,
    documents_json
  };
}

function rowToClient(r) {
  if (!r) return null;
  let payments = [];
  try { payments = r.payments_json ? JSON.parse(r.payments_json) : []; } catch (_) {}
  let schedule = r.schedule;
  try { if (schedule && String(schedule).charAt(0) === '[') schedule = JSON.parse(schedule); } catch (_) {}

  let attachments = null, documents = null, paymentProof = null, birthDate = null;
  let historyNotes = [], goals = '', medicalConditions = '';
  try {
    if (r.documents_json) {
      const parsed = typeof r.documents_json === 'string' ? JSON.parse(r.documents_json) : r.documents_json;
      if (parsed && typeof parsed === 'object') {
        if (Array.isArray(parsed.attachments)) attachments = parsed.attachments;
        else if (Array.isArray(parsed)) attachments = parsed;
        if (parsed.documents && typeof parsed.documents === 'object') documents = parsed.documents;
        if (parsed.paymentProof) paymentProof = parsed.paymentProof;
        if (parsed.birthDate) birthDate = parsed.birthDate;
        if (Array.isArray(parsed.historyNotes)) historyNotes = parsed.historyNotes;
        if (parsed.goals) goals = String(parsed.goals);
        if (parsed.medicalConditions) medicalConditions = String(parsed.medicalConditions);
      }
    }
  } catch (_) {}

  const client = {
    id: r.id,
    memberNumber: r.member_number,
    name: r.name,
    nome: r.name, // legacy alias for older admin UI
    phone: r.phone,
    telefone: r.phone,
    email: r.email,
    area: r.area,
    age: r.age != null ? r.age : ageFromBirthDateISO(birthDate),
    birthDate,
    schedule,
    hasCard: r.has_card,
    planId: r.plan_id,
    planName: r.plan_name,
    pack: r.pack || r.plan_name,
    price: r.price,
    billingCycle: r.billing_cycle,
    planStart: r.plan_start,
    planEnd: r.plan_end,
    startDate: r.plan_start,
    endDate: r.plan_end,
    membershipStatus: r.membership_status,
    status: r.membership_status,
    billingStatus: r.billing_status,
    lastPaymentAt: r.last_payment_at,
    payments,
    notes: r.notes,
    emergencyName: r.emergency_name,
    emergencyPhone: r.emergency_phone,
    fromImport: !!r.from_import,
    fromSubmission: r.from_submission,
    sourceSubmissionId: r.from_submission,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    deletedAt: r.deleted_at || null,
    photoUrl: r.photo_url || null,
    accountStatus: r.account_status || null,
    lastLoginAt: r.last_login_at || null,
    tipo: r.tipo || null,
    modalidade: r.modalidade || null,
    classesTotal: r.classes_total != null ? r.classes_total : null,
    classesUsed: r.classes_used != null ? r.classes_used : 0,
    taxaPaga: !!r.taxa_paga,
    attachments,
    documents,
    paymentProof,
    historyNotes,
    goals,
    medicalConditions
  };
  client.computedStatus = memberStatusFromDates({
    status: client.membershipStatus,
    startDate: client.planStart,
    endDate: client.planEnd,
    classesTotal: client.classesTotal,
    classesUsed: client.classesUsed
  });
  return client;
}

/** Derived membership status for clients (D1 list / admin UI). */
function memberStatusFromDates(m) {
  if (m.status === 'pausado' || m.status === 'cancelado' || m.status === 'arquivado') {
    return m.status;
  }
  if (m.endDate) {
    const end = new Date(m.endDate + 'T23:59:59');
    const now = new Date();
    if (end < now) return 'expirado';
    const days = (end - now) / (1000 * 60 * 60 * 24);
    if (days <= 7) return 'a_expirar';
  }
  if (m.classesTotal != null && m.classesUsed != null && m.classesUsed >= m.classesTotal) {
    return 'esgotado';
  }
  return m.status === 'activo' || !m.status ? 'activo' : m.status;
}

function trainingRowFromDb(r) {
  if (!r) return null;
  return {
    id: r.id,
    clientId: r.client_id,
    trainedAt: r.trained_at,
    trainedDate: r.trained_date,
    recordedBy: r.recorded_by || null,
    note: r.note || null,
    createdAt: r.created_at || null
  };
}

async function d1ListClients(env) {
  const res = await env.DB.prepare(
    `SELECT id, member_number, name, phone, email, area, age, schedule, has_card,
            plan_id, plan_name, price, billing_cycle, plan_start, plan_end,
            membership_status, billing_status, last_payment_at, payments_json,
            notes, emergency_name, emergency_phone, from_import, from_submission,
            created_at, updated_at, deleted_at, photo_url, account_status,
            last_login_at, documents_json, tipo, modalidade, pack,
            classes_total, classes_used, taxa_paga
     FROM clients`
  ).all();
  return (res.results || []).map(rowToClient);
}

function d1ClientUpsertStmt(env, c) {
  const r = clientToRow(c);
  return env.DB.prepare(
    `INSERT INTO clients (
      id, member_number, name, phone, email, area, age, schedule, has_card,
      plan_id, plan_name, price, billing_cycle, plan_start, plan_end,
      membership_status, billing_status, last_payment_at, payments_json, notes,
      emergency_name, emergency_phone, from_import, from_submission, created_at, updated_at,
      photo_url, documents_json, tipo, modalidade, pack, classes_total, classes_used, taxa_paga
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      member_number=excluded.member_number,
      name=excluded.name,
      phone=excluded.phone,
      email=excluded.email,
      area=excluded.area,
      age=excluded.age,
      schedule=excluded.schedule,
      has_card=excluded.has_card,
      plan_id=excluded.plan_id,
      plan_name=excluded.plan_name,
      price=excluded.price,
      billing_cycle=excluded.billing_cycle,
      plan_start=excluded.plan_start,
      plan_end=excluded.plan_end,
      membership_status=excluded.membership_status,
      billing_status=excluded.billing_status,
      last_payment_at=excluded.last_payment_at,
      payments_json=excluded.payments_json,
      notes=excluded.notes,
      emergency_name=excluded.emergency_name,
      emergency_phone=excluded.emergency_phone,
      from_import=excluded.from_import,
      from_submission=excluded.from_submission,
      updated_at=excluded.updated_at,
      photo_url=excluded.photo_url,
      documents_json=excluded.documents_json,
      tipo=excluded.tipo,
      modalidade=excluded.modalidade,
      pack=excluded.pack,
      classes_total=excluded.classes_total,
      classes_used=excluded.classes_used,
      taxa_paga=excluded.taxa_paga`
  ).bind(
    r.id, r.member_number, r.name, r.phone, r.email, r.area, r.age, r.schedule, r.has_card,
    r.plan_id, r.plan_name, r.price, r.billing_cycle, r.plan_start, r.plan_end,
    r.membership_status, r.billing_status, r.last_payment_at, r.payments_json, r.notes,
    r.emergency_name, r.emergency_phone, r.from_import, r.from_submission, r.created_at, r.updated_at,
    r.photo_url, r.documents_json, r.tipo, r.modalidade, r.pack, r.classes_total, r.classes_used, r.taxa_paga
  );
}

async function d1UpsertClient(env, c) {
  await d1ClientUpsertStmt(env, c).run();
}

async function d1Audit(env, action, entity, entityId, detail, actor) {
  if (!env.DB) return;
  try {
    const at = new Date().toISOString();
    const who = actor ? '[' + String(actor).slice(0, 60) + '] ' : '';
    const fullDetail = (who + String(detail || '')).slice(0, 400);
    await env.DB.prepare(
      'INSERT INTO audit_log (at, action, entity, entity_id, detail) VALUES (?, ?, ?, ?, ?)'
    ).bind(at, String(action || ''), String(entity || ''), String(entityId || ''), fullDetail).run();
  } catch (e) {
    console.error('audit_log insert failed', e && e.message);
  }
}

async function d1TrashClient(env, clientId) {
  const id = String(clientId);
  const now = new Date().toISOString();
  await env.DB.prepare(`UPDATE clients SET deleted_at = ?, updated_at = ? WHERE id = ?`).bind(now, now, id).run();
  await d1Audit(env, 'trash_client', 'client', id, 'trash');
}

async function d1RestoreClient(env, clientId) {
  const id = String(clientId);
  const now = new Date().toISOString();
  await env.DB.prepare(`UPDATE clients SET deleted_at = NULL, updated_at = ? WHERE id = ?`).bind(now, id).run();
  await d1Audit(env, 'restore_client', 'client', id, 'restore');
}

async function d1ArchiveClient(env, clientId) {
  const id = String(clientId);
  const now = new Date().toISOString();
  await env.DB.prepare(
    `UPDATE clients SET membership_status = 'arquivado', updated_at = ? WHERE id = ?`
  ).bind(now, id).run();
  await d1Audit(env, 'archive_client', 'client', id, 'archive');
}

async function d1HardDeleteClient(env, clientId) {
  const id = String(clientId);
  await env.DB.prepare('DELETE FROM clients WHERE id = ?').bind(id).run();
  await d1Audit(env, 'delete_client', 'client', id, 'purge');
}

async function d1NextMemberNumber(env) {
  const row = await env.DB.prepare(
    'SELECT MAX(member_number) AS m FROM clients'
  ).first();
  const m = row && row.m != null ? Number(row.m) : 0;
  return (Number.isFinite(m) ? m : 0) + 1;
}

async function d1AddTraining(env, opts) {
  const id = opts.id || ('tr_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7));
  const clientId = String(opts.clientId || '');
  if (!clientId) throw new Error('clientId required');
  const trainedDate = String(opts.trainedDate || opts.date || '').slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trainedDate)) throw new Error('trainedDate required YYYY-MM-DD');
  const trainedAt = opts.trainedAt || (trainedDate + 'T12:00:00.000Z');
  const now = new Date().toISOString();
  await env.DB.prepare(
    `INSERT INTO trainings (id, client_id, trained_at, trained_date, recorded_by, note, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).bind(
    id,
    clientId,
    trainedAt,
    trainedDate,
    opts.recordedBy ? String(opts.recordedBy).slice(0, 80) : null,
    opts.note ? String(opts.note).slice(0, 500) : null,
    now
  ).run();

  // Increment classes_used when client has a classes pack
  try {
    await env.DB.prepare(
      `UPDATE clients SET classes_used = COALESCE(classes_used, 0) + 1, updated_at = ?
       WHERE id = ? AND classes_total IS NOT NULL`
    ).bind(now, clientId).run();
  } catch (_) {}

  await d1Audit(env, 'add_training', 'training', id, clientId + ' @ ' + trainedDate, opts.recordedBy);
  return { id, clientId, trainedAt, trainedDate, recordedBy: opts.recordedBy || null, note: opts.note || null, createdAt: now };
}

async function d1DeleteTraining(env, id) {
  const row = await env.DB.prepare('SELECT client_id FROM trainings WHERE id = ?').bind(String(id)).first();
  await env.DB.prepare('DELETE FROM trainings WHERE id = ?').bind(String(id)).run();
  if (row && row.client_id) {
    try {
      await env.DB.prepare(
        `UPDATE clients SET classes_used = CASE WHEN COALESCE(classes_used, 0) > 0 THEN classes_used - 1 ELSE 0 END, updated_at = ?
         WHERE id = ? AND classes_total IS NOT NULL`
      ).bind(new Date().toISOString(), row.client_id).run();
    } catch (_) {}
  }
  await d1Audit(env, 'delete_training', 'training', String(id), row ? row.client_id : '');
}

async function d1UpdateTraining(env, opts) {
  const id = String(opts.id || '');
  if (!id) throw new Error('id required');
  const sets = [];
  const binds = [];
  if (opts.note != null) { sets.push('note = ?'); binds.push(String(opts.note).slice(0, 500)); }
  if (opts.trainedDate) {
    const d = String(opts.trainedDate).slice(0, 10);
    sets.push('trained_date = ?'); binds.push(d);
    if (opts.trainedAt) { sets.push('trained_at = ?'); binds.push(String(opts.trainedAt)); }
  } else if (opts.trainedAt) {
    sets.push('trained_at = ?'); binds.push(String(opts.trainedAt));
  }
  if (opts.recordedBy != null) { sets.push('recorded_by = ?'); binds.push(String(opts.recordedBy).slice(0, 80)); }
  if (!sets.length) return;
  binds.push(id);
  await env.DB.prepare(`UPDATE trainings SET ${sets.join(', ')} WHERE id = ?`).bind(...binds).run();
}

async function d1ListTrainings(env, opts) {
  const limit = Math.min(Math.max(parseInt(opts && opts.limit, 10) || 100, 1), 500);
  const clientId = opts && opts.clientId ? String(opts.clientId) : '';
  const date = opts && opts.date ? String(opts.date).slice(0, 10) : '';
  const month = opts && opts.month ? String(opts.month).slice(0, 7) : '';

  let sql = 'SELECT id, client_id, trained_at, trained_date, recorded_by, note, created_at FROM trainings';
  const binds = [];
  const where = [];
  if (clientId) { where.push('client_id = ?'); binds.push(clientId); }
  if (date) { where.push('trained_date = ?'); binds.push(date); }
  else if (month) {
    where.push('trained_date >= ? AND trained_date < ?');
    binds.push(month + '-01');
    const [y, m] = month.split('-').map(Number);
    const nm = m === 12 ? (y + 1) + '-01-01' : y + '-' + String(m + 1).padStart(2, '0') + '-01';
    binds.push(nm);
  }
  if (where.length) sql += ' WHERE ' + where.join(' AND ');
  sql += ' ORDER BY trained_at DESC LIMIT ?';
  binds.push(limit);
  const { results } = await env.DB.prepare(sql).bind(...binds).all();
  return { trainings: (results || []).map(trainingRowFromDb) };
}

async function d1TrainingsSummary(env, date, month) {
  const dayRes = await env.DB.prepare(
    'SELECT client_id, COUNT(*) AS n FROM trainings WHERE trained_date = ? GROUP BY client_id'
  ).bind(date).all();
  const [y, m] = month.split('-').map(Number);
  const nm = m === 12 ? (y + 1) + '-01-01' : y + '-' + String(m + 1).padStart(2, '0') + '-01';
  const monthRes = await env.DB.prepare(
    'SELECT client_id, COUNT(*) AS n FROM trainings WHERE trained_date >= ? AND trained_date < ? GROUP BY client_id'
  ).bind(month + '-01', nm).all();

  const todayByClient = {};
  let todayTotal = 0;
  for (const r of dayRes.results || []) {
    const n = Number(r.n) || 0;
    todayByClient[r.client_id] = n;
    todayTotal += n;
  }
  const monthByClient = {};
  let monthTotal = 0;
  for (const r of monthRes.results || []) {
    const n = Number(r.n) || 0;
    monthByClient[r.client_id] = n;
    monthTotal += n;
  }
  const { results: daySessions } = await env.DB.prepare(
    `SELECT id, client_id, trained_at, trained_date, recorded_by, note, created_at
     FROM trainings WHERE trained_date = ? ORDER BY trained_at DESC LIMIT 300`
  ).bind(date).all();

  return {
    todayByClient,
    monthByClient,
    todayTotal,
    monthTotal,
    daySessions: (daySessions || []).map(trainingRowFromDb)
  };
}

async function d1GetTrainingSheet(env, clientId) {
  const row = await env.DB.prepare(
    'SELECT client_id, data_json, updated_at, updated_by FROM training_sheets WHERE client_id = ?'
  ).bind(String(clientId)).first();
  if (!row) return { clientId: String(clientId), data: {}, updatedAt: null, updatedBy: null };
  let data = {};
  try { data = row.data_json ? JSON.parse(row.data_json) : {}; } catch (_) {}
  return { clientId: row.client_id, data, updatedAt: row.updated_at, updatedBy: row.updated_by };
}

async function d1SaveTrainingSheet(env, clientId, data, updatedBy) {
  const now = new Date().toISOString();
  const jsonStr = JSON.stringify(data && typeof data === 'object' ? data : {});
  await env.DB.prepare(
    `INSERT INTO training_sheets (client_id, data_json, updated_at, updated_by)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(client_id) DO UPDATE SET data_json=excluded.data_json, updated_at=excluded.updated_at, updated_by=excluded.updated_by`
  ).bind(String(clientId), jsonStr, now, updatedBy ? String(updatedBy).slice(0, 80) : null).run();
  return { clientId: String(clientId), data: data || {}, updatedAt: now, updatedBy: updatedBy || null };
}

async function handleListMembersFromD1(request, env, url) {
  const password = (url.searchParams.get('password') || '').trim();
  const auth = checkPassword(env, password);
  if (!auth.ok) return json({ error: auth.error }, auth.status);
  try {
    const all = await d1ListClients(env);
    const items = all.filter((c) => !c.deletedAt);
    return json({
      ok: true,
      count: items.length,
      active: items.filter((m) => m.computedStatus === 'activo' || m.computedStatus === 'a_expirar').length,
      members: items,
      source: 'd1'
    });
  } catch (e) {
    return json({ error: 'D1 read failed: ' + (e && e.message) }, 500);
  }
}

async function handleAdminData(request, env) {
  const body = await request.json().catch(() => null);
  if (!body) return json({ error: 'Invalid body' }, 400);
  const { password, action, data } = body;
  const adminName = String((body && body.adminName) || (data && data.adminName) || '').trim().slice(0, 80);
  const auth = checkPassword(env, (password || '').trim());
  if (!auth.ok) return json({ error: auth.error }, auth.status);

  if (!env.DB) {
    return json({ error: 'D1 not configured — create wakanda-db and set database_id in wrangler.toml' }, 503);
  }

  try {
    if (action === 'auth') {
      return json({ ok: true });
    }

    if (action === 'd1_get_clients' || action === 'list_clients') {
      const clients = await d1ListClients(env);
      return json({ ok: true, clients });
    }

    if (action === 'update_client' && data && data.id) {
      const clean = Object.assign({}, data);
      delete clean._daysLeft;
      delete clean._expiringSoon;
      delete clean._expired;
      delete clean.computedStatus;
      if (clean.memberNumber == null && clean.member_number == null) {
        // assign member number on first save if missing
        const existing = await env.DB.prepare('SELECT member_number FROM clients WHERE id = ?').bind(String(data.id)).first();
        if (!existing || existing.member_number == null) {
          clean.memberNumber = await d1NextMemberNumber(env);
        }
      }
      const saved = Object.assign({}, clean, { id: String(data.id) });
      await d1UpsertClient(env, saved);
      await d1Audit(env, 'save_client', 'client', String(data.id), saved.name || saved.nome || '', adminName);
      const refreshed = (await d1ListClients(env)).find((c) => c.id === String(data.id));
      return json({ ok: true, client: refreshed || saved });
    }

    if (action === 'delete_client' && data && data.id) {
      const hard = !!data.hard;
      const purge = !!data.purge;
      if (purge) await d1HardDeleteClient(env, data.id);
      else if (hard) await d1TrashClient(env, data.id);
      else await d1ArchiveClient(env, data.id);
      return json({ ok: true });
    }

    if (action === 'restore_client' && data && data.id) {
      await d1RestoreClient(env, data.id);
      return json({ ok: true });
    }

    if (action === 'add_training') {
      const t = await d1AddTraining(env, Object.assign({}, data || {}, { recordedBy: (data && data.recordedBy) || adminName }));
      return json({ ok: true, training: t });
    }

    if (action === 'delete_training' && data && data.id) {
      await d1DeleteTraining(env, data.id);
      return json({ ok: true });
    }

    if (action === 'update_training' && data && data.id) {
      await d1UpdateTraining(env, data);
      return json({ ok: true });
    }

    if (action === 'list_trainings') {
      const result = await d1ListTrainings(env, data || body);
      return json({ ok: true, ...result });
    }

    if (action === 'trainings_summary') {
      const date = String((data && data.date) || body.date || new Date().toISOString().slice(0, 10)).slice(0, 10);
      const month = String((data && data.month) || body.month || date.slice(0, 7)).slice(0, 7);
      const summary = await d1TrainingsSummary(env, date, month);
      return json({ ok: true, ...summary, date, month });
    }

    if (action === 'get_training_sheet' && data && data.clientId) {
      const sheet = await d1GetTrainingSheet(env, data.clientId);
      return json({ ok: true, sheet });
    }

    if (action === 'save_training_sheet' && data && data.clientId) {
      const sheet = await d1SaveTrainingSheet(env, data.clientId, data.data || {}, adminName);
      return json({ ok: true, sheet });
    }

    if (action === 'get_client_history' && data && data.clientId) {
      const res = await env.DB.prepare(
        `SELECT id, at, action, entity, entity_id, detail FROM audit_log
         WHERE entity_id = ? ORDER BY id DESC LIMIT 100`
      ).bind(String(data.clientId)).all();
      return json({ ok: true, history: res.results || [] });
    }

    // --- Academy videos (admin) ---
    if (action === 'list_academy_videos') {
      const videos = await d1ListAcademyVideos(env, { includeDeleted: !!(data && data.includeDeleted) });
      return json({ ok: true, videos });
    }

    if (action === 'save_academy_video' && data) {
      const saved = await d1SaveAcademyVideo(env, data);
      await d1Audit(env, 'save_academy_video', 'academy_video', saved.id, saved.title || '', adminName);
      return json({ ok: true, video: saved });
    }

    if (action === 'delete_academy_video' && data && data.id) {
      await d1SoftDeleteAcademyVideo(env, data.id);
      await d1Audit(env, 'delete_academy_video', 'academy_video', String(data.id), 'soft-delete', adminName);
      return json({ ok: true });
    }

    if (action === 'set_member_account' && data && data.id) {
      const result = await d1SetMemberAccount(env, data);
      await d1Audit(env, 'set_member_account', 'client', String(data.id), JSON.stringify({
        accountStatus: data.accountStatus,
        clearPassword: !!data.clearPassword
      }), adminName);
      return json({ ok: true, ...result });
    }

    return json({ error: 'Unknown action: ' + (action || '') }, 400);
  } catch (e) {
    console.error('handleAdminData', e);
    return json({ error: (e && e.message) || 'Server error' }, 500);
  }
}

/* ========== Member portal (Área do Membro) ========== */

const SESSION_TTL_MS = 14 * 24 * 60 * 60 * 1000; // 14 days
const PBKDF2_ITERATIONS = 100000;

function b64FromBuf(buf) {
  const bytes = new Uint8Array(buf);
  let s = '';
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s);
}

function bufFromB64(b64) {
  const s = atob(b64);
  const bytes = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i);
  return bytes.buffer;
}

async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    key,
    256
  );
  return b64FromBuf(salt) + ':' + b64FromBuf(bits);
}

async function verifyPassword(password, stored) {
  if (!stored || typeof stored !== 'string' || stored.indexOf(':') < 0) return false;
  const [saltB64, hashB64] = stored.split(':');
  if (!saltB64 || !hashB64) return false;
  try {
    const salt = bufFromB64(saltB64);
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
      key,
      256
    );
    const a = new Uint8Array(bits);
    const b = new Uint8Array(bufFromB64(hashB64));
    if (a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
    return diff === 0;
  } catch (_) {
    return false;
  }
}

function randomToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function bearerToken(request) {
  const h = request.headers.get('Authorization') || '';
  const m = h.match(/^Bearer\s+(.+)$/i);
  return m ? m[1].trim() : '';
}

function safeMember(row) {
  if (!row) return null;
  return {
    id: row.id,
    memberNumber: row.member_number,
    name: row.name,
    email: row.email,
    phone: row.phone,
    photoUrl: row.photo_url || null,
    planName: row.plan_name || row.pack || null,
    planStart: row.plan_start || null,
    planEnd: row.plan_end || null,
    membershipStatus: row.membership_status || null,
    accountStatus: row.account_status || null,
    lastLoginAt: row.last_login_at || null,
    classesTotal: row.classes_total != null ? row.classes_total : null,
    classesUsed: row.classes_used != null ? row.classes_used : 0
  };
}

async function d1FindClientByEmail(env, email) {
  const e = String(email || '').trim().toLowerCase();
  if (!e) return null;
  const res = await env.DB.prepare(
    `SELECT id, member_number, name, phone, email, photo_url, plan_name, pack,
            plan_start, plan_end, membership_status, account_status, last_login_at,
            password_hash, deleted_at, classes_total, classes_used
     FROM clients WHERE lower(email) = ? LIMIT 5`
  ).bind(e).all();
  const rows = res.results || [];
  // Prefer non-deleted
  const active = rows.find((r) => !r.deleted_at);
  return active || rows[0] || null;
}

async function d1CreateSession(env, clientId) {
  const token = randomToken();
  const now = new Date();
  const expires = new Date(now.getTime() + SESSION_TTL_MS);
  await env.DB.prepare(
    'INSERT INTO member_sessions (token, client_id, expires_at, created_at) VALUES (?, ?, ?, ?)'
  ).bind(token, String(clientId), expires.toISOString(), now.toISOString()).run();
  return { token, expiresAt: expires.toISOString() };
}

async function d1SessionClient(env, token) {
  if (!token) return null;
  const row = await env.DB.prepare(
    `SELECT s.token, s.client_id, s.expires_at, c.id, c.member_number, c.name, c.phone, c.email,
            c.photo_url, c.plan_name, c.pack, c.plan_start, c.plan_end, c.membership_status,
            c.account_status, c.last_login_at, c.deleted_at, c.classes_total, c.classes_used,
            c.password_hash
     FROM member_sessions s
     JOIN clients c ON c.id = s.client_id
     WHERE s.token = ? LIMIT 1`
  ).bind(token).first();
  if (!row) return null;
  if (row.deleted_at) return null;
  if (row.account_status === 'suspended') return null;
  if (row.expires_at && new Date(row.expires_at) < new Date()) {
    try {
      await env.DB.prepare('DELETE FROM member_sessions WHERE token = ?').bind(token).run();
    } catch (_) {}
    return null;
  }
  return row;
}

async function handleMemberRegister(request, env) {
  if (!env.DB) return json({ error: 'D1 not configured' }, 503);
  const body = await request.json().catch(() => null);
  if (!body) return json({ error: 'Invalid body' }, 400);
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  if (!email || !email.includes('@')) {
    return json({ error: 'Email inválido.' }, 400);
  }
  if (password.length < 6) {
    return json({ error: 'A palavra-passe deve ter no mínimo 6 caracteres.' }, 400);
  }

  const client = await d1FindClientByEmail(env, email);
  if (!client || client.deleted_at) {
    return json({
      error: 'A conta só pode ser criada com o email já associado ao seu registo de sócio.'
    }, 404);
  }
  if (client.account_status === 'suspended') {
    return json({ error: 'Esta conta está suspensa. Contacte o ginásio.' }, 403);
  }
  if (client.password_hash) {
    return json({
      error: 'Já existe uma conta com este email. Use Entrar ou recupere a palavra-passe no ginásio.'
    }, 409);
  }

  const password_hash = await hashPassword(password);
  const now = new Date().toISOString();
  await env.DB.prepare(
    `UPDATE clients SET password_hash = ?, account_status = 'active', updated_at = ? WHERE id = ?`
  ).bind(password_hash, now, client.id).run();

  const session = await d1CreateSession(env, client.id);
  const refreshed = await d1FindClientByEmail(env, email);
  return json({
    ok: true,
    token: session.token,
    expiresAt: session.expiresAt,
    member: safeMember(refreshed || client)
  });
}

async function handleMemberLogin(request, env) {
  if (!env.DB) return json({ error: 'D1 not configured' }, 503);
  const body = await request.json().catch(() => null);
  if (!body) return json({ error: 'Invalid body' }, 400);
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  if (!email || !password) {
    return json({ error: 'Email e palavra-passe são obrigatórios.' }, 400);
  }

  const client = await d1FindClientByEmail(env, email);
  if (!client || client.deleted_at || !client.password_hash) {
    return json({ error: 'Email ou palavra-passe incorrectos.' }, 401);
  }
  if (client.account_status === 'suspended') {
    return json({ error: 'Esta conta está suspensa. Contacte o ginásio.' }, 403);
  }

  const ok = await verifyPassword(password, client.password_hash);
  if (!ok) {
    return json({ error: 'Email ou palavra-passe incorrectos.' }, 401);
  }

  const now = new Date().toISOString();
  await env.DB.prepare(
    `UPDATE clients SET last_login_at = ?, account_status = COALESCE(NULLIF(account_status, ''), 'active'), updated_at = ? WHERE id = ?`
  ).bind(now, now, client.id).run();

  const session = await d1CreateSession(env, client.id);
  client.last_login_at = now;
  client.account_status = client.account_status || 'active';
  return json({
    ok: true,
    token: session.token,
    expiresAt: session.expiresAt,
    member: safeMember(client)
  });
}

async function handleMemberMe(request, env) {
  if (!env.DB) return json({ error: 'D1 not configured' }, 503);
  const token = bearerToken(request);
  const row = await d1SessionClient(env, token);
  if (!row) return json({ error: 'Sessão inválida ou expirada.' }, 401);
  return json({ ok: true, member: safeMember(row) });
}

async function handleMemberVideos(request, env) {
  if (!env.DB) return json({ error: 'D1 not configured' }, 503);
  const token = bearerToken(request);
  const row = await d1SessionClient(env, token);
  if (!row) return json({ error: 'Sessão inválida ou expirada.' }, 401);
  const videos = await d1ListAcademyVideos(env, { includeDeleted: false, publishedOnly: true });
  const signed = [];
  for (const v of videos) {
    signed.push(await toMemberVideoPayload(env, v));
  }
  return json({
    ok: true,
    videos: signed,
    playUrlTtlSec: MEMBER_PLAY_URL_TTL_SEC,
    signedDelivery: Boolean(env.CLOUDINARY_AUTH_TOKEN_KEY)
  });
}

async function handleMemberVideoUrl(request, env) {
  if (!env.DB) return json({ error: 'D1 not configured' }, 503);
  const token = bearerToken(request);
  const row = await d1SessionClient(env, token);
  if (!row) return json({ error: 'Sessão inválida ou expirada.' }, 401);
  const url = new URL(request.url);
  const id = (url.searchParams.get('id') || '').trim();
  if (!id) return json({ error: 'id obrigatório' }, 400);
  const videos = await d1ListAcademyVideos(env, { includeDeleted: false, publishedOnly: true });
  const v = videos.find((x) => x.id === id);
  if (!v) return json({ error: 'Vídeo não encontrado' }, 404);
  const payload = await toMemberVideoPayload(env, v);
  return json({ ok: true, video: payload, playUrlTtlSec: MEMBER_PLAY_URL_TTL_SEC });
}

async function handleMemberLogout(request, env) {
  if (!env.DB) return json({ error: 'D1 not configured' }, 503);
  const token = bearerToken(request);
  if (token) {
    try {
      await env.DB.prepare('DELETE FROM member_sessions WHERE token = ?').bind(token).run();
    } catch (_) {}
  }
  return json({ ok: true });
}

async function handleMemberChangePassword(request, env) {
  if (!env.DB) return json({ error: 'D1 not configured' }, 503);
  const token = bearerToken(request);
  const row = await d1SessionClient(env, token);
  if (!row) return json({ error: 'Sessão inválida ou expirada.' }, 401);

  let body;
  try {
    body = await request.json();
  } catch (_) {
    return json({ error: 'JSON inválido' }, 400);
  }
  const currentPassword = String(body.currentPassword || body.current || '').trim();
  const newPassword = String(body.newPassword || body.new || '').trim();
  if (!currentPassword || !newPassword) {
    return json({ error: 'Palavra-passe actual e nova são obrigatórias.' }, 400);
  }
  if (newPassword.length < 6) {
    return json({ error: 'A nova palavra-passe deve ter pelo menos 6 caracteres.' }, 400);
  }
  if (!row.password_hash) {
    return json({ error: 'Conta sem palavra-passe definida.' }, 400);
  }
  const ok = await verifyPassword(currentPassword, row.password_hash);
  if (!ok) {
    return json({ error: 'Palavra-passe actual incorrecta.' }, 400);
  }
  const password_hash = await hashPassword(newPassword);
  const now = new Date().toISOString();
  await env.DB.prepare(
    `UPDATE clients SET password_hash = ?, updated_at = ? WHERE id = ?`
  ).bind(password_hash, now, row.id).run();
  return json({ ok: true });
}

/* ---------- Signed Cloudinary play URLs (member) ---------- */

function extractCloudinaryPublicId(urlOrId) {
  if (!urlOrId) return '';
  const s = String(urlOrId).trim();
  if (!s) return '';
  if (s.indexOf('://') === -1 && s.indexOf('/') >= 0) return s.replace(/\.[a-z0-9]+$/i, '');
  if (s.indexOf('://') === -1) return s;
  // https://res.cloudinary.com/<cloud>/video/upload/v123/folder/id.mp4
  const m = s.match(/\/(?:video|image|raw)\/(?:upload|authenticated)\/(?:v\d+\/)?(.+?)(?:\.[a-z0-9]+)?(?:\?|$)/i);
  if (m && m[1]) return m[1].replace(/\.[a-z0-9]+$/i, '');
  return '';
}

function hexToBytes(hex) {
  const clean = String(hex || '').replace(/\s+/g, '');
  if (!clean || clean.length % 2 !== 0 || /[^0-9a-fA-F]/.test(clean)) return null;
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(clean.substr(i * 2, 2), 16);
  return out;
}

function bufferToHex(buf) {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/** Cloudinary URL auth token (exp + acl). Key must be hex from Console → Security. */
async function cloudinaryAuthToken(hexKey, opts) {
  const keyBytes = hexToBytes(hexKey);
  if (!keyBytes) throw new Error('CLOUDINARY_AUTH_TOKEN_KEY must be a hex string from Cloudinary Security');
  const now = Math.floor(Date.now() / 1000);
  const exp = opts.exp || now + (opts.ttlSec || MEMBER_PLAY_URL_TTL_SEC);
  const acl = opts.acl;
  if (!acl) throw new Error('acl required');
  // Field order is part of the signed payload: st, exp, acl (Cloudinary AuthToken)
  const toSign = ['st=' + now, 'exp=' + exp, 'acl=' + cloudinaryAclEscape(acl)].join('~');
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyBytes,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', cryptoKey, new TextEncoder().encode(toSign));
  const hmac = bufferToHex(sig);
  const full = toSign + '~hmac=' + hmac;
  return {
    token: full,
    exp,
    query: '__cld_token__=' + full
  };
}

function cloudinaryAclEscape(acl) {
  // Mirror Cloudinary SDK escape_to_lower: encodeURIComponent then lowercase hex escapes
  return encodeURIComponent(acl).replace(/%[0-9A-F]{2}/g, (m) => m.toLowerCase());
}

/**
 * Build a time-limited play URL for members.
 * - Never exposes stored permanent URL in the member API payload (see toMemberVideoPayload).
 * - With CLOUDINARY_AUTH_TOKEN_KEY: appends __cld_token__ (exp ~2h). Enforce in Cloudinary Security.
 * - Without key: still rebuilds URL from public_id only (session still required to get the list).
 */
async function buildMemberPlayUrl(env, video) {
  const cloud = env.CLOUDINARY_CLOUD_NAME || 'qcyzyqdm';
  const publicId =
    extractCloudinaryPublicId(video.cloudinaryPublicId) ||
    extractCloudinaryPublicId(video.cloudinaryUrl);
  const ttl = MEMBER_PLAY_URL_TTL_SEC;
  const expiresAt = new Date(Date.now() + ttl * 1000).toISOString();

  let baseUrl = '';
  if (publicId) {
    baseUrl = `https://res.cloudinary.com/${cloud}/video/upload/${publicId}`;
  } else if (video.cloudinaryUrl) {
    baseUrl = String(video.cloudinaryUrl).split('?')[0];
  } else {
    return { playUrl: null, expiresAt: null, signed: false };
  }

  const authKey = (env.CLOUDINARY_AUTH_TOKEN_KEY || '').trim();
  if (authKey && publicId) {
    try {
      const acl = '/video/upload/' + publicId + '*';
      const tok = await cloudinaryAuthToken(authKey, { ttlSec: ttl, acl });
      const sep = baseUrl.indexOf('?') >= 0 ? '&' : '?';
      return {
        playUrl: baseUrl + sep + tok.query,
        expiresAt: new Date(tok.exp * 1000).toISOString(),
        signed: true
      };
    } catch (e) {
      console.error('auth token failed', e && e.message);
    }
  }

  return { playUrl: baseUrl, expiresAt, signed: false };
}

/** Safe member-facing video object (no permanent Cloudinary URL / public_id). */
async function toMemberVideoPayload(env, v) {
  const play = await buildMemberPlayUrl(env, v);
  return {
    id: v.id,
    title: v.title,
    titleEn: v.titleEn || null,
    description: v.description || null,
    descriptionEn: v.descriptionEn || null,
    thumbnailUrl: v.thumbnailUrl || null,
    sortOrder: v.sortOrder != null ? v.sortOrder : 0,
    publishedAt: v.publishedAt || null,
    playUrl: play.playUrl,
    expiresAt: play.expiresAt,
    signed: play.signed
  };
}

/* ---------- Academy videos D1 ---------- */

function rowToAcademyVideo(r) {
  if (!r) return null;
  return {
    id: r.id,
    title: r.title,
    titleEn: r.title_en || null,
    description: r.description || null,
    descriptionEn: r.description_en || null,
    cloudinaryPublicId: r.cloudinary_public_id || null,
    cloudinaryUrl: r.cloudinary_url,
    thumbnailUrl: r.thumbnail_url || null,
    sortOrder: r.sort_order != null ? r.sort_order : 0,
    publishedAt: r.published_at || null,
    createdAt: r.created_at || null,
    updatedAt: r.updated_at || null,
    deletedAt: r.deleted_at || null
  };
}

async function d1ListAcademyVideos(env, opts) {
  opts = opts || {};
  let sql = `SELECT id, title, title_en, description, description_en,
                    cloudinary_public_id, cloudinary_url, thumbnail_url,
                    sort_order, published_at, created_at, updated_at, deleted_at
             FROM academy_videos WHERE 1=1`;
  if (!opts.includeDeleted) sql += ' AND deleted_at IS NULL';
  if (opts.publishedOnly) sql += ' AND (published_at IS NULL OR published_at <= datetime(\'now\'))';
  sql += ' ORDER BY sort_order ASC, published_at DESC, created_at DESC';
  const res = await env.DB.prepare(sql).all();
  return (res.results || []).map(rowToAcademyVideo);
}

async function d1SaveAcademyVideo(env, data) {
  const now = new Date().toISOString();
  const id = String(data.id || ('vid_' + randomToken().slice(0, 12)));
  const title = String(data.title || data.titlePt || '').trim();
  if (!title) throw new Error('Título obrigatório');
  const url = String(data.cloudinaryUrl || data.cloudinary_url || '').trim();
  if (!url) throw new Error('URL Cloudinary obrigatória');

  const existing = await env.DB.prepare('SELECT id, created_at FROM academy_videos WHERE id = ?').bind(id).first();
  const createdAt = (existing && existing.created_at) || now;

  await env.DB.prepare(
    `INSERT INTO academy_videos (
      id, title, title_en, description, description_en,
      cloudinary_public_id, cloudinary_url, thumbnail_url,
      sort_order, published_at, created_at, updated_at, deleted_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)
    ON CONFLICT(id) DO UPDATE SET
      title=excluded.title,
      title_en=excluded.title_en,
      description=excluded.description,
      description_en=excluded.description_en,
      cloudinary_public_id=excluded.cloudinary_public_id,
      cloudinary_url=excluded.cloudinary_url,
      thumbnail_url=excluded.thumbnail_url,
      sort_order=excluded.sort_order,
      published_at=excluded.published_at,
      updated_at=excluded.updated_at,
      deleted_at=NULL`
  ).bind(
    id,
    title,
    data.titleEn || data.title_en || null,
    data.description || null,
    data.descriptionEn || data.description_en || null,
    data.cloudinaryPublicId || data.cloudinary_public_id || null,
    url,
    data.thumbnailUrl || data.thumbnail_url || null,
    data.sortOrder != null ? Number(data.sortOrder) : (data.sort_order != null ? Number(data.sort_order) : 0),
    data.publishedAt || data.published_at || now,
    createdAt,
    now
  ).run();

  const row = await env.DB.prepare('SELECT * FROM academy_videos WHERE id = ?').bind(id).first();
  return rowToAcademyVideo(row);
}

async function d1SoftDeleteAcademyVideo(env, id) {
  const now = new Date().toISOString();
  await env.DB.prepare(
    'UPDATE academy_videos SET deleted_at = ?, updated_at = ? WHERE id = ?'
  ).bind(now, now, String(id)).run();
}

async function d1SetMemberAccount(env, data) {
  const id = String(data.id);
  const now = new Date().toISOString();
  if (data.clearPassword) {
    await env.DB.prepare(
      `UPDATE clients SET password_hash = NULL, account_status = ?, updated_at = ? WHERE id = ?`
    ).bind(data.accountStatus || 'pending', now, id).run();
  } else if (data.accountStatus != null) {
    await env.DB.prepare(
      `UPDATE clients SET account_status = ?, updated_at = ? WHERE id = ?`
    ).bind(String(data.accountStatus), now, id).run();
  }
  if (data.accountStatus === 'suspended' || data.clearPassword) {
    await env.DB.prepare('DELETE FROM member_sessions WHERE client_id = ?').bind(id).run();
  }
  return { id, accountStatus: data.accountStatus || null, passwordCleared: !!data.clearPassword };
}
