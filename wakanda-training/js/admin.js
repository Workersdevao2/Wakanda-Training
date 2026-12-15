/**
 * Wakanda Training — Admin Panel
 * Drafts → localStorage | Publish → Cloudflare Worker → Cloudinary catalog.json
 */
(function () {
  'use strict';

  // ---------- CONFIG (edit after Worker deploy) ----------
  const API_BASE = 'https://wakanda-publish.workersdevao.workers.dev';
  const ADMIN_DATA_URL = API_BASE + '/admin/data';
  const PUBLISH_URL = API_BASE + '/publish';
  const CATALOG_API = API_BASE + '/catalog'; // Worker / D1 cache (not Cloudinary CDN)
  const SOS_DONATIONS_URL = API_BASE + '/sos-donations';
  const CLOUD_NAME = 'qcyzyqdm';
  const UPLOAD_PRESET = 'forever_unsigned'; // create in Cloudinary dashboard (unsigned)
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
  let clientSearch = '';
  let clientSort = 'priority';
  let selectedClientIds = new Set();
  let trainingDate = new Date().toISOString().slice(0, 10);
  let trainingsSummary = null;
  let trainingSearch = '';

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
  // Session only (same policy as Búzios): password + auth flag live in sessionStorage
  // (survive hard reload, not full tab/PWA close). Never use localStorage for auth —
  // shared gym/reception devices must not keep the admin password after close.
  const PUBLISH_PWD_KEY = 'wt_publish_pwd';

  function stripLegacyLocalAuth() {
    try {
      localStorage.removeItem(AUTH_KEY);
      localStorage.removeItem(PUBLISH_PWD_KEY);
    } catch (e) {}
  }

  function getAdminPassword() {
    return sessionStorage.getItem(PUBLISH_PWD_KEY) || '';
  }

  function isAuthed() {
    return sessionStorage.getItem(AUTH_KEY) === '1' && !!getAdminPassword();
  }

  function setAuthed() {
    sessionStorage.setItem(AUTH_KEY, '1');
    stripLegacyLocalAuth();
    try {
      document.documentElement.classList.add('admin-authed');
    } catch (e) {}
  }

  function clearAuthFlags() {
    sessionStorage.removeItem(AUTH_KEY);
    stripLegacyLocalAuth();
    try {
      document.documentElement.classList.remove('admin-authed');
    } catch (e) {}
  }

  function clearPublishPassword() {
    sessionStorage.removeItem(PUBLISH_PWD_KEY);
    try {
      localStorage.removeItem(PUBLISH_PWD_KEY);
    } catch (e) {}
  }

  function clearAllAuth() {
    clearAuthFlags();
    clearPublishPassword();
  }

  function logout() {
    clearAllAuth();
    location.reload();
  }

  function setPublishPassword(pwd) {
    if (!pwd) return;
    sessionStorage.setItem(PUBLISH_PWD_KEY, pwd);
    try {
      localStorage.removeItem(PUBLISH_PWD_KEY);
    } catch (e) {}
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
      setAuthed();
      setPublishPassword(pwd);
      showShell();
      loadAll();
      return;
    }

    // Worker unreachable: allow exact local emergency password only (not any long string)
    if (result.reason === 'network' || result.reason === 'server') {
      if (pwd === LOCAL_FALLBACK_PASSWORD) {
        setAuthed();
        setPublishPassword(pwd);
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
    try {
      document.documentElement.classList.add('admin-authed');
    } catch (e) {}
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
    try {
      document.documentElement.classList.remove('admin-authed');
    } catch (e) {}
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
    // Worker /catalog first (fresh D1 cache). Cloudinary unversioned raw is often CDN-stale for days.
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
    // Catalog sticky bar is for loja drafts/publish only — hide on ops panels
    // Use class: CSS display:flex overrides the HTML [hidden] attribute
    const sticky = document.querySelector('.admin-sticky-bar');
    const hideSticky = name === 'sos' || name === 'academy' || name === 'clients' || name === 'trainings' || name === 'inbox';
    if (sticky) sticky.classList.toggle('is-sos-hidden', hideSticky);
    if (name === 'clients') loadMembers();
    if (name === 'trainings') loadTrainings();
    if (name === 'inbox') loadInbox();
    if (name === 'sos') loadSosDonations();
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

  /** Academy video upload — same unsigned preset, resource_type video, folder academy */
  const ACADEMY_VIDEO_MAX_BYTES = 100 * 1024 * 1024; // ~100 MB soft limit

  /** @returns {Promise<{url, publicId, resourceType, thumbnailUrl?}|null>} */
  async function uploadVideoToCloudinary(file) {
    if (!CLOUD_NAME || !UPLOAD_PRESET) {
      toast('Configura CLOUD_NAME e UPLOAD_PRESET no admin.js', 'error');
      return null;
    }
    const isVideo =
      (file.type && file.type.startsWith('video/')) ||
      /\.(mp4|webm|mov|m4v)$/i.test(file.name || '');
    if (!isVideo) {
      toast('Ficheiro não é vídeo (MP4 / WebM / MOV)', 'error');
      return null;
    }
    if (file.size > ACADEMY_VIDEO_MAX_BYTES) {
      toast('Vídeo demasiado grande (máx. ~100 MB). Comprime ou usa o URL manual.', 'error');
      return null;
    }

    const fd = new FormData();
    fd.append('file', file);
    fd.append('upload_preset', UPLOAD_PRESET);
    fd.append('folder', CLOUD_FOLDER + '/academy');

    toast('A carregar vídeo… (pode demorar)');
    try {
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/video/upload`,
        { method: 'POST', body: fd }
      );
      const data = await res.json();
      if (!res.ok) {
        const msg = data.error?.message || 'Falha no upload do vídeo';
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
        resourceType: data.resource_type || 'video',
        duration: data.duration,
        bytes: data.bytes
      };
    } catch (e) {
      toast('Erro de rede no upload do vídeo', 'error');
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

  // ---------- SOS public donations ----------
  let sosDonations = [];
  let sosGoal = 500000000;
  let sosManualRaised = null; // null / ≤0 → public page uses sum of list

  const SOS_LEVEL_LABELS = {
    solidario: 'Solidário',
    regular: 'Regular',
    forte: 'Forte',
    embaixador: 'Embaixador',
    pilar: 'Pilar',
    fundacao: 'Fundação',
    estrutura: 'Estrutura',
    reerguer: 'Reerguer',
    lenda: 'Lenda'
  };

  function sosLevelFromAmount(amount) {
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

  function formatSosKz(n) {
    const v = Math.round(Number(n) || 0);
    return v.toLocaleString('pt-PT') + ' Kz';
  }

  function todayDdMmYyyy() {
    const d = new Date();
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    return dd + '/' + mm + '/' + d.getFullYear();
  }

  function parseDdMmYyyy(s) {
    const m = String(s || '').trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (!m) return 0;
    return new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1])).getTime() || 0;
  }

  function sortedSosDonations() {
    return [...sosDonations].sort((a, b) => {
      const tb = parseDdMmYyyy(b.date);
      const ta = parseDdMmYyyy(a.date);
      if (tb !== ta) return tb - ta;
      return String(b.id || '').localeCompare(String(a.id || ''));
    });
  }

  function updateSosSummary() {
    const listTotal = sosDonations.reduce((s, d) => s + (Number(d.amount) || 0), 0);
    // Prefer value currently in the input (user may have typed but not yet published)
    const inputVal = $('#sos-manual-raised') ? Number($('#sos-manual-raised').value) : NaN;
    const manual =
      Number.isFinite(inputVal) && inputVal > 0
        ? Math.round(inputVal)
        : sosManualRaised != null && sosManualRaised > 0
          ? sosManualRaised
          : null;
    const effective = manual != null ? manual : listTotal;
    const pct = sosGoal > 0 ? (effective / sosGoal) * 100 : 0;
    const pctLabel =
      pct < 0.05 && effective > 0 ? pct.toFixed(2).replace('.', ',') : pct.toFixed(1).replace('.', ',');
    if ($('#sos-sum-total')) $('#sos-sum-total').textContent = formatSosKz(listTotal);
    if ($('#sos-sum-goal')) $('#sos-sum-goal').textContent = formatSosKz(sosGoal);
    if ($('#sos-sum-pct')) $('#sos-sum-pct').textContent = pctLabel + '%';
    if ($('#sos-sum-count')) $('#sos-sum-count').textContent = String(sosDonations.length);
    if ($('#sos-sum-effective')) {
      $('#sos-sum-effective').textContent =
        manual != null
          ? 'Site usa: ' + formatSosKz(manual) + ' (manual)'
          : 'Site usa: ' + formatSosKz(listTotal) + ' (soma da lista)';
    }
  }

  function renderSosDonations() {
    const list = $('#sos-donation-list');
    if (!list) return;
    updateSosSummary();
    const rows = sortedSosDonations();
    if (!rows.length) {
      list.innerHTML = '<p class="text-muted">Nenhuma doação pública ainda. Adiciona acima e publica.</p>';
      return;
    }
    list.innerHTML = rows
      .map((d) => {
        const level = SOS_LEVEL_LABELS[d.level] || d.level || '';
        return (
          '<article class="inbox-card is-open" data-sos-id="' +
          esc(d.id) +
          '">' +
          '<div class="inbox-card-top">' +
          '<strong>' +
          esc(d.name) +
          '</strong>' +
          '<span class="inbox-meta">' +
          esc(d.date || '—') +
          (level ? ' · ' + esc(level) : '') +
          '</span>' +
          '</div>' +
          '<div class="inbox-fields">' +
          '<div><strong>Valor:</strong> ' +
          esc(formatSosKz(d.amount)) +
          '</div>' +
          '<div><strong>Onde:</strong> ' +
          esc(d.where || 'Angola') +
          '</div>' +
          (d.anonymous ? '<div><strong>Anónimo:</strong> sim</div>' : '') +
          '</div>' +
          '<div class="inbox-actions">' +
          '<button type="button" class="btn btn-sm btn-ghost" data-sos-edit="' +
          esc(d.id) +
          '">Editar</button>' +
          '<button type="button" class="btn btn-sm btn-ghost" data-sos-del="' +
          esc(d.id) +
          '">Remover</button>' +
          '</div>' +
          '</article>'
        );
      })
      .join('');
  }

  async function loadSosDonations() {
    const list = $('#sos-donation-list');
    try {
      const res = await fetch(SOS_DONATIONS_URL + '?t=' + Date.now(), { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      sosGoal = Number(data.goal) > 0 ? Number(data.goal) : 500000000;
      sosDonations = Array.isArray(data.donations) ? data.donations : [];
      const m = Number(data.manualRaised);
      sosManualRaised = Number.isFinite(m) && m > 0 ? Math.round(m) : null;
      if ($('#sos-manual-raised')) {
        $('#sos-manual-raised').value = sosManualRaised != null ? String(sosManualRaised) : '';
      }
      renderSosDonations();
    } catch (e) {
      if (list) list.innerHTML = '<p class="text-muted">Não foi possível carregar doações: ' + esc(e.message) + '</p>';
      toast('Erro ao carregar doações SOS: ' + e.message, 'error');
    }
  }

  function clearSosForm() {
    const idEl = $('#sos-edit-id');
    if (idEl) idEl.value = '';
    if ($('#sos-f-name')) $('#sos-f-name').value = '';
    if ($('#sos-f-amount')) $('#sos-f-amount').value = '';
    if ($('#sos-f-where')) $('#sos-f-where').value = 'Angola';
    if ($('#sos-f-date')) $('#sos-f-date').value = todayDdMmYyyy();
    if ($('#sos-f-level')) $('#sos-f-level').value = '';
    if ($('#sos-f-anon')) $('#sos-f-anon').checked = false;
    const addBtn = $('#btn-sos-add');
    if (addBtn) addBtn.textContent = 'Adicionar à lista';
    const clearBtn = $('#btn-sos-clear');
    if (clearBtn) clearBtn.hidden = true;
  }

  function fillSosForm(d) {
    if (!d) return;
    if ($('#sos-edit-id')) $('#sos-edit-id').value = d.id || '';
    if ($('#sos-f-name')) $('#sos-f-name').value = d.anonymous ? '' : d.name || '';
    if ($('#sos-f-amount')) $('#sos-f-amount').value = d.amount != null ? String(d.amount) : '';
    if ($('#sos-f-where')) $('#sos-f-where').value = d.where || 'Angola';
    if ($('#sos-f-date')) $('#sos-f-date').value = d.date || todayDdMmYyyy();
    if ($('#sos-f-level')) $('#sos-f-level').value = d.level || '';
    if ($('#sos-f-anon')) $('#sos-f-anon').checked = !!d.anonymous;
    const addBtn = $('#btn-sos-add');
    if (addBtn) addBtn.textContent = 'Guardar alterações';
    const clearBtn = $('#btn-sos-clear');
    if (clearBtn) clearBtn.hidden = false;
  }

  function addOrUpdateSosFromForm() {
    const amount = Number($('#sos-f-amount')?.value);
    if (!Number.isFinite(amount) || amount <= 0) {
      toast('Indica um valor válido em Kz', 'error');
      return;
    }
    const anonymous = !!$('#sos-f-anon')?.checked;
    let name = String($('#sos-f-name')?.value || '').trim();
    if (anonymous || !name) {
      name = 'Doador anónimo';
    }
    const where = String($('#sos-f-where')?.value || 'Angola').trim() || 'Angola';
    const date = String($('#sos-f-date')?.value || '').trim() || todayDdMmYyyy();
    const levelOverride = String($('#sos-f-level')?.value || '').trim();
    const level = levelOverride || sosLevelFromAmount(amount);
    const editId = String($('#sos-edit-id')?.value || '').trim();

    if (editId) {
      const idx = sosDonations.findIndex((d) => d.id === editId);
      if (idx >= 0) {
        sosDonations[idx] = {
          ...sosDonations[idx],
          name,
          amount: Math.round(amount),
          where,
          date,
          level,
          anonymous
        };
      }
    } else {
      sosDonations.push({
        id: 'd_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7),
        name,
        amount: Math.round(amount),
        where,
        date,
        level,
        anonymous
      });
    }
    clearSosForm();
    renderSosDonations();
    toast(editId ? 'Doação actualizada (ainda não publicada)' : 'Doação na lista (ainda não publicada)');
  }

  async function publishSosDonations() {
    const pwd = ensureAdminPassword();
    if (!pwd) return;
    try {
      const rawManual = $('#sos-manual-raised') ? String($('#sos-manual-raised').value || '').trim() : '';
      let manualRaised = null;
      if (rawManual !== '') {
        const m = Number(rawManual);
        if (!Number.isFinite(m) || m < 0) {
          toast('Total manual inválido — usa um número ≥ 0 ou deixa vazio', 'error');
          return;
        }
        manualRaised = m > 0 ? Math.round(m) : null;
      }
      const res = await fetch(SOS_DONATIONS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: pwd,
          goal: sosGoal,
          manualRaised,
          donations: sosDonations
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 401) forceReLogin('Password incorrecta');
        toast(data.error || 'Falha ao publicar doações', 'error');
        return;
      }
      const used = data.effectiveTotal != null ? data.effectiveTotal : data.total || 0;
      toast(
        'Publicado em /sos · site mostra ' +
          formatSosKz(used) +
          (data.manualRaised != null ? ' (manual)' : ' (soma da lista)')
      );
      await loadSosDonations();
    } catch (e) {
      toast('Erro de rede: ' + e.message, 'error');
    }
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
      cancelado: 'Cancelado',
      arquivado: 'Arquivado',
      trash: 'Lixeira',
      em_divida: 'Em dívida',
      pendente: 'Pendente'
    };
    return map[st] || st || '—';
  }

  function clientInitials(name) {
    const parts = String(name || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (!parts.length) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function formatDatePT(iso) {
    if (!iso) return '';
    const s = String(iso).slice(0, 10);
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    if (!m) return s;
    return m[3] + '/' + m[2] + '/' + m[1];
  }

  function daysUntilEnd(endIso) {
    if (!endIso) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const endD = new Date(String(endIso).slice(0, 10) + 'T00:00:00');
    if (isNaN(endD.getTime())) return null;
    return Math.round((endD - today) / 86400000);
  }

  function daysPillHtml(days) {
    if (days == null) return '';
    if (days < 0) return '<span class="days-pill danger">' + days + ' dia(s)</span>';
    if (days <= 7) return '<span class="days-pill warn">' + days + ' dia(s)</span>';
    if (days <= 14) return '<span class="days-pill warn">' + days + ' dia(s)</span>';
    return '<span class="days-pill ok">' + days + ' dia(s)</span>';
  }

  function addDaysISO(iso, days) {
    const base = iso ? new Date(String(iso).slice(0, 10) + 'T12:00:00') : new Date();
    if (isNaN(base.getTime())) base.setTime(Date.now());
    base.setDate(base.getDate() + days);
    return base.toISOString().slice(0, 10);
  }

  function todayISOLocal() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  const CLIENT_ROW_ICO = {
    renew:
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.6-6.2"/><path d="M21 3v6h-6"/></svg>',
    wa: '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.15 6.4 2.15 11.84c0 2.08.62 4.02 1.7 5.63L2 22l4.7-1.53a9.86 9.86 0 0 0 5.34 1.55c5.46 0 9.89-4.4 9.89-9.84C21.93 6.4 17.5 2 12.04 2zm5.75 13.99c-.24.67-1.38 1.23-1.9 1.31-.49.07-1.1.1-1.78-.11-.41-.13-.94-.3-1.62-.59-2.85-1.23-4.7-4.1-4.84-4.29-.14-.19-1.15-1.53-1.15-2.92 0-1.39.73-2.07.99-2.36.26-.29.57-.36.76-.36h.55c.18 0 .41-.07.64.49.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.31.38-.44.51-.14.14-.29.29-.12.56.16.28.73 1.2 1.56 1.94 1.08.96 1.98 1.26 2.26 1.4.28.14.45.12.61-.07.17-.19.71-.83.9-1.11.19-.28.38-.23.64-.14.26.1 1.66.78 1.95.92.28.14.47.21.54.33.07.12.07.67-.17 1.34z"/></svg>',
    edit: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    more: '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>'
  };

  function setClientsFilter(filter) {
    clientFilter = filter || 'all';
    selectedClientIds.clear();
    $$('.client-filter').forEach((b) => {
      b.classList.toggle('active', (b.dataset.filter || 'all') === clientFilter);
    });
    renderMembers();
  }


  async function adminData(action, data) {
    const pwd = ensureAdminPassword();
    if (!pwd) throw new Error('Sem password');
    const res = await fetch(ADMIN_DATA_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: pwd, action, data, adminName: 'staff' })
    });
    const json = await res.json().catch(() => ({}));
    if (res.status === 401) {
      forceReLogin('Password incorrecta — entra de novo.');
      throw new Error('Unauthorized');
    }
    if (!res.ok) throw new Error(json.error || 'Pedido falhou');
    return json;
  }

  function clientDisplayName(m) {
    return m.nome || m.name || '—';
  }
  function clientPhone(m) {
    return m.telefone || m.phone || '';
  }
  function clientEndDate(m) {
    return m.endDate || m.planEnd || '';
  }
  function clientStartDate(m) {
    return m.startDate || m.planStart || '';
  }

  async function loadMembers() {
    const pwd = ensureAdminPassword();
    if (!pwd) {
      const list = $('#clients-list');
      if (list) list.innerHTML = '<p class="text-muted">Introduz a password do Worker para ver clientes.</p>';
      return;
    }
    try {
      const data = await adminData('d1_get_clients');
      members = (data.clients || []).map((m) => {
        m.computedStatus = m.computedStatus || memberComputedStatus(m);
        return m;
      });
      renderMembers();
      renderDashboard();
    } catch (e) {
      if (e.message === 'Unauthorized') return;
      toast('Erro clientes: ' + e.message, 'error');
    }
  }

  function memberComputedStatus(m) {
    if (m.deletedAt) return 'trash';
    const st = m.membershipStatus || m.status || '';
    if (st === 'pausado' || st === 'cancelado' || st === 'arquivado') return st;
    const end = clientEndDate(m);
    if (!end) return st || 'activo';
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const endD = new Date(end + 'T00:00:00');
    const days = Math.round((endD - today) / 86400000);
    if (days < 0) return 'expirado';
    if (days <= 7) return 'a_expirar';
    return st || 'activo';
  }

  function filteredMembers() {
    let rows = members.slice();
    if (clientFilter === 'trash') {
      rows = rows.filter((m) => m.deletedAt);
    } else {
      rows = rows.filter((m) => !m.deletedAt);
      if (clientFilter === 'em_divida' || clientFilter === 'pendente') {
        // Billing statuses not yet stored — empty until modelled
        rows = [];
      } else if (clientFilter !== 'all') {
        rows = rows.filter((m) => (m.computedStatus || memberComputedStatus(m)) === clientFilter);
      }
    }
    if (clientSearch) {
      const q = clientSearch.toLowerCase();
      rows = rows.filter((m) => {
        const name = clientDisplayName(m).toLowerCase();
        const phone = clientPhone(m).toLowerCase();
        return name.includes(q) || phone.includes(q);
      });
    }
    if (clientSort === 'name') {
      rows.sort((a, b) => clientDisplayName(a).localeCompare(clientDisplayName(b), 'pt'));
    } else if (clientSort === 'planEnd') {
      rows.sort((a, b) => (clientEndDate(a) || '9999').localeCompare(clientEndDate(b) || '9999'));
    } else if (clientSort === 'recent') {
      rows.sort((a, b) => (b.updatedAt || b.createdAt || '').localeCompare(a.updatedAt || a.createdAt || ''));
    } else {
      // priority: a_expirar, expirado, then name
      const rank = (m) => {
        const s = m.computedStatus || memberComputedStatus(m);
        if (s === 'a_expirar') return 0;
        if (s === 'expirado') return 1;
        if (s === 'activo') return 2;
        return 3;
      };
      rows.sort((a, b) => rank(a) - rank(b) || clientDisplayName(a).localeCompare(clientDisplayName(b), 'pt'));
    }
    return rows;
  }

  function renderClientsSummary() {
    const el = $('#clients-summary');
    if (!el) return;
    const live = members.filter((m) => !m.deletedAt);
    const counts = { activo: 0, a_expirar: 0, expirado: 0, pausado: 0, arquivado: 0 };
    live.forEach((m) => {
      const s = m.computedStatus || memberComputedStatus(m);
      if (counts[s] != null) counts[s]++;
    });
    // Billing-derived tiles not yet modelled — show 0 (Búzios parity labels)
    const divida = 0;
    const pendente = 0;
    const f = clientFilter;
    el.innerHTML =
      '<button type="button" class="stat ok' +
      (f === 'activo' ? ' active' : '') +
      '" data-stat-filter="activo" title="Filtrar activos"><strong>' +
      counts.activo +
      '</strong><span>Activos</span></button>' +
      '<button type="button" class="stat warn' +
      (f === 'a_expirar' ? ' active' : '') +
      '" data-stat-filter="a_expirar" title="Filtrar a expirar"><strong>' +
      counts.a_expirar +
      '</strong><span>A expirar (7d)</span></button>' +
      '<button type="button" class="stat danger' +
      (f === 'expirado' ? ' active' : '') +
      '" data-stat-filter="expirado" title="Filtrar expirados"><strong>' +
      counts.expirado +
      '</strong><span>Expirados</span></button>' +
      '<button type="button" class="stat danger' +
      (f === 'em_divida' ? ' active' : '') +
      '" data-stat-filter="em_divida" title="Filtrar em dívida"><strong>' +
      divida +
      '</strong><span>Em dívida</span></button>' +
      '<button type="button" class="stat neutral' +
      (f === 'pendente' ? ' active' : '') +
      '" data-stat-filter="pendente" title="Filtrar pendentes"><strong>' +
      pendente +
      '</strong><span>Pendentes</span></button>';

    el.querySelectorAll('[data-stat-filter]').forEach((btn) => {
      btn.addEventListener('click', () => setClientsFilter(btn.dataset.statFilter || 'all'));
    });
  }

  function renderMembers() {
    const list = $('#clients-list');
    if (!list) return;
    renderClientsSummary();

    const restoreBtn = $('#bulk-restore-btn');
    if (restoreBtn) restoreBtn.style.display = clientFilter === 'trash' ? '' : 'none';

    const rows = filteredMembers();
    if (!rows.length) {
      list.innerHTML =
        '<div class="clients-empty">Nenhum cliente neste filtro' +
        (clientSearch ? ' / pesquisa' : '') +
        '.</div>';
      updateBulkBar();
      return;
    }

    list.innerHTML = rows
      .map((m) => {
        const st = m.computedStatus || memberComputedStatus(m);
        const end = clientEndDate(m);
        const start = clientStartDate(m);
        const days = daysUntilEnd(end);
        const isExpired = st === 'expirado' || (days != null && days < 0);
        const isExpiring = st === 'a_expirar' || (days != null && days >= 0 && days <= 7 && !isExpired);
        const rowClass = isExpired
          ? 'client-row row-expired'
          : isExpiring
            ? 'client-row row-expiring'
            : 'client-row';
        const phone = clientPhone(m);
        const checked = selectedClientIds.has(m.id) ? ' checked' : '';
        const inTrash = !!m.deletedAt;
        const mem = inTrash ? 'trash' : m.membershipStatus || m.status || st;
        const periodDates =
          start || end
            ? esc(formatDatePT(start) + ' → ' + formatDatePT(end))
            : '';
        const contactBits = [phone, m.email].filter(Boolean).map(esc).join(' · ');
        const planName = m.pack || m.planName || 'Sem plano';
        const planMeta = [m.tipo, m.modalidade].filter(Boolean).map(esc).join(' · ');
        const classesInfo =
          m.classesTotal != null ? (m.classesUsed || 0) + ' / ' + m.classesTotal + ' aulas' : '';
        const planMetaLine = [planMeta, classesInfo, m.taxaPaga ? 'Taxa paga' : '']
          .filter(Boolean)
          .join(' · ');
        const initials = clientInitials(clientDisplayName(m));
        const nameHtml =
          (m.memberNumber != null
            ? '<span class="member-n">Nº ' + esc(String(m.memberNumber)) + '</span> '
            : '') + esc(clientDisplayName(m));

        const btnRenew = inTrash
          ? ''
          : '<button type="button" class="icon-btn btn-renew" data-renew-member="' +
            esc(m.id) +
            '" title="Renovar" aria-label="Renovar">' +
            CLIENT_ROW_ICO.renew +
            '</button>';
        const btnWa = phone
          ? '<a class="icon-btn wa-btn" href="https://wa.me/' +
            normalizeAoPhone(phone) +
            '" target="_blank" rel="noopener" title="WhatsApp" aria-label="WhatsApp">' +
            CLIENT_ROW_ICO.wa +
            '</a>'
          : '';
        const btnEdit = inTrash
          ? ''
          : '<button type="button" class="icon-btn" data-edit-member="' +
            esc(m.id) +
            '" title="Editar" aria-label="Editar">' +
            CLIENT_ROW_ICO.edit +
            '</button>';
        const btnRestore = inTrash
          ? '<button type="button" class="icon-btn btn-restore" data-restore-member="' +
            esc(m.id) +
            '" title="Restaurar" aria-label="Restaurar" style="background:rgba(46,204,113,0.15);color:var(--admin-success);border-color:rgba(46,204,113,0.35)">↩</button>'
          : '';

        const secondaryButtons = inTrash
          ? '<button type="button" data-restore-member="' +
            esc(m.id) +
            '">Restaurar</button>' +
            '<button type="button" class="danger" data-delete-member="' +
            esc(m.id) +
            '" data-purge="1">Apagar já</button>'
          : '<button type="button" data-edit-member="' +
            esc(m.id) +
            '">Editar</button>' +
            (mem !== 'pausado' && mem !== 'arquivado'
              ? '<button type="button" data-status-member="' +
                esc(m.id) +
                '" data-status-v="pausado">Pausar</button>'
              : '') +
            (mem === 'pausado' || mem === 'arquivado'
              ? '<button type="button" data-status-member="' +
                esc(m.id) +
                '" data-status-v="activo">Reactivar</button>'
              : '') +
            (mem !== 'arquivado'
              ? '<button type="button" data-archive-member="' +
                esc(m.id) +
                '">Arquivar</button>'
              : '') +
            '<button type="button" class="danger" data-delete-member="' +
            esc(m.id) +
            '">Lixeira</button>';

        const needsAttention = isExpired || isExpiring;
        const primaryIcons = inTrash
          ? btnRestore + btnWa
          : (needsAttention ? btnRenew + btnWa : btnEdit + btnRenew + btnWa) +
            (needsAttention ? btnEdit : '');

        return (
          '<div class="' +
          rowClass +
          '" data-id="' +
          esc(m.id) +
          '">' +
          '<div class="row-check">' +
          '<input type="checkbox" class="client-select" data-id="' +
          esc(m.id) +
          '"' +
          checked +
          ' aria-label="Seleccionar ' +
          esc(clientDisplayName(m)) +
          '">' +
          '</div>' +
          '<div class="row-main">' +
          '<div class="row-identity">' +
          '<button type="button" class="row-avatar" data-edit-member="' +
          esc(m.id) +
          '" title="Editar cliente" aria-label="Editar">' +
          '<span class="row-avatar-initials">' +
          esc(initials) +
          '</span></button>' +
          '<div class="row-identity-text">' +
          '<span class="row-name" data-edit-member="' +
          esc(m.id) +
          '" title="Editar">' +
          nameHtml +
          '</span>' +
          '<span class="row-badges">' +
          '<span class="status-badge status-' +
          esc(st) +
          '">' +
          esc(statusLabel(st).toLowerCase()) +
          '</span>' +
          (isExpiring && st !== 'a_expirar'
            ? '<span class="status-badge status-a_expirar">a expirar</span>'
            : '') +
          '</span>' +
          '<div class="row-contact">' +
          (contactBits || '—') +
          '</div>' +
          '</div></div></div>' +
          '<div class="row-plan">' +
          '<div class="plan-name">' +
          esc(planName) +
          '</div>' +
          (planMetaLine ? '<div class="plan-meta">' + planMetaLine + '</div>' : '') +
          '</div>' +
          '<div class="row-period">' +
          (periodDates ? '<span class="period-dates">' + periodDates + '</span>' : '') +
          daysPillHtml(days) +
          '</div>' +
          '<div class="row-actions">' +
          primaryIcons +
          '<details class="row-more">' +
          '<summary class="icon-btn" title="Mais acções" aria-label="Mais acções">' +
          CLIENT_ROW_ICO.more +
          '</summary>' +
          '<div class="more-menu">' +
          secondaryButtons +
          '</div></details>' +
          '</div>' +
          (m.notes ? '<div class="row-notes">' + esc(m.notes) + '</div>' : '') +
          '</div>'
        );
      })
      .join('');

    list.querySelectorAll('[data-edit-member]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const m = members.find((x) => x.id === btn.dataset.editMember);
        if (m) openMemberModal(m);
      });
    });
    list.querySelectorAll('[data-renew-member]').forEach((btn) => {
      btn.addEventListener('click', () => quickRenewMember(btn.dataset.renewMember));
    });
    list.querySelectorAll('[data-delete-member]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const purge = btn.getAttribute('data-purge') === '1';
        const ok = await adminConfirm(
          purge ? 'Apagar permanentemente' : 'Apagar cliente',
          purge
            ? '<p>Apagar já, sem recuperação?</p>'
            : '<p>Enviar para a lixeira (recuperável 30 dias)?</p>',
          { okLabel: 'Apagar', danger: true }
        );
        if (ok) deleteMember(btn.dataset.deleteMember, true);
      });
    });
    list.querySelectorAll('[data-restore-member]').forEach((btn) => {
      btn.addEventListener('click', () => restoreMember(btn.dataset.restoreMember));
    });
    list.querySelectorAll('[data-archive-member]').forEach((btn) => {
      btn.addEventListener('click', () => setMemberStatus(btn.dataset.archiveMember, 'arquivado'));
    });
    list.querySelectorAll('[data-status-member]').forEach((btn) => {
      btn.addEventListener('click', () =>
        setMemberStatus(btn.dataset.statusMember, btn.dataset.statusV || 'activo')
      );
    });
    list.querySelectorAll('.client-select').forEach((cb) => {
      cb.addEventListener('change', () => {
        if (cb.checked) selectedClientIds.add(cb.dataset.id);
        else selectedClientIds.delete(cb.dataset.id);
        updateBulkBar();
      });
    });
    updateBulkBar();
  }

  async function setMemberStatus(id, status) {
    const m = members.find((x) => x.id === id);
    if (!m) return;
    try {
      await adminData(
        'update_client',
        Object.assign({}, m, { membershipStatus: status, status: status })
      );
      m.membershipStatus = status;
      m.status = status;
      m.computedStatus = memberComputedStatus(m);
      renderMembers();
      renderDashboard();
      toast('Estado: ' + statusLabel(status), 'success');
    } catch (e) {
      if (e.message === 'Unauthorized') return;
      toast('Erro: ' + e.message, 'error');
    }
  }

  async function quickRenewMember(id) {
    const m = members.find((x) => x.id === id);
    if (!m) return;
    const today = todayISOLocal();
    const currentEnd = clientEndDate(m);
    const daysLeft = daysUntilEnd(currentEnd);
    const startFrom = currentEnd && daysLeft != null && daysLeft >= 0 ? currentEnd : today;
    const newEnd = addDaysISO(startFrom, 30);
    const ok = await adminConfirm(
      'Renovar período',
      '<p>Renovar <strong>' +
        esc(clientDisplayName(m)) +
        '</strong> até <strong>' +
        esc(formatDatePT(newEnd)) +
        '</strong> (+30 dias a partir de ' +
        esc(formatDatePT(startFrom)) +
        ')?</p>',
      { okLabel: 'Renovar' }
    );
    if (!ok) return;
    const payload = Object.assign({}, m, {
      planStart: clientStartDate(m) || startFrom,
      planEnd: newEnd,
      startDate: clientStartDate(m) || startFrom,
      endDate: newEnd,
      membershipStatus: 'activo',
      status: 'activo'
    });
    try {
      const data = await adminData('update_client', payload);
      const saved = data.client || payload;
      saved.computedStatus = memberComputedStatus(saved);
      const idx = members.findIndex((x) => x.id === id);
      if (idx >= 0) members[idx] = Object.assign({}, members[idx], saved);
      else members.push(saved);
      renderMembers();
      renderDashboard();
      toast('Período renovado até ' + formatDatePT(newEnd), 'success');
    } catch (e) {
      if (e.message === 'Unauthorized') return;
      toast('Erro: ' + e.message, 'error');
    }
  }

  function updateBulkBar() {
    const bar = $('#clients-bulk-bar');
    const countEl = $('#clients-bulk-count');
    if (!bar) return;
    const n = selectedClientIds.size;
    bar.style.display = n > 0 ? 'flex' : 'none';
    if (countEl) countEl.textContent = n + ' seleccionado' + (n === 1 ? '' : 's');
  }

  async function openMemberModal(member) {
    const modal = $('#member-modal');
    if (!modal) return;
    const m = member || {};
    $('#modal-member-title').textContent = m.id ? 'Editar cliente' : 'Novo cliente';
    $('#m-id').value = m.id || '';
    $('#m-nome').value = clientDisplayName(m) === '—' ? '' : clientDisplayName(m);
    $('#m-telefone').value = clientPhone(m);
    $('#m-email').value = m.email || '';
    $('#m-tipo').value = m.tipo || '';
    $('#m-modalidade').value = m.modalidade || '';
    $('#m-pack').value = m.pack || m.planName || '';
    $('#m-start').value = clientStartDate(m) || '';
    $('#m-end').value = clientEndDate(m) || '';
    $('#m-classes-total').value = m.classesTotal != null ? m.classesTotal : '';
    $('#m-classes-used').value = m.classesUsed != null ? m.classesUsed : 0;
    $('#m-status').value = m.membershipStatus || m.status || 'activo';
    $('#m-taxa').checked = !!m.taxaPaga;
    $('#m-emergency-name').value = m.emergencyName || '';
    $('#m-emergency-phone').value = m.emergencyPhone || '';
    $('#m-notes').value = m.notes || '';

    const trashBanner = $('#m-trash-banner');
    if (trashBanner) trashBanner.style.display = m.deletedAt ? 'block' : 'none';

    const chips = $('#m-status-chips');
    if (chips) {
      const st = m.computedStatus || memberComputedStatus(m);
      chips.innerHTML = m.id
        ? '<span class="client-status ' + esc(st) + '">' + esc(statusLabel(st)) + '</span>' +
          (m.memberNumber != null ? '<span class="text-muted">#' + m.memberNumber + '</span>' : '')
        : '';
    }

    const host = $('#m-trainings-host');
    if (host) {
      host.innerHTML = m.id ? '<span class="text-muted">A carregar…</span>' : '<span class="text-muted">Guarda o cliente para registar treinos.</span>';
      if (m.id) {
        try {
          const data = await adminData('list_trainings', { clientId: m.id, limit: 10 });
          const list = data.trainings || [];
          host.innerHTML = list.length
            ? list
                .map((t) => {
                  return (
                    '<div style="display:flex;justify-content:space-between;gap:0.5rem;padding:0.25rem 0;border-bottom:1px solid #222;">' +
                    '<span>' +
                    esc(t.trainedDate) +
                    (t.note ? ' · ' + esc(t.note) : '') +
                    '</span>' +
                    '<button type="button" class="btn btn-sm btn-ghost" data-del-tr="' +
                    esc(t.id) +
                    '">✕</button></div>'
                  );
                })
                .join('')
            : '<span class="text-muted">Sem treinos registados.</span>';
          $$('[data-del-tr]', host).forEach((btn) => {
            btn.addEventListener('click', async () => {
              try {
                await adminData('delete_training', { id: btn.dataset.delTr });
                openMemberModal(members.find((x) => x.id === m.id) || m);
                loadTrainings();
              } catch (e) {
                toast(e.message, 'error');
              }
            });
          });
        } catch (e) {
          host.innerHTML = '<span class="text-muted">Treinos indisponíveis (D1?).</span>';
        }
      }
    }

    modal.classList.add('open');
  }

  function closeMemberModal() {
    $('#member-modal')?.classList.remove('open');
  }

  async function saveMemberFromForm() {
    const nome = ($('#m-nome')?.value || '').trim();
    if (!nome) {
      toast('Nome é obrigatório', 'error');
      return;
    }
    const id = ($('#m-id')?.value || '').trim() || 'cli_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
    const payload = {
      id,
      name: nome,
      nome,
      phone: ($('#m-telefone')?.value || '').trim(),
      telefone: ($('#m-telefone')?.value || '').trim(),
      email: ($('#m-email')?.value || '').trim(),
      tipo: ($('#m-tipo')?.value || '').trim(),
      modalidade: ($('#m-modalidade')?.value || '').trim(),
      pack: ($('#m-pack')?.value || '').trim(),
      planName: ($('#m-pack')?.value || '').trim(),
      planStart: $('#m-start')?.value || null,
      planEnd: $('#m-end')?.value || null,
      startDate: $('#m-start')?.value || null,
      endDate: $('#m-end')?.value || null,
      classesTotal: $('#m-classes-total')?.value !== '' ? Number($('#m-classes-total').value) : null,
      classesUsed: Number($('#m-classes-used')?.value || 0),
      membershipStatus: $('#m-status')?.value || 'activo',
      status: $('#m-status')?.value || 'activo',
      taxaPaga: !!$('#m-taxa')?.checked,
      emergencyName: ($('#m-emergency-name')?.value || '').trim(),
      emergencyPhone: ($('#m-emergency-phone')?.value || '').trim(),
      notes: ($('#m-notes')?.value || '').trim()
    };
    try {
      const data = await adminData('update_client', payload);
      const saved = data.client || payload;
      saved.computedStatus = memberComputedStatus(saved);
      const idx = members.findIndex((m) => m.id === saved.id);
      if (idx >= 0) members[idx] = Object.assign({}, members[idx], saved);
      else members.unshift(saved);
      closeMemberModal();
      renderMembers();
      renderDashboard();
      toast('Cliente guardado', 'success');
    } catch (e) {
      if (e.message === 'Unauthorized') return;
      toast('Erro: ' + e.message, 'error');
    }
  }

  async function deleteMember(id, hard) {
    try {
      await adminData('delete_client', { id, hard: !!hard });
      if (hard) {
        const m = members.find((x) => x.id === id);
        if (m) m.deletedAt = new Date().toISOString();
      } else {
        const m = members.find((x) => x.id === id);
        if (m) {
          m.membershipStatus = 'arquivado';
          m.status = 'arquivado';
          m.computedStatus = 'arquivado';
        }
      }
      selectedClientIds.delete(id);
      renderMembers();
      renderDashboard();
      toast(hard ? 'Cliente na lixeira' : 'Cliente arquivado', 'success');
    } catch (e) {
      if (e.message === 'Unauthorized') return;
      toast('Erro: ' + e.message, 'error');
    }
  }

  async function restoreMember(id) {
    try {
      await adminData('restore_client', { id });
      const m = members.find((x) => x.id === id);
      if (m) {
        m.deletedAt = null;
        m.computedStatus = memberComputedStatus(m);
      }
      renderMembers();
      toast('Cliente restaurado', 'success');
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
      name: f.nome || f.name || '',
      telefone: f.telefone || f.phone || '',
      phone: f.telefone || f.phone || '',
      email: f.email || '',
      tipo: f.tipo || 'Modalidade',
      modalidade: detalhe,
      pack: pack,
      startDate: today,
      endDate: f.tipo === 'Aula experimental' ? today : endStr,
      planStart: today,
      planEnd: f.tipo === 'Aula experimental' ? today : endStr,
      status: 'activo',
      membershipStatus: 'activo',
      taxaPaga: !!(f.taxa_nova && String(f.taxa_nova).toLowerCase().includes('sim')),
      notes: f.mensagem || '',
      sourceSubmissionId: s.id,
      fromSubmission: s.id
    });
    switchPanel('clients');
  }

  /* ---------- Treinos ---------- */
  async function loadTrainings() {
    const dateInput = $('#training-date');
    if (dateInput && !dateInput.value) dateInput.value = trainingDate;
    if (dateInput && dateInput.value) trainingDate = dateInput.value;
    try {
      const month = trainingDate.slice(0, 7);
      trainingsSummary = await adminData('trainings_summary', { date: trainingDate, month });
      renderTrainings();
    } catch (e) {
      if (e.message === 'Unauthorized') return;
      const list = $('#trainings-list');
      if (list) {
        list.innerHTML =
          '<p class="text-muted">Treinos requerem D1. Cria a base <code>wakanda-db</code>, aplica migrations e faz deploy do Worker.<br>' +
          esc(e.message) +
          '</p>';
      }
    }
  }

  function renderTrainings() {
    const sumEl = $('#trainings-summary');
    const list = $('#trainings-list');
    if (!trainingsSummary) return;
    const s = trainingsSummary;
    if (sumEl) {
      sumEl.innerHTML =
        '<div style="display:flex;gap:0.75rem;flex-wrap:wrap;font-size:0.85rem;">' +
        '<span><strong>' +
        (s.todayTotal || 0) +
        '</strong> treinos neste dia</span>' +
        '<span><strong>' +
        (s.monthTotal || 0) +
        '</strong> no mês</span>' +
        '<span><strong>' +
        Object.keys(s.todayByClient || {}).length +
        '</strong> clientes hoje</span></div>';
    }
    if (!list) return;
    let sessions = s.daySessions || [];
    if (trainingSearch) {
      const q = trainingSearch.toLowerCase();
      sessions = sessions.filter((t) => {
        const m = members.find((c) => c.id === t.clientId);
        return clientDisplayName(m || {}).toLowerCase().includes(q);
      });
    }
    if (!sessions.length) {
      list.innerHTML = '<p class="text-muted">Nenhum treino neste dia.</p>';
      return;
    }
    list.innerHTML = sessions
      .map((t) => {
        const m = members.find((c) => c.id === t.clientId);
        const name = clientDisplayName(m || { name: t.clientId });
        const monthN = (s.monthByClient && s.monthByClient[t.clientId]) || 0;
        return (
          '<article class="client-card">' +
          '<div class="client-card-top"><h3 style="margin:0;">' +
          esc(name) +
          '</h3>' +
          '<span class="text-muted">' +
          esc((t.trainedAt || '').slice(11, 16) || t.trainedDate) +
          '</span></div>' +
          '<div class="client-fields">' +
          (t.note ? '<div>' + esc(t.note) + '</div>' : '') +
          '<div><strong>Mês:</strong> ' +
          monthN +
          ' treino(s)</div>' +
          (t.recordedBy ? '<div><strong>Por:</strong> ' + esc(t.recordedBy) + '</div>' : '') +
          '</div>' +
          '<div class="client-actions">' +
          '<button type="button" class="btn btn-sm btn-ghost" data-open-client="' +
          esc(t.clientId) +
          '">Ficha</button>' +
          '<button type="button" class="btn btn-sm btn-danger" data-del-training="' +
          esc(t.id) +
          '">Apagar</button></div></article>'
        );
      })
      .join('');

    $$('[data-del-training]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await adminData('delete_training', { id: btn.dataset.delTraining });
          toast('Treino removido', 'success');
          loadTrainings();
          loadMembers();
        } catch (e) {
          toast(e.message, 'error');
        }
      });
    });
    $$('[data-open-client]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const m = members.find((c) => c.id === btn.dataset.openClient);
        if (m) openMemberModal(m);
        else openSheetModal(btn.dataset.openClient, 'Cliente');
      });
    });
  }

  function openTrainingModal() {
    const modal = $('#training-modal');
    if (!modal) return;
    $('#t-client-id').value = '';
    $('#t-client-search').value = '';
    $('#t-client-picked').textContent = '';
    $('#t-client-results').innerHTML = '';
    $('#t-date').value = trainingDate;
    $('#t-note').value = '';
    modal.classList.add('open');
  }
  function closeTrainingModal() {
    $('#training-modal')?.classList.remove('open');
  }

  function renderTrainingClientPicker(q) {
    const host = $('#t-client-results');
    if (!host) return;
    const query = (q || '').toLowerCase().trim();
    let rows = members.filter((m) => !m.deletedAt);
    if (query) {
      rows = rows.filter((m) => {
        return (
          clientDisplayName(m).toLowerCase().includes(query) ||
          clientPhone(m).includes(query)
        );
      });
    }
    rows = rows.slice(0, 20);
    host.innerHTML = rows
      .map((m) => {
        return (
          '<button type="button" class="btn btn-sm btn-ghost" style="display:block;width:100%;text-align:left;margin:0.15rem 0;" data-pick-client="' +
          esc(m.id) +
          '">' +
          esc(clientDisplayName(m)) +
          (clientPhone(m) ? ' · ' + esc(clientPhone(m)) : '') +
          '</button>'
        );
      })
      .join('') || '<p class="text-muted">Sem resultados</p>';
    $$('[data-pick-client]', host).forEach((btn) => {
      btn.addEventListener('click', () => {
        const m = members.find((x) => x.id === btn.dataset.pickClient);
        $('#t-client-id').value = btn.dataset.pickClient;
        $('#t-client-picked').textContent = m ? 'Seleccionado: ' + clientDisplayName(m) : '';
        host.innerHTML = '';
      });
    });
  }

  async function saveTrainingFromForm() {
    const clientId = ($('#t-client-id')?.value || '').trim();
    if (!clientId) {
      toast('Escolhe um cliente', 'error');
      return;
    }
    const date = ($('#t-date')?.value || trainingDate).slice(0, 10);
    const note = ($('#t-note')?.value || '').trim();
    try {
      await adminData('add_training', { clientId, trainedDate: date, note });
      closeTrainingModal();
      toast('Treino registado', 'success');
      if (date === trainingDate) loadTrainings();
      loadMembers();
    } catch (e) {
      toast('Erro: ' + e.message, 'error');
    }
  }

  async function openSheetModal(clientId, name) {
    const modal = $('#sheet-modal');
    if (!modal) return;
    $('#sheet-client-id').value = clientId;
    $('#sheet-modal-title').textContent = 'Ficha · ' + (name || clientId);
    try {
      const data = await adminData('get_training_sheet', { clientId });
      const d = (data.sheet && data.sheet.data) || {};
      $('#sheet-goals').value = d.goals || '';
      $('#sheet-plan').value = d.plan || '';
      $('#sheet-notes').value = d.notes || '';
    } catch (e) {
      $('#sheet-goals').value = '';
      $('#sheet-plan').value = '';
      $('#sheet-notes').value = '';
    }
    modal.classList.add('open');
  }
  function closeSheetModal() {
    $('#sheet-modal')?.classList.remove('open');
  }
  async function saveSheetFromForm() {
    const clientId = $('#sheet-client-id')?.value;
    if (!clientId) return;
    try {
      await adminData('save_training_sheet', {
        clientId,
        data: {
          goals: $('#sheet-goals')?.value || '',
          plan: $('#sheet-plan')?.value || '',
          notes: $('#sheet-notes')?.value || ''
        }
      });
      closeSheetModal();
      toast('Ficha guardada', 'success');
    } catch (e) {
      toast('Erro: ' + e.message, 'error');
    }
  }

  function exportClientsCsv() {
    const rows = filteredMembers().filter((m) => !m.deletedAt);
    const header = ['id', 'memberNumber', 'nome', 'telefone', 'email', 'tipo', 'modalidade', 'pack', 'start', 'end', 'status', 'aulas'];
    const lines = [header.join(',')];
    rows.forEach((m) => {
      const cells = [
        m.id,
        m.memberNumber || '',
        clientDisplayName(m),
        clientPhone(m),
        m.email || '',
        m.tipo || '',
        m.modalidade || '',
        m.pack || m.planName || '',
        clientStartDate(m),
        clientEndDate(m),
        m.computedStatus || m.status || '',
        m.classesTotal != null ? (m.classesUsed || 0) + '/' + m.classesTotal : ''
      ].map((c) => '"' + String(c).replace(/"/g, '""') + '"');
      lines.push(cells.join(','));
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'wakanda-clientes.csv';
    a.click();
  }

  async function copyClientPhones() {
    const phones = filteredMembers()
      .filter((m) => !m.deletedAt)
      .map((m) => clientPhone(m))
      .filter(Boolean);
    try {
      await navigator.clipboard.writeText(phones.join('\n'));
      toast(phones.length + ' telefones copiados', 'success');
    } catch (e) {
      toast('Não foi possível copiar', 'error');
    }
  }

  async function runBulk(action) {
    const ids = Array.from(selectedClientIds);
    if (!ids.length) return;
    if (action === 'whatsapp') {
      const phones = ids
        .map((id) => members.find((m) => m.id === id))
        .map((m) => (m ? clientPhone(m) : ''))
        .filter(Boolean);
      if (phones[0]) window.open('https://wa.me/' + normalizeAoPhone(phones[0]), '_blank');
      if (phones.length > 1) {
        try {
          await navigator.clipboard.writeText(phones.map(normalizeAoPhone).join('\n'));
          toast(phones.length + ' números (primeiro aberto no WA)', 'success');
        } catch (_) {}
      }
      return;
    }
    if (action === 'suspend') {
      for (const id of ids) {
        const m = members.find((x) => x.id === id);
        if (!m) continue;
        m.membershipStatus = 'pausado';
        m.status = 'pausado';
        try {
          await adminData('update_client', Object.assign({}, m, { membershipStatus: 'pausado', status: 'pausado' }));
        } catch (_) {}
      }
      selectedClientIds.clear();
      renderMembers();
      toast('Suspendidos', 'success');
      return;
    }
    if (action === 'archive') {
      for (const id of ids) {
        try {
          await adminData('delete_client', { id, hard: false });
        } catch (_) {}
      }
      selectedClientIds.clear();
      loadMembers();
      return;
    }
    if (action === 'delete') {
      const ok = await adminConfirm('Apagar', '<p>Enviar ' + ids.length + ' cliente(s) para a lixeira?</p>', {
        okLabel: 'Apagar',
        danger: true
      });
      if (!ok) return;
      for (const id of ids) {
        try {
          await adminData('delete_client', { id, hard: true });
        } catch (_) {}
      }
      selectedClientIds.clear();
      loadMembers();
      return;
    }
    if (action === 'restore') {
      for (const id of ids) {
        try {
          await adminData('restore_client', { id });
        } catch (_) {}
      }
      selectedClientIds.clear();
      loadMembers();
    }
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
    // Drop any legacy “Manter sessão” keys from older builds (shared devices).
    stripLegacyLocalAuth();

    // Stale flag without password → force login
    if (sessionStorage.getItem(AUTH_KEY) === '1' && !getAdminPassword()) {
      clearAllAuth();
    }

    if (!isAuthed()) {
      clearAuthFlags();
      showLoginOnly();
      return;
    }

    // Re-check password with Worker so a wrong saved password cannot keep the panel open
    const pwd = getAdminPassword();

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

    // SOS donations
    if ($('#sos-f-date') && !$('#sos-f-date').value) {
      $('#sos-f-date').value = todayDdMmYyyy();
    }
    $('#btn-refresh-sos')?.addEventListener('click', loadSosDonations);
    $('#btn-publish-sos')?.addEventListener('click', publishSosDonations);
    $('#btn-sos-add')?.addEventListener('click', addOrUpdateSosFromForm);
    $('#btn-sos-clear')?.addEventListener('click', clearSosForm);
    $('#sos-manual-raised')?.addEventListener('input', updateSosSummary);
    $('#sos-donation-list')?.addEventListener('click', (e) => {
      const editBtn = e.target.closest('[data-sos-edit]');
      const delBtn = e.target.closest('[data-sos-del]');
      if (editBtn) {
        const id = editBtn.getAttribute('data-sos-edit');
        const row = sosDonations.find((d) => d.id === id);
        if (row) fillSosForm(row);
      }
      if (delBtn) {
        const id = delBtn.getAttribute('data-sos-del');
        sosDonations = sosDonations.filter((d) => d.id !== id);
        renderSosDonations();
        toast('Removida da lista local — publica para actualizar o site');
      }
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
    $('#m-trash-restore')?.addEventListener('click', () => {
      const id = $('#m-id')?.value;
      if (id) restoreMember(id).then(() => openMemberModal(members.find((m) => m.id === id)));
    });
    $('#m-open-sheet')?.addEventListener('click', () => {
      const id = $('#m-id')?.value;
      if (id) openSheetModal(id, $('#m-nome')?.value || id);
    });
    $$('.client-filter').forEach((btn) => {
      btn.addEventListener('click', () => {
        setClientsFilter(btn.dataset.filter || 'all');
      });
    });
    $('#client-search')?.addEventListener('input', (e) => {
      clientSearch = e.target.value || '';
      renderMembers();
    });
    $('#client-sort')?.addEventListener('change', (e) => {
      clientSort = e.target.value || 'priority';
      renderMembers();
    });
    $('#clients-select-all')?.addEventListener('change', (e) => {
      const rows = filteredMembers();
      if (e.target.checked) rows.forEach((m) => selectedClientIds.add(m.id));
      else selectedClientIds.clear();
      renderMembers();
    });
    $$('[data-bulk]').forEach((btn) => {
      btn.addEventListener('click', () => runBulk(btn.dataset.bulk));
    });
    $('#btn-export-clients')?.addEventListener('click', exportClientsCsv);
    $('#btn-copy-phones')?.addEventListener('click', copyClientPhones);
    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '')) {
        const s = $('#client-search');
        if (s && $('#panel-clients')?.classList.contains('active')) {
          e.preventDefault();
          s.focus();
        }
      }
    });

    // Trainings
    const td = $('#training-date');
    if (td) td.value = trainingDate;
    $('#training-date')?.addEventListener('change', (e) => {
      trainingDate = e.target.value;
      loadTrainings();
    });
    $('#training-day-prev')?.addEventListener('click', () => {
      const d = new Date(trainingDate + 'T12:00:00');
      d.setDate(d.getDate() - 1);
      trainingDate = d.toISOString().slice(0, 10);
      if (td) td.value = trainingDate;
      loadTrainings();
    });
    $('#training-day-next')?.addEventListener('click', () => {
      const d = new Date(trainingDate + 'T12:00:00');
      d.setDate(d.getDate() + 1);
      trainingDate = d.toISOString().slice(0, 10);
      if (td) td.value = trainingDate;
      loadTrainings();
    });
    $('#training-day-today')?.addEventListener('click', () => {
      trainingDate = new Date().toISOString().slice(0, 10);
      if (td) td.value = trainingDate;
      loadTrainings();
    });
    $('#training-day-yesterday')?.addEventListener('click', () => {
      const d = new Date();
      d.setDate(d.getDate() - 1);
      trainingDate = d.toISOString().slice(0, 10);
      if (td) td.value = trainingDate;
      loadTrainings();
    });
    $('#btn-refresh-trainings')?.addEventListener('click', loadTrainings);
    $('#btn-add-training')?.addEventListener('click', () => {
      if (!members.length) loadMembers().then(openTrainingModal);
      else openTrainingModal();
    });
    $('#btn-close-training')?.addEventListener('click', closeTrainingModal);
    $('#btn-close-training-2')?.addEventListener('click', closeTrainingModal);
    $('#btn-save-training')?.addEventListener('click', saveTrainingFromForm);
    $('#training-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'training-modal') closeTrainingModal();
    });
    $('#t-client-search')?.addEventListener('input', (e) => renderTrainingClientPicker(e.target.value));
    $('#training-client-search')?.addEventListener('input', (e) => {
      trainingSearch = e.target.value || '';
      renderTrainings();
    });
    $('#btn-close-sheet')?.addEventListener('click', closeSheetModal);
    $('#btn-close-sheet-2')?.addEventListener('click', closeSheetModal);
    $('#btn-save-sheet')?.addEventListener('click', saveSheetFromForm);
    $('#sheet-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'sheet-modal') closeSheetModal();
    });

    // Academy Online videos
    $('#btn-academy-refresh')?.addEventListener('click', loadAcademyVideos);
    $('#btn-academy-new')?.addEventListener('click', () => openAcademyForm(null));
    $('#btn-academy-cancel')?.addEventListener('click', () => {
      const f = $('#academy-form');
      if (f) f.style.display = 'none';
    });
    $('#btn-academy-save')?.addEventListener('click', saveAcademyVideo);
    $('#btn-academy-upload')?.addEventListener('click', () => $('#academy-video-file')?.click());
    $('#academy-video-file')?.addEventListener('change', onAcademyVideoFile);
    $('#btn-academy-thumb')?.addEventListener('click', () => $('#academy-thumb-file')?.click());
    $('#academy-thumb-file')?.addEventListener('change', onAcademyThumbFile);
    $('#academy-thumb-url')?.addEventListener('input', () => {
      setAcademyThumbPreview(($('#academy-thumb-url')?.value || '').trim());
    });
    $$('.admin-nav-item[data-panel="academy"]').forEach((tab) => {
      tab.addEventListener('click', () => setTimeout(loadAcademyVideos, 40));
    });

    $('#btn-logout-side')?.addEventListener('click', logout);
  }

  function academyEscape(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function setAcademyThumbPreview(url) {
    const wrap = $('#academy-thumb-preview');
    const img = wrap && wrap.querySelector('img');
    if (!wrap || !img) return;
    if (url) {
      img.src = url;
      wrap.style.display = 'block';
    } else {
      img.removeAttribute('src');
      wrap.style.display = 'none';
    }
  }

  async function onAcademyVideoFile(ev) {
    const file = ev.target && ev.target.files && ev.target.files[0];
    ev.target.value = '';
    if (!file) return;
    const status = $('#academy-upload-status');
    if (status) status.textContent = 'A carregar…';
    const result = await uploadVideoToCloudinary(file);
    if (!result) {
      if (status) status.textContent = '';
      return;
    }
    if ($('#academy-url')) $('#academy-url').value = result.url;
    if ($('#academy-public-id')) $('#academy-public-id').value = result.publicId || '';
    if (status) status.textContent = 'Vídeo carregado';
    toast('Vídeo carregado');
  }

  async function onAcademyThumbFile(ev) {
    const file = ev.target && ev.target.files && ev.target.files[0];
    ev.target.value = '';
    if (!file) return;
    const result = await uploadToCloudinary(file);
    if (!result) return;
    if ($('#academy-thumb-url')) $('#academy-thumb-url').value = result.url;
    setAcademyThumbPreview(result.url);
    toast('Thumbnail carregada');
  }

  async function loadAcademyVideos() {
    const list = $('#academy-list');
    if (!list) return;
    list.innerHTML = '<p class="text-muted">A carregar…</p>';
    try {
      const res = await adminData('list_academy_videos', {});
      const videos = res.videos || [];
      if (!videos.length) {
        list.innerHTML = '<p class="text-muted">Nenhum vídeo. Usa + Vídeo para carregar e publicar.</p>';
        return;
      }
      list.innerHTML = videos
        .map((v) => {
          const date = (v.publishedAt || '').slice(0, 10);
          const desc = (v.description || '').trim();
          const descShort =
            desc.length > 80 ? academyEscape(desc.slice(0, 80)) + '…' : academyEscape(desc);
          return (
            '<div class="client-card" style="display:flex;justify-content:space-between;gap:1rem;align-items:flex-start;">' +
            '<div><strong>' +
            academyEscape(v.title || '') +
            '</strong>' +
            (v.titleEn ? ' <span class="text-muted">/ ' + academyEscape(v.titleEn) + '</span>' : '') +
            (descShort
              ? '<div class="text-muted" style="font-size:0.8rem;margin-top:0.2rem;">' + descShort + '</div>'
              : '') +
            '<div class="text-muted" style="font-size:0.8rem;margin-top:0.25rem;">ordem ' +
            (v.sortOrder ?? 0) +
            (date ? ' · ' + date : '') +
            '</div>' +
            '<div class="text-muted" style="font-size:0.75rem;word-break:break-all;">' +
            academyEscape(v.cloudinaryUrl || '') +
            '</div></div>' +
            '<div style="display:flex;gap:0.35rem;flex-shrink:0;">' +
            '<button type="button" class="btn btn-sm btn-ghost" data-academy-edit="' +
            academyEscape(v.id) +
            '">Editar</button>' +
            '<button type="button" class="btn btn-sm btn-ghost" data-academy-del="' +
            academyEscape(v.id) +
            '">Apagar</button>' +
            '</div></div>'
          );
        })
        .join('');
      list.querySelectorAll('[data-academy-edit]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-academy-edit');
          const v = videos.find((x) => x.id === id);
          if (v) openAcademyForm(v);
        });
      });
      list.querySelectorAll('[data-academy-del]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          if (!confirm('Apagar este vídeo da lista?')) return;
          try {
            await adminData('delete_academy_video', { id: btn.getAttribute('data-academy-del') });
            toast('Vídeo removido');
            loadAcademyVideos();
          } catch (e) {
            toast(e.message || 'Erro', 'error');
          }
        });
      });
    } catch (e) {
      list.innerHTML = '<p class="text-muted">' + academyEscape(e.message || 'Erro ao carregar') + '</p>';
    }
  }

  function openAcademyForm(v) {
    const form = $('#academy-form');
    if (!form) return;
    form.style.display = 'block';
    $('#academy-id').value = v ? v.id : '';
    $('#academy-title').value = v ? v.title || '' : '';
    $('#academy-title-en').value = v ? v.titleEn || '' : '';
    if ($('#academy-desc')) $('#academy-desc').value = v ? v.description || '' : '';
    if ($('#academy-desc-en')) $('#academy-desc-en').value = v ? v.descriptionEn || '' : '';
    $('#academy-url').value = v ? v.cloudinaryUrl || '' : '';
    $('#academy-public-id').value = v ? v.cloudinaryPublicId || '' : '';
    if ($('#academy-thumb-url')) $('#academy-thumb-url').value = v ? v.thumbnailUrl || '' : '';
    setAcademyThumbPreview(v && v.thumbnailUrl ? v.thumbnailUrl : '');
    const status = $('#academy-upload-status');
    if (status) status.textContent = '';
    $('#academy-sort').value = v && v.sortOrder != null ? v.sortOrder : 0;
    $('#academy-published').value =
      v && v.publishedAt ? String(v.publishedAt).slice(0, 10) : new Date().toISOString().slice(0, 10);
    $('#academy-title').focus();
  }

  async function saveAcademyVideo() {
    const title = ($('#academy-title')?.value || '').trim();
    const url = ($('#academy-url')?.value || '').trim();
    if (!title || !url) {
      toast('Título e URL (ou upload) são obrigatórios', 'error');
      return;
    }
    const payload = {
      id: $('#academy-id').value || undefined,
      title,
      titleEn: ($('#academy-title-en')?.value || '').trim() || null,
      description: ($('#academy-desc')?.value || '').trim() || null,
      descriptionEn: ($('#academy-desc-en')?.value || '').trim() || null,
      cloudinaryUrl: url,
      cloudinaryPublicId: ($('#academy-public-id')?.value || '').trim() || null,
      thumbnailUrl: ($('#academy-thumb-url')?.value || '').trim() || null,
      sortOrder: Number($('#academy-sort')?.value || 0),
      publishedAt: $('#academy-published')?.value || null
    };
    try {
      await adminData('save_academy_video', payload);
      toast('Vídeo guardado');
      const f = $('#academy-form');
      if (f) f.style.display = 'none';
      loadAcademyVideos();
    } catch (e) {
      toast(e.message || 'Erro ao guardar', 'error');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
