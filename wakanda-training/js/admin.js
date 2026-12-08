/**
 * Wakanda Training — Admin Panel
 * Drafts → localStorage | Publish → Cloudflare Worker → Cloudinary catalog.json
 */
(function () {
  'use strict';

  // ---------- CONFIG (edit after Worker deploy) ----------
  const API_BASE = 'https://wakanda-publish.workersdevao.workers.dev';
  const PUBLISH_URL = API_BASE + '/publish';
  const CATALOG_API = API_BASE + '/catalog'; // KV-backed (not Cloudinary CDN)
  const CLOUD_NAME = 'ogtzpc3v';
  const UPLOAD_PRESET = 'wakanda_unsigned'; // create in Cloudinary dashboard (unsigned)
  const CLOUD_FOLDER = 'wakanda-training';
  const CATALOG_URL = `https://res.cloudinary.com/${CLOUD_NAME}/raw/upload/${CLOUD_FOLDER}/catalog.json`;
  const CATALOG_V1 = `https://res.cloudinary.com/${CLOUD_NAME}/raw/upload/v1/${CLOUD_FOLDER}/catalog.json`;

  // Session / draft keys
  const AUTH_KEY = 'wt_admin_auth';
  const DRAFT_PRODUCTS = 'wt_products_override';
  const DRAFT_ZONES = 'wt_zones_override';
  const DRAFT_TEXTS = 'wt_texts_override';
  const DRAFT_IMAGES = 'wt_images_override';
  const DRAFT_HERO = 'wt_hero_override';
  const DRAFT_SECTIONS = 'wt_sections_override';
  const MEDIA_LIB = 'wt_media_library';

  // Default admin password — CHANGE after handoff (or use Worker secret only)
  // For first login before Worker is set, this local gate is used.
  const LOCAL_FALLBACK_PASSWORD = 'wakanda2026';

  // Site image slots — grouped by page in admin (match data-site-img / data-site-img-bg)
  // page: section heading in “Imagens do site”; label: short slot name under that page
  const SITE_IMAGE_SLOTS = [
    /* Global (shared across pages) */
    { page: 'Global (partilhado)', key: 'footer-bg', label: 'Footer · Fundo', hint: 'Rodapé em todas as páginas' },
    { page: 'Global (partilhado)', key: 'modalidades-hero', label: 'Hero / CTA partilhado', hint: 'Banner usado em Modalidades, Preçário, Sobre, Horários, Inscrição, etc.' },

    /* Loja */
    { page: 'Loja', key: 'hero-loja', label: 'Hero', hint: 'Fundo do banner da Loja' },

    /* Contacto */
    { page: 'Contacto', key: 'contacto-1', label: 'Espaço 1', hint: 'Galeria do ginásio' },
    { page: 'Contacto', key: 'contacto-2', label: 'Espaço 2', hint: 'Galeria do ginásio' },
    { page: 'Contacto', key: 'contacto-3', label: 'Espaço 3', hint: 'Galeria do ginásio (larga)' },

    /* Projetos */
    { page: 'Projetos', key: 'gordus', label: 'Gordus Project', hint: 'Imagem principal do projecto Gordus' },

    /* Preçário */
    { page: 'Preçário', key: 'precario-wilson', label: 'Aulas personalizadas · foto', hint: 'Foto da secção Coach Wilson / aulas personalizadas presenciais' },

    /* Inscrição */
    { page: 'Inscrição', key: 'inscricao-aside-1', label: 'Aside · foto 1', hint: 'Coluna lateral do formulário' },
    { page: 'Inscrição', key: 'inscricao-aside-2', label: 'Aside · foto 2', hint: 'Coluna lateral do formulário' },

    /* Sobre Nós · equipa (static fallback cards) */
    { page: 'Sobre Nós', key: 'sobre-coach-1', label: 'Equipa · foto 1', hint: 'Romário N\'gama (ou substituto)' },
    { page: 'Sobre Nós', key: 'sobre-coach-2', label: 'Equipa · foto 2', hint: 'Coach' },
    { page: 'Sobre Nós', key: 'sobre-coach-3', label: 'Equipa · foto 3', hint: 'Coach' },
    { page: 'Sobre Nós', key: 'sobre-coach-4', label: 'Equipa · foto 4', hint: 'Wilson Benjamim — Head Coach' },
    { page: 'Sobre Nós', key: 'sobre-coach-5', label: 'Equipa · foto 5', hint: 'Sérgio Monteiro' },
    { page: 'Sobre Nós', key: 'sobre-coach-6', label: 'Equipa · foto 6', hint: 'Coach' },
    { page: 'Sobre Nós', key: 'sobre-espaco-1', label: 'Espaço · foto 1', hint: 'Secção do espaço' },
    { page: 'Sobre Nós', key: 'sobre-espaco-2', label: 'Espaço · foto 2', hint: 'Secção do espaço' },

    /* Empresas / Corporate */
    { page: 'Empresas', key: 'corp-hero', label: 'Hero', hint: 'Banner da página' },
    { page: 'Empresas', key: 'corp-cta', label: 'CTA · fundo', hint: 'Faixa CTA final' },
    { page: 'Empresas', key: 'corp-block-1', label: 'Bloco 1', hint: 'Team Building' },
    { page: 'Empresas', key: 'corp-block-2', label: 'Bloco 2', hint: 'Eventos corporativos' },
    { page: 'Empresas', key: 'corp-block-3', label: 'Bloco 3', hint: 'Ginástica laboral' },
    { page: 'Empresas', key: 'corp-block-4', label: 'Bloco 4', hint: 'Palestras' },
    { page: 'Empresas', key: 'corp-block-5', label: 'Bloco 5', hint: 'Coaching' },
    { page: 'Empresas', key: 'corp-block-6', label: 'Bloco 6', hint: 'Formação SST' },
    { page: 'Empresas', key: 'corp-1', label: 'Galeria · 1', hint: 'G-Corporate' },
    { page: 'Empresas', key: 'corp-2', label: 'Galeria · 2', hint: 'G-Corporate' },
    { page: 'Empresas', key: 'corp-3', label: 'Galeria · 3', hint: 'G-Corporate' },
    { page: 'Empresas', key: 'corp-4', label: 'Galeria · 4', hint: 'G-Corporate' },
    { page: 'Empresas', key: 'corp-5', label: 'Galeria · 5', hint: 'G-Corporate' },
    { page: 'Empresas', key: 'corp-6', label: 'Galeria · 6', hint: 'G-Corporate' },
    { page: 'Empresas', key: 'corp-7', label: 'Galeria · 7', hint: 'G-Corporate' },
    { page: 'Empresas', key: 'corp-8', label: 'Galeria · 8', hint: 'G-Corporate' },
    { page: 'Empresas', key: 'corp-9', label: 'Galeria · 9', hint: 'G-Corporate' },
    { page: 'Empresas', key: 'corp-10', label: 'Galeria · 10', hint: 'G-Corporate' },
    { page: 'Empresas', key: 'corp-11', label: 'Galeria · 11', hint: 'G-Corporate' },
    { page: 'Empresas', key: 'corp-12', label: 'Galeria · 12', hint: 'G-Corporate' }
  ];

  // ---------- State ----------
  let products = [];
  let zones = [];
  let texts = { pt: {}, en: {} };
  let siteImages = {};
  let mediaLibrary = [];
  let heroSlides = []; // [{ type:'photo', url, publicId?, alt? }]
  let sections = { home_modalities: [], coaches: [], resultados: [], home_event: null }; // Phase 3 + featured event
  let pickingModIndex = null; // media pick target for modality image
  let pickingCoachIndex = null;
  let pickingResIndex = null;
  let pickingHomeEvent = false; // media pick target for homepage featured event
  let editingId = null;
  let pickingSlot = null; // when choosing media for a site slot
  let submissions = [];
  let inboxFilter = 'open';
  let members = [];
  let clientFilter = 'all';
  let editingMemberId = null;

  // ---------- DOM helpers ----------
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  function toast(msg, type = '') {
    const el = $('#admin-toast');
    if (!el) return;
    el.textContent = msg;
    el.className = 'admin-toast show' + (type ? ' ' + type : '');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 2800);
  }

  function formatPrice(n) {
    return Number(n).toLocaleString('pt-AO') + ' KZ';
  }

  // ---------- Auth ----------
  // AUTH_KEY alone is not enough — a stored API password is required (set only after Worker accepts it).
  const PUBLISH_PWD_KEY = 'wt_publish_pwd';

  function getAdminPassword() {
    return (
      sessionStorage.getItem(PUBLISH_PWD_KEY) ||
      localStorage.getItem(PUBLISH_PWD_KEY) ||
      ''
    );
  }

  function isAuthed() {
    const flag =
      sessionStorage.getItem(AUTH_KEY) === '1' ||
      localStorage.getItem(AUTH_KEY) === '1';
    return flag && !!getAdminPassword();
  }

  function setAuthed(remember) {
    sessionStorage.setItem(AUTH_KEY, '1');
    if (remember) localStorage.setItem(AUTH_KEY, '1');
    else localStorage.removeItem(AUTH_KEY);
  }

  function clearAuthFlags() {
    sessionStorage.removeItem(AUTH_KEY);
    localStorage.removeItem(AUTH_KEY);
  }

  function clearPublishPassword() {
    sessionStorage.removeItem(PUBLISH_PWD_KEY);
    localStorage.removeItem(PUBLISH_PWD_KEY);
  }

  function clearAllAuth() {
    clearAuthFlags();
    clearPublishPassword();
  }

  function logout() {
    clearAllAuth();
    location.reload();
  }

  function setPublishPassword(pwd, remember) {
    if (!pwd) return;
    sessionStorage.setItem(PUBLISH_PWD_KEY, pwd);
    if (remember) localStorage.setItem(PUBLISH_PWD_KEY, pwd);
    else localStorage.removeItem(PUBLISH_PWD_KEY);
  }

  /** Worker rejected password — kick back to login (no stale session). */
  function forceReLogin(message) {
    clearAllAuth();
    const shell = $('#admin-shell');
    if (shell) {
      shell.classList.remove('is-open');
      shell.style.display = 'none';
    }
    const login = $('#admin-login');
    if (login) {
      login.classList.remove('hidden');
      login.style.display = '';
    }
    const err = $('#login-error');
    if (err && message) err.textContent = message;
    toast(message || 'Sessão inválida — entra de novo', 'error');
  }

  /**
   * Verify password with Worker (GET /submissions).
   * Returns { ok: true } | { ok: false, reason: 'invalid'|'network'|'server' }
   */
  async function verifyPasswordWithWorker(pwd) {
    try {
      const res = await fetch(
        API_BASE +
          '/submissions?password=' +
          encodeURIComponent(pwd) +
          '&filter=all',
        { cache: 'no-store' }
      );
      if (res.status === 401) return { ok: false, reason: 'invalid' };
      if (!res.ok) return { ok: false, reason: 'server', status: res.status };
      return { ok: true };
    } catch (e) {
      return { ok: false, reason: 'network', error: e };
    }
  }

  async function tryLogin() {
    const input = $('#login-password');
    const err = $('#login-error');
    const btn = $('#login-form button[type="submit"]');
    const remember = $('#login-remember')?.checked;
    const pwd = (input?.value || '').trim();
    if (err) err.textContent = '';
    if (!pwd) {
      if (err) err.textContent = 'Introduz a password.';
      return;
    }

    if (btn) {
      btn.disabled = true;
      btn.textContent = 'A validar…';
    }

    const result = await verifyPasswordWithWorker(pwd);

    if (btn) {
      btn.disabled = false;
      btn.textContent = 'Entrar';
    }

    if (result.ok) {
      setAuthed(!!remember);
      setPublishPassword(pwd, !!remember);
      showShell();
      loadAll();
      return;
    }

    // Worker unreachable: allow exact local emergency password only (not any long string)
    if (result.reason === 'network' || result.reason === 'server') {
      if (pwd === LOCAL_FALLBACK_PASSWORD) {
        setAuthed(!!remember);
        setPublishPassword(pwd, !!remember);
        showShell();
        loadAll();
        if (err) {
          err.textContent =
            'Servidor indisponível — sessão local de emergência. API (inbox/publicar) pode falhar.';
        }
        return;
      }
      if (err) {
        err.textContent =
          result.reason === 'network'
            ? 'Sem ligação ao servidor. Tenta de novo.'
            : 'Servidor indisponível. Tenta de novo.';
      }
      return;
    }

    // Invalid password
    clearAllAuth();
    if (err) err.textContent = 'Password incorrecta.';
  }

  function showShell() {
    const login = $('#admin-login');
    if (login) {
      login.classList.add('hidden');
      login.style.display = 'none';
    }
    const shell = $('#admin-shell');
    if (shell) {
      shell.classList.add('is-open');
      shell.style.display = 'flex';
    }
  }

  function showLoginOnly() {
    const shell = $('#admin-shell');
    if (shell) {
      shell.classList.remove('is-open');
      shell.style.display = 'none';
    }
    const login = $('#admin-login');
    if (login) {
      login.classList.remove('hidden');
      login.style.display = '';
    }
  }

  // ---------- Storage ----------
  function loadDrafts() {
    try {
      const p = localStorage.getItem(DRAFT_PRODUCTS);
      const z = localStorage.getItem(DRAFT_ZONES);
      const t = localStorage.getItem(DRAFT_TEXTS);
      const i = localStorage.getItem(DRAFT_IMAGES);
      const h = localStorage.getItem(DRAFT_HERO);
      const s = localStorage.getItem(DRAFT_SECTIONS);
      const m = localStorage.getItem(MEDIA_LIB);
      if (p) products = JSON.parse(p);
      if (z) zones = JSON.parse(z);
      if (t) texts = JSON.parse(t);
      if (i) siteImages = JSON.parse(i);
      if (h) heroSlides = JSON.parse(h);
      if (s) sections = JSON.parse(s);
      if (m) mediaLibrary = JSON.parse(m);
    } catch (e) {
      console.warn('Draft load error', e);
    }
  }

  function seedFromDefaults() {
    const d = window.WT_DEFAULTS || {};
    if (!products.length) products = JSON.parse(JSON.stringify(d.products || []));
    if (!zones.length) zones = JSON.parse(JSON.stringify(d.zones || []));
    if (!Object.keys(texts.pt || {}).length && !Object.keys(texts.en || {}).length) {
      texts = JSON.parse(JSON.stringify(d.texts || { pt: {}, en: {} }));
    }
    if (!Object.keys(siteImages).length) {
      siteImages = JSON.parse(JSON.stringify(d.images || {}));
    }
  }

  async function loadRemoteCatalog() {
    // Worker /catalog first (fresh KV). Cloudinary unversioned raw is often CDN-stale for days.
    const urls = [
      CATALOG_API + '?t=' + Date.now(),
      CATALOG_V1 + '?t=' + Date.now()
    ];
    try {
      const last = localStorage.getItem('wt_catalog_url');
      if (last && last.indexOf('/raw/upload/wakanda-training/catalog.json') === -1) {
        urls.push(last);
      }
    } catch (_) {}
    urls.push(CATALOG_URL + '?t=' + Date.now());

    for (const url of urls) {
      try {
        const res = await fetch(url, { cache: 'no-store', mode: 'cors' });
        if (!res.ok) continue;
        const data = await res.json();
        if (!data || !Array.isArray(data.products)) continue;

        // Remote wins when there is no local draft
        if (!localStorage.getItem(DRAFT_PRODUCTS) && data.products.length) {
          products = data.products;
        }
        if (!localStorage.getItem(DRAFT_ZONES) && Array.isArray(data.zones)) {
          zones = data.zones;
        }
        if (!localStorage.getItem(DRAFT_TEXTS) && data.texts) {
          texts = data.texts;
        }
        if (!localStorage.getItem(DRAFT_IMAGES) && data.images) {
          siteImages = data.images;
        }
        if (!localStorage.getItem(DRAFT_HERO) && Array.isArray(data.hero)) {
          heroSlides = data.hero;
        }
        if (!localStorage.getItem(DRAFT_SECTIONS) && data.sections) {
          sections = data.sections;
        }
        updateStatus(data.updatedAt || 'remoto');
        return true;
      } catch (_) {
        // try next URL
      }
    }
    return false;
  }

  function saveDrafts() {
    localStorage.setItem(DRAFT_PRODUCTS, JSON.stringify(products));
    localStorage.setItem(DRAFT_ZONES, JSON.stringify(zones));
    localStorage.setItem(DRAFT_TEXTS, JSON.stringify(texts));
    localStorage.setItem(DRAFT_IMAGES, JSON.stringify(siteImages));
    localStorage.setItem(DRAFT_HERO, JSON.stringify(heroSlides));
    localStorage.setItem(DRAFT_SECTIONS, JSON.stringify(sections));
    localStorage.setItem(MEDIA_LIB, JSON.stringify(mediaLibrary));
    toast('Rascunho guardado neste dispositivo', 'success');
    updateStatus('rascunho local');
  }

  function formatStatusTime(iso) {
    if (!iso || typeof iso !== 'string') return null;
    if (/^\d{4}-\d{2}-\d{2}T/.test(iso)) {
      const d = new Date(iso);
      if (isNaN(d.getTime())) return iso;
      return d.toLocaleString('pt-AO', {
        day: '2-digit',
        month: '2-digit',
        year: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
    return iso;
  }

  function updateStatus(label) {
    const el = $('#admin-status-text');
    if (!el) return;
    if (!label) {
      el.innerHTML = '<strong>—</strong>';
      return;
    }
    const formatted = formatStatusTime(label);
    if (formatted && formatted !== label && /^\d{4}-\d{2}-\d{2}T/.test(label)) {
      el.innerHTML =
        '<span style="color:var(--admin-muted);font-size:0.65rem;">Catálogo</span><strong>' +
        formatted +
        '</strong>';
      return;
    }
    if (label === 'rascunho local') {
      el.innerHTML =
        '<span style="color:var(--admin-muted);font-size:0.65rem;">Estado</span><strong>Rascunho local</strong>';
      return;
    }
    if (label === 'publicado' || label === 'remoto') {
      el.innerHTML =
        '<span style="color:var(--admin-muted);font-size:0.65rem;">Catálogo</span><strong>' +
        (label === 'publicado' ? 'Publicado agora' : 'Remoto') +
        '</strong>';
      return;
    }
    el.innerHTML = '<strong>' + (formatted || label) + '</strong>';
  }

  // ---------- Tabs / sidebar nav ----------
  function switchPanel(name) {
    $$('.admin-nav-item[data-panel]').forEach((t) => {
      t.classList.toggle('active', t.dataset.panel === name);
    });
    $$('.admin-panel').forEach((p) => p.classList.remove('active'));
    const panel = $('#panel-' + name);
    if (panel) panel.classList.add('active');
    if (name === 'clients') loadMembers();
    if (name === 'inbox') loadInbox();
  }

  function initTabs() {
    $$('.admin-nav-item[data-panel]').forEach((tab) => {
      tab.addEventListener('click', () => switchPanel(tab.dataset.panel));
    });
  }

  // ---------- Products CRUD ----------
  function renderProducts() {
    const sorted = [...products].sort((a, b) => (a.order || 0) - (b.order || 0));
    const list = $('#product-list');
    const tbody = $('#product-table-body');

    if (list) {
      list.innerHTML = sorted.map((p) => `
        <div class="product-card-admin ${p.active === false ? 'inactive' : ''}" data-id="${p.id}">
          <img src="${resolveImg(p.image)}" alt="" loading="lazy" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2264%22 height=%2264%22><rect fill=%22%23111%22 width=%2264%22 height=%2264%22/></svg>'" />
          <div class="meta">
            <h3>${esc(p.name)}</h3>
            <p>${esc(p.category || '')} ${p.sizes ? '· tamanhos' : ''}</p>
            <div class="price">${formatPrice(p.price)}</div>
            ${p.active === false ? '<span class="badge off">Inactivo</span>' : '<span class="badge">Activo</span>'}
          </div>
          <div class="actions">
            <button type="button" class="btn btn-sm btn-ghost" data-edit="${p.id}">Editar</button>
            <button type="button" class="btn btn-sm btn-danger" data-del="${p.id}">Apagar</button>
          </div>
        </div>
      `).join('') || '<p class="text-muted">Nenhum produto.</p>';
    }

    if (tbody) {
      tbody.innerHTML = sorted.map((p) => `
        <tr class="${p.active === false ? 'inactive' : ''}">
          <td><img src="${resolveImg(p.image)}" alt="" /></td>
          <td>${esc(p.name)}</td>
          <td>${formatPrice(p.price)}</td>
          <td>${esc(p.category || '')}</td>
          <td>${p.active === false ? '<span class="badge off">Off</span>' : '<span class="badge">On</span>'}</td>
          <td class="row-actions">
            <button type="button" class="btn btn-sm btn-ghost" data-edit="${p.id}">Editar</button>
            <button type="button" class="btn btn-sm btn-danger" data-del="${p.id}">Apagar</button>
          </td>
        </tr>
      `).join('');
    }

    $$('[data-edit]').forEach((btn) => {
      btn.addEventListener('click', () => openProductModal(btn.dataset.edit));
    });
    $$('[data-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (confirm('Apagar este produto do catálogo?')) {
          products = products.filter((p) => p.id !== btn.dataset.del);
          renderProducts();
          toast('Produto removido (guarda rascunho ou publica)');
        }
      });
    });

    const countEl = $('#stat-products');
    if (countEl) countEl.textContent = products.filter((p) => p.active !== false).length;
  }

  function resolveImg(src) {
    if (!src) return '';
    if (src.startsWith('data:')) return src;
    if (src.startsWith('http')) {
      // Admin thumbs: light delivery transform so 4MB PNGs do not freeze the panel
      const marker = '/image/upload/';
      const idx = src.indexOf(marker);
      if (idx === -1) return src;
      const after = src.slice(idx + marker.length);
      const firstSeg = (after.split('/')[0] || '');
      if (firstSeg && !/^v\d+$/.test(firstSeg)) return src;
      return src.slice(0, idx + marker.length) + 'f_auto,q_auto,c_limit,w_480/' + after;
    }
    // admin is at /admin.html → images relative from root
    if (src.startsWith('images/')) return src;
    return src;
  }

  function esc(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function openProductModal(id) {
    editingId = id || null;
    const p = id ? products.find((x) => x.id === id) : null;
    $('#modal-product-title').textContent = p ? 'Editar produto' : 'Novo produto';
    $('#f-name').value = p?.name || '';
    $('#f-name-en').value = p?.name_en || '';
    $('#f-desc').value = p?.description || '';
    $('#f-desc-en').value = p?.description_en || '';
    $('#f-price').value = p?.price ?? '';
    $('#f-category').value = p?.category || 'accessories';
    $('#f-image').value = p?.image || '';
    $('#f-sizes').value = (p?.sizes || []).join(', ');
    $('#f-active').checked = p ? p.active !== false : true;
    $('#f-order').value = p?.order ?? products.length + 1;
    $('#product-modal')?.classList.add('open');
  }

  function closeProductModal() {
    $('#product-modal')?.classList.remove('open');
    editingId = null;
  }

  function saveProductFromForm() {
    const name = $('#f-name').value.trim();
    const price = parseInt($('#f-price').value, 10);
    if (!name || isNaN(price)) {
      toast('Nome e preço são obrigatórios', 'error');
      return;
    }
    const sizesRaw = $('#f-sizes').value.trim();
    const sizes = sizesRaw
      ? sizesRaw.split(/[,;]/).map((s) => s.trim()).filter(Boolean)
      : null;

    const obj = {
      id: editingId || ('p-' + Date.now().toString(36)),
      name,
      name_en: $('#f-name-en').value.trim() || name,
      description: $('#f-desc').value.trim(),
      description_en: $('#f-desc-en').value.trim(),
      price,
      category: $('#f-category').value,
      image: $('#f-image').value.trim(),
      sizes,
      active: $('#f-active').checked,
      order: parseInt($('#f-order').value, 10) || 0
    };

    if (editingId) {
      const idx = products.findIndex((p) => p.id === editingId);
      if (idx >= 0) products[idx] = obj;
    } else {
      products.push(obj);
    }
    closeProductModal();
    renderProducts();
    toast('Produto actualizado');
  }

  // ---------- Zones ----------
  function renderZones() {
    const wrap = $('#zones-list');
    if (!wrap) return;
    wrap.innerHTML = zones.map((z, i) => `
      <div class="zone-row" data-i="${i}">
        <input type="text" value="${esc(z.name)}" data-zone-name="${i}" placeholder="Zona" />
        <input type="number" inputmode="decimal" value="${z.price}" data-zone-price="${i}" placeholder="Preço" />
        <button type="button" class="btn btn-sm btn-danger" data-zone-del="${i}">✕</button>
      </div>
    `).join('') || '<p class="text-muted">Sem zonas de entrega.</p>';

    $$('[data-zone-name]').forEach((inp) => {
      inp.addEventListener('change', () => {
        const i = +inp.dataset.zoneName;
        zones[i].name = inp.value.trim();
      });
    });
    $$('[data-zone-price]').forEach((inp) => {
      inp.addEventListener('change', () => {
        const i = +inp.dataset.zonePrice;
        zones[i].price = parseInt(inp.value, 10) || 0;
      });
    });
    $$('[data-zone-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        zones.splice(+btn.dataset.zoneDel, 1);
        renderZones();
      });
    });

    const countEl = $('#stat-zones');
    if (countEl) countEl.textContent = zones.length;
  }

  function addZone() {
    zones.push({ name: 'Nova zona', price: 0 });
    renderZones();
  }

  // ---------- Media ----------
  function mediaThumbHtml(m) {
    const url = esc(m.url || '');
    return `<img src="${url}" alt="" loading="lazy" />`;
  }

  function renderMedia() {
    const grid = $('#media-grid');
    if (!grid) return;
    grid.innerHTML = mediaLibrary.map((m, i) => `
      <div class="media-item" data-media="${i}">
        ${mediaThumbHtml(m)}
        <div class="media-actions">
          <button type="button" data-copy="${i}">URL</button>
          <button type="button" data-use="${i}">Usar</button>
          <button type="button" data-rm="${i}">✕</button>
        </div>
      </div>
    `).join('') || '<p class="text-muted" style="grid-column:1/-1">Ainda sem média. Carrega imagens abaixo.</p>';

    $$('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const url = mediaLibrary[+btn.dataset.copy]?.url;
        if (url) {
          try {
            await navigator.clipboard.writeText(url);
            toast('URL copiada', 'success');
          } catch {
            prompt('Copia o URL:', url);
          }
        }
      });
    });
    $$('[data-use]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const item = mediaLibrary[+btn.dataset.use];
        const url = item?.url;
        if (!url) return;
        if (pickingSlot === '__hero__') {
          addHeroFromUrl(url, item.publicId || '', item.name || '');
          pickingSlot = null;
          switchPanel('hero');
        } else if (pickingModIndex !== null && pickingModIndex !== undefined) {
          const mods = ensureMods();
          if (mods[pickingModIndex]) {
            mods[pickingModIndex].image = url;
            renderSections();
            toast('Imagem da modalidade actualizada', 'success');
          }
          pickingModIndex = null;
          switchPanel('sections');
        } else if (pickingCoachIndex !== null && pickingCoachIndex !== undefined) {
          const coaches = ensureCoaches();
          if (coaches[pickingCoachIndex]) {
            coaches[pickingCoachIndex].image = url;
            renderCoaches();
            toast('Imagem do coach actualizada', 'success');
          }
          pickingCoachIndex = null;
          switchPanel('sections');
        } else if (pickingResIndex !== null && pickingResIndex !== undefined) {
          const resItems = ensureResultados();
          if (resItems[pickingResIndex]) {
            resItems[pickingResIndex].image = url;
            renderResultados();
            toast('Imagem do resultado actualizada', 'success');
          }
          pickingResIndex = null;
          switchPanel('sections');
        } else if (pickingHomeEvent) {
          const ev = ensureHomeEvent();
          ev.image = url;
          if (item.publicId) ev.publicId = item.publicId;
          pickingHomeEvent = false;
          renderHomeEventEditor();
          toast('Imagem do evento actualizada', 'success');
          switchPanel('sections');
        } else if (pickingSlot) {
          siteImages[pickingSlot] = url;
          pickingSlot = null;
          saveDrafts();
          renderSlots();
          toast('Imagem atribuída — publique para o site ver', 'success');
          switchPanel('images');
        } else {
          const imgField = $('#f-image');
          if (imgField && $('#product-modal')?.classList.contains('open')) {
            imgField.value = url;
            toast('URL aplicada ao produto');
          } else {
            toast('Abre um produto ou slot para usar a média');
          }
        }
      });
    });
    $$('[data-rm]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteMediaAt(+btn.dataset.rm);
      });
    });
  }

  function clearDraftRefsToUrl(url) {
    if (!url) return 0;
    let n = 0;
    Object.keys(siteImages).forEach((k) => {
      if (siteImages[k] === url) {
        delete siteImages[k];
        n++;
      }
    });
    products.forEach((p) => {
      if (p && p.image === url) {
        p.image = '';
        n++;
      }
    });
    const before = heroSlides.length;
    heroSlides = heroSlides.filter((s) => s && s.url !== url);
    n += before - heroSlides.length;
    const mods = sections.home_modalities || [];
    mods.forEach((m) => {
      if (m && m.image === url) {
        m.image = '';
        n++;
      }
    });
    const coaches = sections.coaches || [];
    coaches.forEach((c) => {
      if (c && c.image === url) {
        c.image = '';
        n++;
      }
    });
    const resItems = sections.resultados || [];
    resItems.forEach((r) => {
      if (r && r.image === url) {
        r.image = '';
        n++;
      }
    });
    if (sections.home_event && sections.home_event.image === url) {
      sections.home_event.image = '';
      sections.home_event.publicId = '';
      n++;
    }
    return n;
  }

  async function deleteMediaAt(index) {
    const item = mediaLibrary[index];
    if (!item) return;
    const ok = confirm(
      'Apagar este ficheiro da Cloudinary e da biblioteca?\n\n' +
      'Rascunhos locais que usam este URL serão limpos. O site live só muda depois de Publicar na loja.'
    );
    if (!ok) return;

    const pwd = ensureAdminPassword();
    if (!pwd) {
      toast('Password de admin necessária para apagar na cloud', 'error');
      return;
    }

    if (item.publicId) {
      toast('A apagar na Cloudinary…');
      try {
        const res = await fetch(API_BASE + '/media/delete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            password: pwd,
            publicId: item.publicId,
            resourceType: item.resourceType || 'image'
          })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          if (res.status === 401) {
            forceReLogin('Password incorrecta — entra de novo.');
            return;
          }
          toast(data.error || 'Falha ao apagar na Cloudinary', 'error');
          return;
        }
      } catch (err) {
        toast('Erro de rede ao apagar', 'error');
        return;
      }
    } else {
      toast('Sem publicId — só remove da lista local (ficheiro cloud pode ficar)', 'error');
    }

    const url = item.url;
    mediaLibrary.splice(index, 1);
    const cleared = clearDraftRefsToUrl(url);
    localStorage.setItem(MEDIA_LIB, JSON.stringify(mediaLibrary));
    saveDrafts();
    renderMedia();
    renderHero();
    renderSections();
    renderCoaches();
    renderResultados();
    renderSlots();
    renderProducts?.();
    toast(
      cleared
        ? 'Apagado. ' + cleared + ' ref(s) em rascunho limpas — Publicar para o site live.'
        : 'Apagado da biblioteca' + (item.publicId ? ' e Cloudinary' : '') + '. Publicar se estava no site.',
      'success'
    );
  }

  /** @returns {Promise<{url, publicId, resourceType}|null>} */
  async function uploadToCloudinary(file) {
    if (!CLOUD_NAME || !UPLOAD_PRESET) {
      toast('Configura CLOUD_NAME e UPLOAD_PRESET no admin.js', 'error');
      return null;
    }

    const isImage =
      (file.type && file.type.startsWith('image/')) ||
      /\.(jpe?g|png|gif|webp|avif)$/i.test(file.name || '');

    if (!isImage) {
      toast('Tipo não suportado: ' + (file.type || file.name) + ' (só imagens)', 'error');
      return null;
    }

    if (file.size > 8 * 1024 * 1024) {
      toast('Imagem grande (>8MB). Preferir JPEG/WebP ≤4MB.', 'error');
    }

    const fd = new FormData();
    fd.append('file', file);
    fd.append('upload_preset', UPLOAD_PRESET);
    fd.append('folder', CLOUD_FOLDER + '/media');
    fd.append('quality', 'auto:good');

    toast('A carregar imagem…');
    try {
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
        { method: 'POST', body: fd }
      );
      const data = await res.json();
      if (!res.ok) {
        const msg = data.error?.message || 'Falha no upload';
        toast(msg, 'error');
        return null;
      }
      const url = data.secure_url || data.url;
      if (!url) {
        toast('Upload sem URL', 'error');
        return null;
      }
      return {
        url,
        publicId: data.public_id || '',
        resourceType: data.resource_type || 'image'
      };
    } catch (e) {
      toast('Erro de rede no upload', 'error');
      return null;
    }
  }

  async function onMediaFiles(files) {
    let added = 0;
    for (const file of files) {
      const result = await uploadToCloudinary(file);
      if (result) {
        mediaLibrary.unshift({
          url: result.url,
          publicId: result.publicId,
          resourceType: result.resourceType,
          name: file.name,
          at: new Date().toISOString()
        });
        localStorage.setItem(MEDIA_LIB, JSON.stringify(mediaLibrary));
        added++;
      }
    }
    renderMedia();
    if (added) toast(added + ' ficheiro(s) na biblioteca', 'success');
  }

  // ---------- Hero slides ----------
  function renderHero() {
    const list = $('#hero-list');
    if (!list) return;
    if (!heroSlides.length) {
      list.innerHTML = '<p class="text-muted">Nenhum slide configurado. O site usa os slides estáticos actuais até publicares uma lista.</p>';
      return;
    }
    list.innerHTML = heroSlides.map((s, i) => `
      <div class="hero-admin-item" data-hero="${i}">
        <img src="${esc(s.url)}" alt="" loading="lazy" />
        <div class="hero-admin-meta">
          <input type="text" data-hero-alt="${i}" value="${esc(s.alt || '')}" placeholder="Texto alternativo (alt)" />
        </div>
        <div class="hero-admin-actions">
          <button type="button" class="btn btn-sm btn-ghost" data-hero-up="${i}" ${i === 0 ? 'disabled' : ''}>↑</button>
          <button type="button" class="btn btn-sm btn-ghost" data-hero-down="${i}" ${i === heroSlides.length - 1 ? 'disabled' : ''}>↓</button>
          <button type="button" class="btn btn-sm btn-danger" data-hero-rm="${i}">✕</button>
        </div>
      </div>
    `).join('');

    $$('[data-hero-alt]').forEach((input) => {
      input.addEventListener('change', () => {
        const i = +input.dataset.heroAlt;
        if (heroSlides[i]) heroSlides[i].alt = input.value.trim();
      });
    });
    $$('[data-hero-up]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = +btn.dataset.heroUp;
        if (i <= 0) return;
        const t = heroSlides[i - 1];
        heroSlides[i - 1] = heroSlides[i];
        heroSlides[i] = t;
        renderHero();
      });
    });
    $$('[data-hero-down]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = +btn.dataset.heroDown;
        if (i >= heroSlides.length - 1) return;
        const t = heroSlides[i + 1];
        heroSlides[i + 1] = heroSlides[i];
        heroSlides[i] = t;
        renderHero();
      });
    });
    $$('[data-hero-rm]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = +btn.dataset.heroRm;
        heroSlides.splice(i, 1);
        renderHero();
        toast('Slide removido do rascunho');
      });
    });
  }

  function addHeroFromUrl(url, publicId, alt) {
    if (!url) return;
    heroSlides.push({
      type: 'photo',
      url,
      publicId: publicId || '',
      alt: alt || ''
    });
    renderHero();
    toast('Slide adicionado ao hero', 'success');
  }

  // ---------- Sections: home_modalities + coaches + resultados ----------
  function ensureSectionsRoot() {
    if (!sections || typeof sections !== 'object') {
      sections = { home_modalities: [], coaches: [], resultados: [], home_event: null };
    }
    if (!Array.isArray(sections.home_modalities)) sections.home_modalities = [];
    if (!Array.isArray(sections.coaches)) sections.coaches = [];
    if (!Array.isArray(sections.resultados)) sections.resultados = [];
    if (sections.home_event !== null && typeof sections.home_event !== 'object') {
      sections.home_event = null;
    }
    return sections;
  }

  function ensureHomeEvent() {
    const root = ensureSectionsRoot();
    if (!root.home_event || typeof root.home_event !== 'object') {
      root.home_event = {
        image: '',
        publicId: '',
        badge: { pt: '', en: '' },
        title: { pt: '', en: '' },
        meta: { pt: '', en: '' },
        body: { pt: '', en: '' },
        ctaLabel: { pt: 'Ver evento', en: 'View event' },
        href: 'https://attituderunclub.com/eventos'
      };
    } else {
      // Normalize legacy string fields → {pt,en}
      ['badge', 'title', 'meta', 'body', 'ctaLabel'].forEach((k) => {
        const v = root.home_event[k];
        if (typeof v === 'string') {
          root.home_event[k] = { pt: v, en: v };
        } else if (!v || typeof v !== 'object') {
          root.home_event[k] = { pt: '', en: '' };
        } else {
          if (typeof v.pt !== 'string') v.pt = '';
          if (typeof v.en !== 'string') v.en = '';
        }
      });
      if (typeof root.home_event.image !== 'string') root.home_event.image = '';
      if (typeof root.home_event.href !== 'string') {
        root.home_event.href = 'https://attituderunclub.com/eventos';
      }
    }
    return root.home_event;
  }

  function ensureMods() {
    return ensureSectionsRoot().home_modalities;
  }

  function ensureCoaches() {
    return ensureSectionsRoot().coaches;
  }

  function ensureResultados() {
    return ensureSectionsRoot().resultados;
  }

  function newModId() {
    return 'mod_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function newCoachId() {
    return 'coach_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function newResId() {
    return 'res_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function renderSections() {
    const list = $('#mod-list');
    if (!list) return;
    const mods = ensureMods();
    if (!mods.length) {
      list.innerHTML = '<p class="text-muted">Nenhuma modalidade configurada. O site mantém o HTML estático até publicares uma lista.</p>';
      return;
    }
    // keep order field in sync with array index
    mods.forEach((m, i) => { m.order = i; });
    list.innerHTML = mods.map((m, i) => `
      <div class="hero-admin-item" data-mod="${i}" style="align-items:flex-start;">
        <div style="width:72px;flex-shrink:0;">
          ${m.image
            ? `<img src="${esc(m.image)}" alt="" loading="lazy" style="width:72px;height:48px;object-fit:cover;border-radius:4px;" />`
            : `<div class="slot-placeholder" style="width:72px;height:48px;font-size:0.65rem;">Sem img</div>`}
          <div style="display:flex;gap:0.2rem;margin-top:0.25rem;">
            <button type="button" class="btn btn-sm btn-ghost" data-mod-img-up="${i}" title="Upload">↑</button>
            <button type="button" class="btn btn-sm btn-ghost" data-mod-img-lib="${i}" title="Biblioteca">▣</button>
          </div>
        </div>
        <div class="hero-admin-meta">
          <input type="text" data-mod-title="${i}" value="${esc(m.title || '')}" placeholder="Título" />
          <input type="text" data-mod-sub="${i}" value="${esc(m.subtitle || '')}" placeholder="Subtítulo" />
          <input type="text" data-mod-href="${i}" value="${esc(m.href || '')}" placeholder="Link (ex: /modalidades#crossfit)" />
        </div>
        <div class="hero-admin-actions">
          <button type="button" class="btn btn-sm btn-ghost" data-mod-up="${i}" ${i === 0 ? 'disabled' : ''}>↑</button>
          <button type="button" class="btn btn-sm btn-ghost" data-mod-down="${i}" ${i === mods.length - 1 ? 'disabled' : ''}>↓</button>
          <button type="button" class="btn btn-sm btn-danger" data-mod-rm="${i}">✕</button>
        </div>
      </div>
    `).join('');

    const bindInput = (sel, field) => {
      $$(sel).forEach((input) => {
        input.addEventListener('change', () => {
          const i = +input.dataset[field === 'title' ? 'modTitle' : field === 'subtitle' ? 'modSub' : 'modHref'];
          if (mods[i]) mods[i][field] = input.value.trim();
        });
      });
    };
    // dataset keys are camelCased from data-mod-title → modTitle
    $$('[data-mod-title]').forEach((input) => {
      input.addEventListener('change', () => {
        const i = +input.dataset.modTitle;
        if (mods[i]) mods[i].title = input.value.trim();
      });
    });
    $$('[data-mod-sub]').forEach((input) => {
      input.addEventListener('change', () => {
        const i = +input.dataset.modSub;
        if (mods[i]) mods[i].subtitle = input.value.trim();
      });
    });
    $$('[data-mod-href]').forEach((input) => {
      input.addEventListener('change', () => {
        const i = +input.dataset.modHref;
        if (mods[i]) mods[i].href = input.value.trim();
      });
    });
    $$('[data-mod-up]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = +btn.dataset.modUp;
        if (i <= 0) return;
        const t = mods[i - 1]; mods[i - 1] = mods[i]; mods[i] = t;
        renderSections();
      });
    });
    $$('[data-mod-down]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = +btn.dataset.modDown;
        if (i >= mods.length - 1) return;
        const t = mods[i + 1]; mods[i + 1] = mods[i]; mods[i] = t;
        renderSections();
      });
    });
    $$('[data-mod-rm]').forEach((btn) => {
      btn.addEventListener('click', () => {
        mods.splice(+btn.dataset.modRm, 1);
        renderSections();
        toast('Modalidade removida do rascunho');
      });
    });
    $$('[data-mod-img-up]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = +btn.dataset.modImgUp;
        const input = $('#mod-file-input');
        if (!input) return;
        input.onchange = async () => {
          const file = input.files?.[0];
          input.value = '';
          if (!file) return;
          const result = await uploadToCloudinary(file);
          if (result && mods[i]) {
            mods[i].image = result.url;
            mediaLibrary.unshift({
              url: result.url,
              publicId: result.publicId,
              resourceType: result.resourceType,
              name: file.name,
              at: new Date().toISOString()
            });
            localStorage.setItem(MEDIA_LIB, JSON.stringify(mediaLibrary));
            renderMedia();
            renderSections();
            toast('Imagem da modalidade actualizada', 'success');
          }
        };
        input.click();
      });
    });
    $$('[data-mod-img-lib]').forEach((btn) => {
      btn.addEventListener('click', () => {
        pickingModIndex = +btn.dataset.modImgLib;
        pickingCoachIndex = null;
        pickingResIndex = null;
        pickingHomeEvent = false;
        switchPanel('media');
        toast('Escolhe uma imagem da biblioteca (botão Usar)');
      });
    });
  }

  function renderCoaches() {
    const list = $('#coach-list');
    if (!list) return;
    const coaches = ensureCoaches();
    if (!coaches.length) {
      list.innerHTML = '<p class="text-muted">Nenhum coach configurado. A página Sobre Nós mantém o HTML estático até publicares uma lista.</p>';
      return;
    }
    coaches.forEach((c, i) => { c.order = i; });
    list.innerHTML = coaches.map((c, i) => `
      <div class="hero-admin-item" data-coach="${i}" style="align-items:flex-start;">
        <div style="width:72px;flex-shrink:0;">
          ${c.image
            ? `<img src="${esc(c.image)}" alt="" loading="lazy" style="width:72px;height:48px;object-fit:cover;border-radius:4px;" />`
            : `<div class="slot-placeholder" style="width:72px;height:48px;font-size:0.65rem;">Sem img</div>`}
          <div style="display:flex;gap:0.2rem;margin-top:0.25rem;">
            <button type="button" class="btn btn-sm btn-ghost" data-coach-img-up="${i}" title="Upload">↑</button>
            <button type="button" class="btn btn-sm btn-ghost" data-coach-img-lib="${i}" title="Biblioteca">▣</button>
          </div>
        </div>
        <div class="hero-admin-meta">
          <input type="text" data-coach-name="${i}" value="${esc(c.name || '')}" placeholder="Nome" />
          <input type="text" data-coach-role="${i}" value="${esc(c.role || '')}" placeholder="Função (ex: Head Coach)" />
        </div>
        <div class="hero-admin-actions">
          <button type="button" class="btn btn-sm btn-ghost" data-coach-up="${i}" ${i === 0 ? 'disabled' : ''}>↑</button>
          <button type="button" class="btn btn-sm btn-ghost" data-coach-down="${i}" ${i === coaches.length - 1 ? 'disabled' : ''}>↓</button>
          <button type="button" class="btn btn-sm btn-danger" data-coach-rm="${i}">✕</button>
        </div>
      </div>
    `).join('');

    $$('[data-coach-name]').forEach((input) => {
      input.addEventListener('change', () => {
        const i = +input.dataset.coachName;
        if (coaches[i]) coaches[i].name = input.value.trim();
      });
    });
    $$('[data-coach-role]').forEach((input) => {
      input.addEventListener('change', () => {
        const i = +input.dataset.coachRole;
        if (coaches[i]) coaches[i].role = input.value.trim();
      });
    });
    $$('[data-coach-up]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = +btn.dataset.coachUp;
        if (i <= 0) return;
        const t = coaches[i - 1]; coaches[i - 1] = coaches[i]; coaches[i] = t;
        renderCoaches();
      });
    });
    $$('[data-coach-down]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = +btn.dataset.coachDown;
        if (i >= coaches.length - 1) return;
        const t = coaches[i + 1]; coaches[i + 1] = coaches[i]; coaches[i] = t;
        renderCoaches();
      });
    });
    $$('[data-coach-rm]').forEach((btn) => {
      btn.addEventListener('click', () => {
        coaches.splice(+btn.dataset.coachRm, 1);
        renderCoaches();
        toast('Coach removido do rascunho');
      });
    });
    $$('[data-coach-img-up]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = +btn.dataset.coachImgUp;
        const input = $('#coach-file-input');
        if (!input) return;
        input.onchange = async () => {
          const file = input.files?.[0];
          input.value = '';
          if (!file) return;
          const result = await uploadToCloudinary(file);
          if (result && coaches[i]) {
            coaches[i].image = result.url;
            mediaLibrary.unshift({
              url: result.url,
              publicId: result.publicId,
              resourceType: result.resourceType,
              name: file.name,
              at: new Date().toISOString()
            });
            localStorage.setItem(MEDIA_LIB, JSON.stringify(mediaLibrary));
            renderMedia();
            renderCoaches();
            toast('Imagem do coach actualizada', 'success');
          }
        };
        input.click();
      });
    });
    $$('[data-coach-img-lib]').forEach((btn) => {
      btn.addEventListener('click', () => {
        pickingCoachIndex = +btn.dataset.coachImgLib;
        pickingModIndex = null;
        pickingResIndex = null;
        pickingHomeEvent = false;
        switchPanel('media');
        toast('Escolhe uma imagem da biblioteca (botão Usar)');
      });
    });
  }

  function renderResultados() {
    const list = $('#res-list');
    if (!list) return;
    const items = ensureResultados();
    if (!items.length) {
      list.innerHTML = '<p class="text-muted">Nenhum resultado configurado. A página Resultados mantém o HTML estático até publicares uma lista.</p>';
      return;
    }
    items.forEach((r, i) => { r.order = i; });
    list.innerHTML = items.map((r, i) => `
      <div class="hero-admin-item" data-res="${i}" style="align-items:flex-start;">
        <div style="width:72px;flex-shrink:0;">
          ${r.image
            ? `<img src="${esc(r.image)}" alt="" loading="lazy" style="width:72px;height:48px;object-fit:cover;border-radius:4px;" />`
            : `<div class="slot-placeholder" style="width:72px;height:48px;font-size:0.65rem;">Sem img</div>`}
          <div style="display:flex;gap:0.2rem;margin-top:0.25rem;">
            <button type="button" class="btn btn-sm btn-ghost" data-res-img-up="${i}" title="Upload">↑</button>
            <button type="button" class="btn btn-sm btn-ghost" data-res-img-lib="${i}" title="Biblioteca">▣</button>
          </div>
        </div>
        <div class="hero-admin-meta">
          <input type="text" data-res-alt="${i}" value="${esc(r.alt || '')}" placeholder="Alt (ex: Transformação, antes e depois)" />
        </div>
        <div class="hero-admin-actions">
          <button type="button" class="btn btn-sm btn-ghost" data-res-up="${i}" ${i === 0 ? 'disabled' : ''}>↑</button>
          <button type="button" class="btn btn-sm btn-ghost" data-res-down="${i}" ${i === items.length - 1 ? 'disabled' : ''}>↓</button>
          <button type="button" class="btn btn-sm btn-danger" data-res-rm="${i}">✕</button>
        </div>
      </div>
    `).join('');

    $$('[data-res-alt]').forEach((input) => {
      input.addEventListener('change', () => {
        const i = +input.dataset.resAlt;
        if (items[i]) items[i].alt = input.value.trim();
      });
    });
    $$('[data-res-up]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = +btn.dataset.resUp;
        if (i <= 0) return;
        const t = items[i - 1]; items[i - 1] = items[i]; items[i] = t;
        renderResultados();
      });
    });
    $$('[data-res-down]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = +btn.dataset.resDown;
        if (i >= items.length - 1) return;
        const t = items[i + 1]; items[i + 1] = items[i]; items[i] = t;
        renderResultados();
      });
    });
    $$('[data-res-rm]').forEach((btn) => {
      btn.addEventListener('click', () => {
        items.splice(+btn.dataset.resRm, 1);
        renderResultados();
        toast('Resultado removido do rascunho');
      });
    });
    $$('[data-res-img-up]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = +btn.dataset.resImgUp;
        const input = $('#res-file-input');
        if (!input) return;
        input.onchange = async () => {
          const file = input.files?.[0];
          input.value = '';
          if (!file) return;
          const result = await uploadToCloudinary(file);
          if (result && items[i]) {
            items[i].image = result.url;
            mediaLibrary.unshift({
              url: result.url,
              publicId: result.publicId,
              resourceType: result.resourceType,
              name: file.name,
              at: new Date().toISOString()
            });
            localStorage.setItem(MEDIA_LIB, JSON.stringify(mediaLibrary));
            renderMedia();
            renderResultados();
            toast('Imagem do resultado actualizada', 'success');
          }
        };
        input.click();
      });
    });
    $$('[data-res-img-lib]').forEach((btn) => {
      btn.addEventListener('click', () => {
        pickingResIndex = +btn.dataset.resImgLib;
        pickingModIndex = null;
        pickingCoachIndex = null;
        pickingHomeEvent = false;
        switchPanel('media');
        toast('Escolhe uma imagem da biblioteca (botão Usar)');
      });
    });
  }

  function renderHomeEventEditor() {
    const wrap = $('#home-event-editor');
    if (!wrap) return;

    const hasData = sections && sections.home_event && typeof sections.home_event === 'object';
    const ev = hasData ? ensureHomeEvent() : null;

    if (!ev) {
      wrap.innerHTML = `
        <p class="text-muted" style="margin-bottom:0.75rem;">Nenhum evento configurado. O cartão fica oculto na homepage.</p>
        <button type="button" class="btn btn-solid btn-sm" id="btn-home-event-create">Criar evento em destaque</button>
      `;
      $('#btn-home-event-create')?.addEventListener('click', () => {
        ensureHomeEvent();
        // Sensible Bic Color Festival defaults (staff can edit)
        const e = sections.home_event;
        e.badge = { pt: 'EVENTO', en: 'EVENT' };
        e.title = { pt: 'BIC COLOR FESTIVAL', en: 'BIC COLOR FESTIVAL' };
        e.meta = { pt: 'SÁB 21 NOV 2026 · TALATONA', en: 'SAT 21 NOV 2026 · TALATONA' };
        e.body = {
          pt: 'Color Run, feira, kids e sunset com a tribo. Obrigado a todos os que pintaram Talatona de atitude.',
          en: 'Color Run, fair, kids and sunset with the tribe. Thank you to everyone who painted Talatona with attitude.'
        };
        e.ctaLabel = { pt: 'Ver eventos', en: 'View events' };
        e.href = 'https://attituderunclub.com/eventos';
        renderHomeEventEditor();
        toast('Evento criado — preenche imagem e textos, depois publica');
      });
      return;
    }

    wrap.innerHTML = `
      <div class="hero-admin-item" style="align-items:flex-start;flex-wrap:wrap;">
        <div style="width:96px;flex-shrink:0;">
          ${ev.image
            ? `<img src="${esc(ev.image)}" alt="" loading="lazy" style="width:96px;height:64px;object-fit:cover;border-radius:4px;" />`
            : `<div class="slot-placeholder" style="width:96px;height:64px;font-size:0.65rem;">Sem img</div>`}
          <div style="display:flex;gap:0.2rem;margin-top:0.25rem;flex-wrap:wrap;">
            <button type="button" class="btn btn-sm btn-ghost" id="btn-home-event-img-up" title="Upload">↑</button>
            <button type="button" class="btn btn-sm btn-ghost" id="btn-home-event-img-lib" title="Biblioteca">▣</button>
          </div>
        </div>
        <div class="hero-admin-meta" style="flex:1;min-width:220px;">
          <label style="font-size:0.7rem;color:var(--text-muted);">Badge PT</label>
          <input type="text" id="he-badge-pt" value="${esc(ev.badge.pt || '')}" placeholder="EVENTO / EVENTO PASSADO" />
          <label style="font-size:0.7rem;color:var(--text-muted);">Badge EN</label>
          <input type="text" id="he-badge-en" value="${esc(ev.badge.en || '')}" placeholder="EVENT / PAST EVENT" />
          <label style="font-size:0.7rem;color:var(--text-muted);">Título PT</label>
          <input type="text" id="he-title-pt" value="${esc(ev.title.pt || '')}" placeholder="BIC COLOR FESTIVAL" />
          <label style="font-size:0.7rem;color:var(--text-muted);">Título EN</label>
          <input type="text" id="he-title-en" value="${esc(ev.title.en || '')}" placeholder="BIC COLOR FESTIVAL" />
          <label style="font-size:0.7rem;color:var(--text-muted);">Data / local PT</label>
          <input type="text" id="he-meta-pt" value="${esc(ev.meta.pt || '')}" placeholder="SÁB 21 NOV 2026 · TALATONA" />
          <label style="font-size:0.7rem;color:var(--text-muted);">Data / local EN</label>
          <input type="text" id="he-meta-en" value="${esc(ev.meta.en || '')}" placeholder="SAT 21 NOV 2026 · TALATONA" />
          <label style="font-size:0.7rem;color:var(--text-muted);">Texto PT</label>
          <textarea id="he-body-pt" rows="3" placeholder="Descrição curta…">${esc(ev.body.pt || '')}</textarea>
          <label style="font-size:0.7rem;color:var(--text-muted);">Texto EN</label>
          <textarea id="he-body-en" rows="3" placeholder="Short description…">${esc(ev.body.en || '')}</textarea>
          <label style="font-size:0.7rem;color:var(--text-muted);">Botão PT</label>
          <input type="text" id="he-cta-pt" value="${esc(ev.ctaLabel.pt || '')}" placeholder="Ver eventos" />
          <label style="font-size:0.7rem;color:var(--text-muted);">Botão EN</label>
          <input type="text" id="he-cta-en" value="${esc(ev.ctaLabel.en || '')}" placeholder="View events" />
          <label style="font-size:0.7rem;color:var(--text-muted);">Link (URL)</label>
          <input type="url" id="he-href" value="${esc(ev.href || '')}" placeholder="https://attituderunclub.com/eventos" />
        </div>
        <div class="hero-admin-actions" style="width:100%;margin-top:0.5rem;">
          <button type="button" class="btn btn-sm btn-danger" id="btn-home-event-clear">Limpar / ocultar</button>
        </div>
      </div>
    `;

    const bind = (id, path) => {
      const el = $('#' + id);
      if (!el) return;
      el.addEventListener('change', () => {
        const e = ensureHomeEvent();
        const parts = path.split('.');
        if (parts.length === 2) {
          if (!e[parts[0]] || typeof e[parts[0]] !== 'object') e[parts[0]] = { pt: '', en: '' };
          e[parts[0]][parts[1]] = el.value.trim();
        } else {
          e[path] = el.value.trim();
        }
      });
    };
    bind('he-badge-pt', 'badge.pt');
    bind('he-badge-en', 'badge.en');
    bind('he-title-pt', 'title.pt');
    bind('he-title-en', 'title.en');
    bind('he-meta-pt', 'meta.pt');
    bind('he-meta-en', 'meta.en');
    bind('he-body-pt', 'body.pt');
    bind('he-body-en', 'body.en');
    bind('he-cta-pt', 'ctaLabel.pt');
    bind('he-cta-en', 'ctaLabel.en');
    bind('he-href', 'href');

    $('#btn-home-event-img-up')?.addEventListener('click', () => {
      const input = $('#home-event-file-input');
      if (!input) return;
      input.onchange = async () => {
        const file = input.files?.[0];
        input.value = '';
        if (!file) return;
        const result = await uploadToCloudinary(file);
        if (result) {
          const e = ensureHomeEvent();
          e.image = result.url;
          e.publicId = result.publicId || '';
          mediaLibrary.unshift({
            url: result.url,
            publicId: result.publicId,
            resourceType: result.resourceType,
            name: file.name,
            at: new Date().toISOString()
          });
          localStorage.setItem(MEDIA_LIB, JSON.stringify(mediaLibrary));
          renderMedia();
          renderHomeEventEditor();
          toast('Imagem do evento actualizada', 'success');
        }
      };
      input.click();
    });

    $('#btn-home-event-img-lib')?.addEventListener('click', () => {
      pickingHomeEvent = true;
      pickingModIndex = null;
      pickingCoachIndex = null;
      pickingResIndex = null;
      switchPanel('media');
      toast('Escolhe uma imagem da biblioteca (botão Usar)');
    });

    $('#btn-home-event-clear')?.addEventListener('click', () => {
      sections.home_event = null;
      renderHomeEventEditor();
      toast('Evento removido do rascunho — publique para ocultar no site');
    });
  }

  // Sentinel: slot intentionally removed from public site (not the static HTML default)
  const SLOT_HIDDEN = '__hidden__';

  function isSlotHidden(val) {
    return val === SLOT_HIDDEN || val === '';
  }

  // ---------- Confirm modal (replaces window.confirm) ----------
  let _confirmResolve = null;

  function closeConfirmModal() {
    const modal = $('#confirm-modal');
    if (modal) modal.classList.remove('open');
    if (_confirmResolve) {
      const r = _confirmResolve;
      _confirmResolve = null;
      r(false);
    }
  }

  /**
   * @param {string} title
   * @param {string} bodyHtml
   * @param {{ okLabel?: string, danger?: boolean }} [opts]
   * @returns {Promise<boolean>}
   */
  function adminConfirm(title, bodyHtml, opts) {
    const modal = $('#confirm-modal');
    const titleEl = $('#confirm-title');
    const bodyEl = $('#confirm-body');
    const okBtn = $('#btn-confirm-ok');
    if (!modal || !bodyEl) {
      return Promise.resolve(window.confirm(title + '\n\n' + bodyEl?.textContent));
    }
    if (titleEl) titleEl.textContent = title || 'Confirmar';
    bodyEl.innerHTML = bodyHtml || '';
    if (okBtn) {
      okBtn.textContent = (opts && opts.okLabel) || 'Confirmar';
      okBtn.className = 'btn ' + ((opts && opts.danger) ? 'btn-danger' : 'btn-solid');
    }
    modal.classList.add('open');
    return new Promise((resolve) => {
      _confirmResolve = resolve;
    });
  }

  function bindConfirmModal() {
    $('#btn-confirm-cancel')?.addEventListener('click', closeConfirmModal);
    $('#btn-confirm-close')?.addEventListener('click', closeConfirmModal);
    $('#confirm-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'confirm-modal') closeConfirmModal();
    });
    $('#btn-confirm-ok')?.addEventListener('click', () => {
      const modal = $('#confirm-modal');
      if (modal) modal.classList.remove('open');
      if (_confirmResolve) {
        const r = _confirmResolve;
        _confirmResolve = null;
        r(true);
      }
    });
  }

  // ---------- Site image slots (grouped by page) ----------
  function renderSlots() {
    const grid = $('#slot-grid');
    if (!grid) return;

    const groups = [];
    SITE_IMAGE_SLOTS.forEach((slot) => {
      const page = slot.page || 'Outros';
      let g = groups.find((x) => x.page === page);
      if (!g) {
        g = { page, slots: [] };
        groups.push(g);
      }
      g.slots.push(slot);
    });

    grid.innerHTML = groups.map((g) => {
      const cards = g.slots.map((slot) => {
        const raw = Object.prototype.hasOwnProperty.call(siteImages, slot.key)
          ? siteImages[slot.key]
          : null;
        const hidden = raw !== null && isSlotHidden(raw);
        const url = raw && !hidden ? raw : '';
        const thumb = hidden
          ? `<div class="slot-placeholder">Removida</div>`
          : url
            ? `<img src="${resolveImg(url)}" alt="" />`
            : `<div class="slot-placeholder">Default do site</div>`;
        const stateLine = hidden
          ? `<p class="slot-state-hidden">Oculta no site público (após publicar)</p>`
          : url
            ? `<p>${esc(slot.hint)}<br>${esc(String(url).slice(0, 48))}…</p>`
            : `<p>${esc(slot.hint)}<br><em>A usar a imagem original do HTML</em></p>`;
        return `
          <div class="slot-card${hidden ? ' is-hidden-slot' : ''}" data-slot="${slot.key}">
            ${thumb}
            <div class="slot-info">
              <h3>${esc(slot.label)}</h3>
              ${stateLine}
              <div class="slot-actions">
                <button type="button" class="btn btn-sm btn-ghost" data-slot-upload="${slot.key}">Carregar</button>
                <button type="button" class="btn btn-sm btn-ghost" data-slot-pick="${slot.key}">Da média</button>
                <button type="button" class="btn btn-sm btn-ghost" data-slot-clear="${slot.key}" title="Voltar à imagem original do HTML">Original</button>
                <button type="button" class="btn btn-sm btn-danger" data-slot-hide="${slot.key}" title="Ocultar no site público">Remover</button>
              </div>
            </div>
          </div>`;
      }).join('');
      return `
        <div class="slot-page-group" data-page="${esc(g.page)}">
          <h3 class="slot-page-title">${esc(g.page)}</h3>
          <p class="slot-page-hint">Carregar / da média · <strong>Original</strong> = default do HTML · <strong>Remover</strong> = ocultar no site (publicar a seguir).</p>
          <div class="slot-page-grid">${cards}</div>
        </div>`;
    }).join('');

    $$('[data-slot-upload]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.slotUpload;
        const input = $('#slot-file-input');
        if (!input) return;
        input.onchange = async () => {
          const file = input.files?.[0];
          input.value = '';
          if (!file) return;
          const result = await uploadToCloudinary(file);
          if (result) {
            siteImages[key] = result.url;
            mediaLibrary.unshift({
              url: result.url,
              publicId: result.publicId,
              resourceType: result.resourceType,
              name: file.name,
              at: new Date().toISOString()
            });
            localStorage.setItem(MEDIA_LIB, JSON.stringify(mediaLibrary));
            saveDrafts();
            renderSlots();
            renderMedia();
            toast('Imagem do site actualizada — publique para o site ver', 'success');
          }
        };
        input.click();
      });
    });
    $$('[data-slot-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        pickingSlot = btn.dataset.slotPick;
        switchPanel('media');
        toast('Escolhe uma imagem da biblioteca (botão Usar)');
      });
    });
    $$('[data-slot-clear]').forEach((btn) => {
      btn.addEventListener('click', () => {
        delete siteImages[btn.dataset.slotClear];
        saveDrafts();
        renderSlots();
        toast('Slot reposto (imagem original do HTML)');
      });
    });
    $$('[data-slot-hide]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.slotHide;
        siteImages[key] = SLOT_HIDDEN;
        saveDrafts();
        renderSlots();
        toast('Imagem marcada para remover do site — publique para aplicar', 'success');
      });
    });
  }

  // ---------- Publish ----------
  async function publish() {
    const visibleImgs = Object.keys(siteImages).filter(
      (k) => siteImages[k] && !isSlotHidden(siteImages[k])
    ).length;
    const hiddenImgs = Object.keys(siteImages).filter((k) =>
      isSlotHidden(siteImages[k])
    ).length;
    const ok = await adminConfirm(
      'Publicar na loja?',
      `<p>Os visitantes passam a ver estes dados no próximo carregamento da página.</p>
       <div class="confirm-stats">
         <div><span>Produtos</span><span>${products.length}</span></div>
         <div><span>Zonas de entrega</span><span>${zones.length}</span></div>
         <div><span>Imagens activas</span><span>${visibleImgs}</span></div>
         <div><span>Imagens ocultas</span><span>${hiddenImgs}</span></div>
         <div><span>Hero slides</span><span>${heroSlides.length}</span></div>
       </div>
       <p>Confirma que queres <strong>publicar</strong> agora?</p>`,
      { okLabel: 'Publicar' }
    );
    if (!ok) return;

    const catalog = {
      updatedAt: new Date().toISOString(),
      products,
      zones,
      texts,
      images: siteImages,
      hero: heroSlides,
      sections
    };

    // Prefer Worker
    if (PUBLISH_URL) {
      const pwd = ensureAdminPassword();
      if (!pwd) return;

      try {
        toast('A publicar…');
        const res = await fetch(PUBLISH_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password: pwd, catalog })
        });
        const data = await res.json();
        if (!res.ok) {
          if (res.status === 401) {
            forceReLogin('Password incorrecta — entra de novo.');
            return;
          }
          toast(data.error || 'Falha ao publicar', 'error');
          return;
        }
        // Clear drafts so next load uses remote; remember versioned CDN URL
        localStorage.removeItem(DRAFT_PRODUCTS);
        localStorage.removeItem(DRAFT_ZONES);
        localStorage.removeItem(DRAFT_TEXTS);
        localStorage.removeItem(DRAFT_IMAGES);
        localStorage.removeItem(DRAFT_HERO);
        localStorage.removeItem(DRAFT_SECTIONS);
        if (data.url) {
          try { localStorage.setItem('wt_catalog_url', data.url); } catch (_) {}
        }
        updateStatus(data.updatedAt || 'publicado');
        toast('Publicado com sucesso', 'success');
        // Re-render from in-memory catalog (already has new prices)
        renderProducts();
        renderZones();
        renderHero();
        renderSections();
        renderCoaches();
        renderResultados();
        renderHomeEventEditor();
        renderSlots();
        renderDashboard();
      } catch (e) {
        toast('Erro de rede: ' + e.message, 'error');
      }
      return;
    }

    // Fallback: browser-only signed upload (requires API secret in this browser — avoid on shared phones)
    toast('PUBLISH_URL vazio — configura o Worker em admin.js', 'error');
  }

  // ---------- Dashboard ----------
  function renderDashboard() {
    const sp = $('#stat-products');
    const sz = $('#stat-zones');
    const si = $('#stat-inbox');
    const sc = $('#stat-clients');
    if (sp) sp.textContent = products.filter((p) => p.active !== false).length;
    if (sz) sz.textContent = zones.length;
    if (si) si.textContent = submissions.filter((s) => !s.handled).length;
    if (sc) {
      const active = members.filter((m) => {
        const st = m.computedStatus || m.status;
        return st === 'activo' || st === 'a_expirar';
      }).length;
      sc.textContent = active;
    }
  }

  function updateInboxBadges(openCount) {
    ['inbox-badge', 'inbox-badge-mobile'].forEach((id) => {
      const badge = $('#' + id);
      if (!badge) return;
      if (openCount > 0) {
        badge.hidden = false;
        badge.textContent = String(openCount);
      } else {
        badge.hidden = true;
      }
    });
  }

  // ---------- Inbox (form submissions) ----------
  function ensureAdminPassword() {
    let pwd = getAdminPassword();
    if (!pwd) {
      // Session flag without password → force login screen, do not prompt mid-action
      forceReLogin('Sessão expirada — introduz a password.');
      return '';
    }
    if (!sessionStorage.getItem(PUBLISH_PWD_KEY)) {
      sessionStorage.setItem(PUBLISH_PWD_KEY, pwd);
    }
    return pwd;
  }

  async function loadInbox() {
    const pwd = ensureAdminPassword();
    if (!pwd) {
      const list = $('#inbox-list');
      if (list) list.innerHTML = '<p class="text-muted">Introduz a password do Worker para ver o inbox.</p>';
      return;
    }
    try {
      const res = await fetch(
        API_BASE + '/submissions?password=' + encodeURIComponent(pwd) + '&filter=all',
        { cache: 'no-store' }
      );
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          forceReLogin('Password incorrecta — entra de novo.');
          return;
        }
        toast(data.error || 'Falha ao carregar inbox', 'error');
        return;
      }
      submissions = data.submissions || [];
      renderInbox();
      renderDashboard();
    } catch (e) {
      toast('Erro de rede no inbox: ' + e.message, 'error');
    }
  }

  function typeLabel(t) {
    const map = {
      inscricao: 'Inscrição',
      'pergunta-modalidade': 'Pergunta · modalidade',
      'pergunta-evento': 'Pergunta · evento',
      contacto: 'Contacto',
      contact: 'Contacto',
      doacao: 'Doação SOS',
      sos: 'Doação SOS',
      form: 'Formulário'
    };
    return map[t] || t || 'Formulário';
  }

  function normalizeAoPhone(phone) {
    let d = String(phone || '').replace(/\D/g, '');
    if (d.startsWith('244')) return d;
    if (d.length === 9) return '244' + d;
    return d;
  }

  function renderInbox() {
    const list = $('#inbox-list');
    const openCount = submissions.filter((s) => !s.handled).length;
    updateInboxBadges(openCount);
    if (!list) return;

    let rows = submissions;
    if (inboxFilter === 'open') rows = rows.filter((s) => !s.handled);
    else if (inboxFilter === 'handled') rows = rows.filter((s) => s.handled);
    else if (inboxFilter === 'doacao') {
      rows = rows.filter((s) => s.type === 'doacao' || s.type === 'sos');
    }
    // 'all' — no extra filter

    if (!rows.length) {
      list.innerHTML = '<p class="text-muted">Nenhuma mensagem neste filtro.</p>';
      return;
    }

    list.innerHTML = rows
      .map((s) => {
        const f = s.fields || {};
        const name = f.nome || f.name || '—';
        const phone = f.telefone || f.phone || '';
        const when = s.createdAt
          ? new Date(s.createdAt).toLocaleString('pt-AO', { dateStyle: 'short', timeStyle: 'short' })
          : '';
        const fieldLines = Object.keys(f)
          .filter((k) => f[k] && k !== 'comprovativo')
          .slice(0, 14)
          .map((k) => {
            const raw = String(f[k]);
            if (
              (k === 'comprovativo_url' || k === 'receipt_url') &&
              /^https?:\/\//i.test(raw)
            ) {
              return `<div><strong>Comprovativo:</strong> <a href="${esc(raw)}" target="_blank" rel="noopener">Ver ficheiro</a></div>`;
            }
            return `<div><strong>${esc(k)}:</strong> ${esc(raw)}</div>`;
          })
          .join('');
        const canConvert = s.type === 'inscricao' || s.type === 'form';
        const receiptUrl =
          (f.comprovativo_url && String(f.comprovativo_url)) ||
          (f.receipt_url && String(f.receipt_url)) ||
          '';
        return `
        <article class="inbox-card ${s.handled ? 'is-handled' : 'is-open'}" data-id="${esc(s.id)}">
          <div class="inbox-card-top">
            <h3>${esc(typeLabel(s.type))} · ${esc(name)}</h3>
            <span class="inbox-meta">${esc(when)} ${s.handled ? '· Tratada' : '· Aberta'}</span>
          </div>
          <div class="inbox-fields">${fieldLines}</div>
          ${s.message ? `<div class="inbox-message">${esc(s.message)}</div>` : ''}
          <div class="inbox-actions">
            ${phone ? `<a class="btn btn-sm btn-solid" href="https://wa.me/${normalizeAoPhone(phone)}" target="_blank" rel="noopener">WhatsApp</a>` : ''}
            ${receiptUrl ? `<a class="btn btn-sm btn-ghost" href="${esc(receiptUrl)}" target="_blank" rel="noopener">Comprovativo</a>` : ''}
            <button type="button" class="btn btn-sm btn-ghost" data-toggle-handled="${esc(s.id)}" data-handled="${s.handled ? '1' : '0'}">
              ${s.handled ? 'Marcar por tratar' : 'Marcar tratada'}
            </button>
            ${canConvert ? `<button type="button" class="btn btn-sm btn-ghost" data-convert-client="${esc(s.id)}">Converter em cliente</button>` : ''}
            <button type="button" class="btn btn-sm btn-danger" data-delete-sub="${esc(s.id)}">Eliminar</button>
          </div>
        </article>`;
      })
      .join('');

    $$('[data-toggle-handled]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.toggleHandled;
        const currently = btn.dataset.handled === '1';
        setSubmissionHandled(id, !currently);
      });
    });
    $$('[data-delete-sub]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.deleteSub;
        if (confirm('Eliminar esta mensagem permanentemente?')) deleteSubmission(id);
      });
    });
    $$('[data-convert-client]').forEach((btn) => {
      btn.addEventListener('click', () => convertSubmissionToClient(btn.dataset.convertClient));
    });
  }

  async function setSubmissionHandled(id, handled) {
    const pwd = ensureAdminPassword();
    if (!pwd) return;
    try {
      const res = await fetch(API_BASE + '/submissions/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pwd, id, handled })
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          forceReLogin('Password incorrecta — entra de novo.');
          return;
        }
        toast(data.error || 'Falha ao actualizar', 'error');
        return;
      }
      const row = submissions.find((s) => s.id === id);
      if (row) {
        row.handled = handled;
        row.handledAt = handled ? new Date().toISOString() : null;
      }
      renderInbox();
      renderDashboard();
      toast(handled ? 'Marcada como tratada' : 'Marcada como aberta', 'success');
    } catch (e) {
      toast('Erro: ' + e.message, 'error');
    }
  }

  async function deleteSubmission(id) {
    const pwd = ensureAdminPassword();
    if (!pwd) return;
    try {
      const res = await fetch(API_BASE + '/submissions/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pwd, id })
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          forceReLogin('Password incorrecta — entra de novo.');
          return;
        }
        toast(data.error || 'Falha ao eliminar', 'error');
        return;
      }
      submissions = submissions.filter((s) => s.id !== id);
      renderInbox();
      renderDashboard();
      toast('Mensagem eliminada', 'success');
    } catch (e) {
      toast('Erro: ' + e.message, 'error');
    }
  }

  // ---------- Members / Clientes ----------
  function statusLabel(st) {
    const map = {
      activo: 'Activo',
      a_expirar: 'A expirar',
      expirado: 'Expirado',
      esgotado: 'Esgotado',
      pausado: 'Pausado',
      cancelado: 'Cancelado'
    };
    return map[st] || st || '—';
  }

  async function loadMembers() {
    const pwd = ensureAdminPassword();
    if (!pwd) {
      const list = $('#clients-list');
      if (list) list.innerHTML = '<p class="text-muted">Introduz a password do Worker para ver clientes.</p>';
      return;
    }
    try {
      const res = await fetch(
        API_BASE + '/members?password=' + encodeURIComponent(pwd),
        { cache: 'no-store' }
      );
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          forceReLogin('Password incorrecta — entra de novo.');
          return;
        }
        toast(data.error || 'Falha ao carregar clientes', 'error');
        return;
      }
      members = data.members || [];
      renderMembers();
      renderDashboard();
    } catch (e) {
      toast('Erro de rede (clientes): ' + e.message, 'error');
    }
  }

  function renderMembers() {
    const list = $('#clients-list');
    if (!list) return;

    let rows = members;
    if (clientFilter !== 'all') {
      rows = rows.filter((m) => (m.computedStatus || m.status) === clientFilter);
    }

    if (!rows.length) {
      list.innerHTML = '<p class="text-muted">Nenhum cliente neste filtro.</p>';
      return;
    }

    list.innerHTML = rows
      .map((m) => {
        const st = m.computedStatus || m.status || 'activo';
        const classesInfo =
          m.classesTotal != null
            ? `${m.classesUsed || 0} / ${m.classesTotal}`
            : '—';
        const period =
          m.startDate || m.endDate
            ? `${m.startDate || '?'} → ${m.endDate || '?'}`
            : '—';
        const phone = m.telefone || '';
        return `
        <article class="client-card" data-id="${esc(m.id)}">
          <div class="client-card-top">
            <h3>${esc(m.nome || '—')}</h3>
            <span class="client-status ${esc(st)}">${esc(statusLabel(st))}</span>
          </div>
          <div class="client-fields">
            ${phone ? `<div><strong>Tel:</strong> ${esc(phone)}</div>` : ''}
            ${m.email ? `<div><strong>Email:</strong> ${esc(m.email)}</div>` : ''}
            <div><strong>Tipo:</strong> ${esc(m.tipo || '—')} ${m.modalidade ? '· ' + esc(m.modalidade) : ''}</div>
            ${m.pack ? `<div><strong>Pack:</strong> ${esc(m.pack)}</div>` : ''}
            <div><strong>Validade:</strong> ${esc(period)}</div>
            <div><strong>Aulas:</strong> ${esc(classesInfo)}</div>
            ${m.taxaPaga ? '<div><strong>Taxa:</strong> paga</div>' : ''}
            ${m.notes ? `<div><strong>Notas:</strong> ${esc(m.notes)}</div>` : ''}
          </div>
          <div class="client-actions">
            ${phone ? `<a class="btn btn-sm btn-solid" href="https://wa.me/${normalizeAoPhone(phone)}" target="_blank" rel="noopener">WhatsApp</a>` : ''}
            <button type="button" class="btn btn-sm btn-ghost" data-edit-member="${esc(m.id)}">Editar</button>
            <button type="button" class="btn btn-sm btn-danger" data-delete-member="${esc(m.id)}">Eliminar</button>
          </div>
        </article>`;
      })
      .join('');

    $$('[data-edit-member]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const m = members.find((x) => x.id === btn.dataset.editMember);
        if (m) openMemberModal(m);
      });
    });
    $$('[data-delete-member]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (confirm('Eliminar este cliente?')) deleteMember(btn.dataset.deleteMember);
      });
    });
  }

  function openMemberModal(member) {
    editingMemberId = member?.id || null;
    const title = $('#modal-member-title');
    if (title) title.textContent = member ? 'Editar cliente' : 'Novo cliente';
    $('#m-id').value = member?.id || '';
    $('#m-nome').value = member?.nome || '';
    $('#m-telefone').value = member?.telefone || '';
    $('#m-email').value = member?.email || '';
    $('#m-tipo').value = member?.tipo || 'Modalidade';
    $('#m-modalidade').value = member?.modalidade || '';
    $('#m-pack').value = member?.pack || '';
    $('#m-start').value = member?.startDate || '';
    $('#m-end').value = member?.endDate || '';
    $('#m-classes-total').value = member?.classesTotal != null ? member.classesTotal : '';
    $('#m-classes-used').value = member?.classesUsed != null ? member.classesUsed : 0;
    $('#m-status').value = member?.status || 'activo';
    $('#m-taxa').checked = !!member?.taxaPaga;
    $('#m-notes').value = member?.notes || '';
    $('#member-modal')?.classList.add('open');
  }

  function closeMemberModal() {
    editingMemberId = null;
    $('#member-modal')?.classList.remove('open');
  }

  function memberFromForm() {
    const totalVal = $('#m-classes-total').value.trim();
    return {
      id: $('#m-id').value || undefined,
      nome: $('#m-nome').value.trim(),
      telefone: $('#m-telefone').value.trim(),
      email: $('#m-email').value.trim(),
      tipo: $('#m-tipo').value,
      modalidade: $('#m-modalidade').value.trim(),
      pack: $('#m-pack').value.trim(),
      startDate: $('#m-start').value,
      endDate: $('#m-end').value,
      classesTotal: totalVal === '' ? null : Number(totalVal),
      classesUsed: Number($('#m-classes-used').value) || 0,
      status: $('#m-status').value,
      taxaPaga: $('#m-taxa').checked,
      notes: $('#m-notes').value.trim()
    };
  }

  async function saveMemberFromForm() {
    const member = memberFromForm();
    if (!member.nome) {
      toast('Nome é obrigatório', 'error');
      return;
    }
    const pwd = ensureAdminPassword();
    if (!pwd) return;
    try {
      const res = await fetch(API_BASE + '/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pwd, member })
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          forceReLogin('Password incorrecta — entra de novo.');
          return;
        }
        toast(data.error || 'Falha ao guardar', 'error');
        return;
      }
      const saved = data.member;
      const idx = members.findIndex((m) => m.id === saved.id);
      if (idx >= 0) members[idx] = saved;
      else members.unshift(saved);
      closeMemberModal();
      renderMembers();
      renderDashboard();
      toast('Cliente guardado', 'success');
    } catch (e) {
      toast('Erro: ' + e.message, 'error');
    }
  }

  async function deleteMember(id) {
    const pwd = ensureAdminPassword();
    if (!pwd) return;
    try {
      const res = await fetch(API_BASE + '/members/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pwd, id })
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          forceReLogin('Password incorrecta — entra de novo.');
          return;
        }
        toast(data.error || 'Falha ao eliminar', 'error');
        return;
      }
      members = members.filter((m) => m.id !== id);
      renderMembers();
      renderDashboard();
      toast('Cliente eliminado', 'success');
    } catch (e) {
      toast('Erro: ' + e.message, 'error');
    }
  }

  function convertSubmissionToClient(subId) {
    const s = submissions.find((x) => x.id === subId);
    if (!s) return;
    const f = s.fields || {};
    const today = new Date().toISOString().slice(0, 10);
    const end = new Date();
    end.setDate(end.getDate() + 30);
    const endStr = end.toISOString().slice(0, 10);
    const detalhe = f.detalhe_mod || f.detalhe_trial || f.detalhe || '';
    const pack = f.pack_grupo || f.pack_pt || f.pack_avulsa || f.plano || '';
    openMemberModal({
      nome: f.nome || f.name || '',
      telefone: f.telefone || f.phone || '',
      email: f.email || '',
      tipo: f.tipo || 'Modalidade',
      modalidade: detalhe,
      pack: pack,
      startDate: today,
      endDate: f.tipo === 'Aula experimental' ? today : endStr,
      status: 'activo',
      taxaPaga: !!(f.taxa_nova && String(f.taxa_nova).toLowerCase().includes('sim')),
      notes: f.mensagem || '',
      sourceSubmissionId: s.id
    });
    switchPanel('clients');
  }

  // ---------- Boot ----------
  async function loadAll() {
    loadDrafts();
    seedFromDefaults();
    await loadRemoteCatalog();
    renderProducts();
    renderZones();
    renderMedia();
    renderHero();
    renderSections();
    renderCoaches();
    renderResultados();
    renderHomeEventEditor();
    renderSlots();
    renderDashboard();
    loadInbox();
    loadMembers();
  }

  async function restoreSessionOrLogin() {
    // Stale flag without password (old “any 6+ char” sessions) → force login
    const hadFlag =
      sessionStorage.getItem(AUTH_KEY) === '1' ||
      localStorage.getItem(AUTH_KEY) === '1';
    if (hadFlag && !getAdminPassword()) {
      clearAllAuth();
    }

    if (!isAuthed()) {
      clearAuthFlags();
      showLoginOnly();
      return;
    }

    // Re-check password with Worker so a wrong saved password cannot keep the panel open
    const pwd = getAdminPassword();
    // Ensure password is in sessionStorage for this tab (survives hard reload)
    if (pwd && !sessionStorage.getItem(PUBLISH_PWD_KEY)) {
      sessionStorage.setItem(PUBLISH_PWD_KEY, pwd);
    }
    if (!sessionStorage.getItem(AUTH_KEY)) {
      sessionStorage.setItem(AUTH_KEY, '1');
    }

    // Optimistic UI: show shell immediately so hard refresh does not flash the login form
    showShell();
    loadAll();

    const check = await verifyPasswordWithWorker(pwd);
    if (check.ok) {
      return;
    }
    // Only a real 401 (wrong password) should kill the session
    if (check.reason === 'invalid') {
      clearAllAuth();
      showLoginOnly();
      const err = $('#login-error');
      if (err) err.textContent = 'Sessão inválida — introduz a password correcta.';
      return;
    }
    // Network / server blip on reload: keep the session open (already shown).
    // Inbox/publish may fail until the Worker responds; drafts still work offline.
    toast(
      check.reason === 'network'
        ? 'Sessão restaurada (sem ligação ao servidor — tenta de novo em breve).'
        : 'Sessão restaurada (servidor ocupado — API pode falhar momentaneamente).',
      'error'
    );
  }

  function init() {
    bindConfirmModal();
    restoreSessionOrLogin();

    $('#login-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      tryLogin();
    });

    $('#btn-toggle-password')?.addEventListener('click', () => {
      const input = $('#login-password');
      const btn = $('#btn-toggle-password');
      if (!input || !btn) return;
      const revealing = input.type === 'password';
      input.type = revealing ? 'text' : 'password';
      const eye = btn.querySelector('.pwd-show');
      const hide = btn.querySelector('.pwd-hide');
      if (eye) {
        if (revealing) eye.setAttribute('hidden', '');
        else eye.removeAttribute('hidden');
      }
      if (hide) {
        if (revealing) hide.removeAttribute('hidden');
        else hide.setAttribute('hidden', '');
      }
      btn.setAttribute('aria-label', revealing ? 'Ocultar password' : 'Mostrar password');
    });

    initTabs();

    $('#btn-new-product')?.addEventListener('click', () => openProductModal(null));
    $('#btn-save-product')?.addEventListener('click', saveProductFromForm);
    $('#btn-close-product')?.addEventListener('click', closeProductModal);
    $('#product-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'product-modal') closeProductModal();
    });

    $('#btn-add-zone')?.addEventListener('click', addZone);

    $('#media-file-input')?.addEventListener('change', (e) => {
      const files = e.target.files;
      if (files?.length) onMediaFiles(files);
      e.target.value = '';
    });
    $('#btn-upload-media')?.addEventListener('click', () => $('#media-file-input')?.click());

    // Hero panel
    $('#btn-hero-upload')?.addEventListener('click', () => $('#hero-file-input')?.click());
    $('#hero-file-input')?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file) return;
      const result = await uploadToCloudinary(file);
      if (result) {
        mediaLibrary.unshift({
          url: result.url,
          publicId: result.publicId,
          resourceType: result.resourceType,
          name: file.name,
          at: new Date().toISOString()
        });
        localStorage.setItem(MEDIA_LIB, JSON.stringify(mediaLibrary));
        addHeroFromUrl(result.url, result.publicId, '');
        renderMedia();
      }
    });
    $('#btn-hero-from-media')?.addEventListener('click', () => {
      pickingSlot = '__hero__';
      switchPanel('media');
      toast('Escolhe uma imagem da biblioteca (botão Usar)');
    });

    $('#btn-mod-add')?.addEventListener('click', () => {
      ensureMods().push({
        id: newModId(),
        title: 'Nova modalidade',
        subtitle: '',
        image: '',
        href: '/modalidades',
        order: ensureMods().length
      });
      renderSections();
      toast('Modalidade adicionada — preenche os campos');
    });

    $('#btn-coach-add')?.addEventListener('click', () => {
      ensureCoaches().push({
        id: newCoachId(),
        name: 'Novo coach',
        role: 'Coach',
        image: '',
        order: ensureCoaches().length
      });
      renderCoaches();
      toast('Coach adicionado — preenche os campos');
    });

    $('#btn-res-add')?.addEventListener('click', () => {
      ensureResultados().push({
        id: newResId(),
        image: '',
        alt: 'Transformação, antes e depois',
        order: ensureResultados().length
      });
      renderResultados();
      toast('Resultado adicionado — carrega uma imagem');
    });

    $('#btn-save-draft')?.addEventListener('click', saveDrafts);
    $('#btn-publish')?.addEventListener('click', publish);
    $('#btn-logout')?.addEventListener('click', logout);

    // Sticky bar mirrors
    $('#sticky-save')?.addEventListener('click', saveDrafts);
    $('#sticky-publish')?.addEventListener('click', publish);

    // Inbox
    $('#btn-refresh-inbox')?.addEventListener('click', loadInbox);
    $$('.inbox-filter').forEach((btn) => {
      btn.addEventListener('click', () => {
        $$('.inbox-filter').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        inboxFilter = btn.dataset.filter || 'open';
        renderInbox();
      });
    });

    // Clients
    $('#btn-refresh-clients')?.addEventListener('click', loadMembers);
    $('#btn-new-client')?.addEventListener('click', () => openMemberModal(null));
    $('#btn-save-member')?.addEventListener('click', saveMemberFromForm);
    $('#btn-close-member')?.addEventListener('click', closeMemberModal);
    $('#btn-close-member-2')?.addEventListener('click', closeMemberModal);
    $('#member-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'member-modal') closeMemberModal();
    });
    $$('.client-filter').forEach((btn) => {
      btn.addEventListener('click', () => {
        $$('.client-filter').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        clientFilter = btn.dataset.filter || 'all';
        renderMembers();
      });
    });

    $('#btn-logout-side')?.addEventListener('click', logout);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
