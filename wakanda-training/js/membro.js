/**
 * /membro — protected member panel
 */
(function () {
  const API_BASE = 'https://wakanda-publish.workersdevao.workers.dev';
  const TOKEN_KEY = 'wt_member_token';
  const MEMBER_KEY = 'wt_member_profile';

  const $ = (sel) => document.querySelector(sel);

  function getToken() {
    return sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY) || '';
  }

  function clearSession() {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(MEMBER_KEY);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(MEMBER_KEY);
  }

  function getCachedMember() {
    try {
      const raw = sessionStorage.getItem(MEMBER_KEY) || localStorage.getItem(MEMBER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function setCachedMember(member) {
    const store = localStorage.getItem(TOKEN_KEY) ? localStorage : sessionStorage;
    store.setItem(MEMBER_KEY, JSON.stringify(member));
  }

  async function apiGet(path) {
    const token = getToken();
    const res = await fetch(API_BASE + path, {
      headers: { Authorization: 'Bearer ' + token }
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) {
      clearSession();
      window.location.replace('/conta');
      throw new Error('Sessão expirada');
    }
    if (!res.ok) throw new Error(data.error || 'Erro');
    return data;
  }

  async function apiPost(path, body) {
    const token = getToken();
    const res = await fetch(API_BASE + path, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {})
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) {
      clearSession();
      window.location.replace('/conta');
      throw new Error('Sessão expirada');
    }
    if (!res.ok) throw new Error(data.error || 'Erro');
    return data;
  }

  function fmtDate(iso) {
    if (!iso) return '—';
    const d = String(iso).slice(0, 10);
    const parts = d.split('-');
    if (parts.length === 3) return parts[2] + '/' + parts[1] + '/' + parts[0];
    return d;
  }

  function fillProfile(member) {
    if (!member) return;
    const name = member.name || '—';
    const email = member.email || '';
    const num = member.memberNumber != null ? 'Nº ' + member.memberNumber : '';
    $('#plano-name').textContent = name;
    $('#plano-meta').textContent = [num, email].filter(Boolean).join(' · ');
    if (member.photoUrl) $('#plano-photo').src = member.photoUrl;

    $('#plan-pack').textContent = member.planName || 'Acesso Online';
    $('#plan-name').textContent = member.planName || 'Acesso Online';
    $('#plan-start').textContent = fmtDate(member.planStart);
    $('#plan-end').textContent = fmtDate(member.planEnd);

    const status = (member.accountStatus || member.membershipStatus || 'activo').toUpperCase();
    $('#plan-badge-status').textContent = status;

    $('#acct-name').textContent = name;
    $('#acct-email').textContent = email || '—';
    $('#acct-number').textContent = member.memberNumber != null ? String(member.memberNumber) : '—';
    $('#acct-last').textContent = member.lastLoginAt ? fmtDate(member.lastLoginAt) : '—';
  }

  function isCloudinaryVideo(url) {
    return /res\.cloudinary\.com\/.+\/video\//.test(url) || /\.(mp4|webm|mov)(\?|$)/i.test(url);
  }

  function memberLang() {
    try {
      if (window.WakandaI18n && typeof window.WakandaI18n.getLang === 'function') {
        return window.WakandaI18n.getLang() === 'en' ? 'en' : 'pt';
      }
    } catch (_) {}
    return document.documentElement.lang === 'en' ? 'en' : 'pt';
  }

  function renderVideos(videos) {
    const root = $('#video-list');
    root.innerHTML = '';
    if (!videos || !videos.length) {
      root.innerHTML =
        '<div class="video-empty" data-i18n="membro.treino.empty">' +
        'Ainda não há treinos publicados. Volta em breve — a equipa está a carregar o programa diário.' +
        '</div>';
      return;
    }
    const lang = memberLang();
    videos.forEach((v) => {
      const item = document.createElement('article');
      item.className = 'video-item';
      const title =
        lang === 'en' && v.titleEn ? v.titleEn : v.title || v.titleEn || 'Treino';
      const desc =
        lang === 'en' && v.descriptionEn
          ? v.descriptionEn
          : v.description || v.descriptionEn || '';
      const date = v.publishedAt ? fmtDate(v.publishedAt) : '';
      // playUrl is Worker-signed (expiring); cloudinaryUrl only as legacy fallback during deploy
      const url = v.playUrl || v.cloudinaryUrl || '';
      const poster = (v.thumbnailUrl || '').replace(/"/g, '');
      const vidId = (v.id || '').replace(/"/g, '');
      let body = '';
      if (url && (isCloudinaryVideo(url) || /\.mp4|\.webm|\/video\//i.test(url))) {
        body =
          '<video controls controlsList="nodownload noplaybackrate" disablePictureInPicture playsinline preload="metadata"' +
          (vidId ? ' data-video-id="' + vidId + '"' : '') +
          (poster ? ' poster="' + poster + '"' : '') +
          ' src="' +
          url.replace(/"/g, '') +
          '"></video>';
      } else if (url) {
        body =
          '<div style="padding:1rem;"><a href="' +
          url.replace(/"/g, '') +
          '" target="_blank" rel="noopener" style="color:var(--gold);">Abrir vídeo</a></div>';
      }
      item.innerHTML =
        '<div class="video-head"><h3></h3><time></time></div>' +
        (desc ? '<p class="video-desc"></p>' : '') +
        '<div class="video-body"></div>';
      item.querySelector('h3').textContent = title;
      item.querySelector('time').textContent = date;
      const descEl = item.querySelector('.video-desc');
      if (descEl) descEl.textContent = desc;
      item.querySelector('.video-body').innerHTML = body;
      root.appendChild(item);
    });
    wireSinglePlayback(root);
  }

  /** Only one video plays at a time; discourage casual download via context menu */
  function wireSinglePlayback(root) {
    if (!root) return;
    root.querySelectorAll('video').forEach((video) => {
      video.addEventListener('play', () => {
        root.querySelectorAll('video').forEach((other) => {
          if (other !== video && !other.paused) other.pause();
        });
      });
      video.addEventListener('contextmenu', (e) => e.preventDefault());
      // If signed URL expired mid-session, try one refresh
      video.addEventListener('error', async () => {
        const id = video.getAttribute('data-video-id');
        if (!id || video.dataset.refreshTried === '1') return;
        video.dataset.refreshTried = '1';
        try {
          const data = await apiGet('/member/video-url?id=' + encodeURIComponent(id));
          const next = data.video && data.video.playUrl;
          if (next) {
            video.src = next;
            video.load();
          }
        } catch (_) {}
      });
    });
  }

  function setupNav() {
    document.querySelectorAll('.membro-nav button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const section = btn.getAttribute('data-section');
        document.querySelectorAll('.membro-nav button').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        document.querySelectorAll('.membro-panel').forEach((p) => p.classList.remove('active'));
        const panel = document.getElementById('panel-' + section);
        if (panel) panel.classList.add('active');
      });
    });
  }

  function setupPasswordForm() {
    document.querySelectorAll('#pwd-form .pw-toggle').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-target');
        const input = id ? document.getElementById(id) : null;
        if (!input) return;
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        btn.textContent = show ? 'Ocultar' : 'Mostrar';
      });
    });

    const form = $('#pwd-form');
    if (!form) return;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const msg = $('#pwd-msg');
      const current = ($('#pwd-current')?.value || '').trim();
      const next = ($('#pwd-new')?.value || '').trim();
      const next2 = ($('#pwd-new2')?.value || '').trim();
      if (msg) {
        msg.hidden = true;
        msg.classList.remove('is-error', 'is-ok');
      }
      if (!current || !next) {
        if (msg) {
          msg.textContent = 'Preenche a palavra-passe actual e a nova.';
          msg.classList.add('is-error');
          msg.hidden = false;
        }
        return;
      }
      if (next.length < 6) {
        if (msg) {
          msg.textContent = 'A nova palavra-passe deve ter pelo menos 6 caracteres.';
          msg.classList.add('is-error');
          msg.hidden = false;
        }
        return;
      }
      if (next !== next2) {
        if (msg) {
          msg.textContent = 'A confirmação não coincide com a nova palavra-passe.';
          msg.classList.add('is-error');
          msg.hidden = false;
        }
        return;
      }
      const submit = $('#pwd-submit');
      if (submit) submit.disabled = true;
      try {
        await apiPost('/member/change-password', {
          currentPassword: current,
          newPassword: next
        });
        form.reset();
        document.querySelectorAll('#pwd-form .pw-toggle').forEach((btn) => {
          btn.textContent = 'Mostrar';
        });
        if (msg) {
          msg.textContent = 'Palavra-passe actualizada.';
          msg.classList.add('is-ok');
          msg.hidden = false;
        }
      } catch (err) {
        if (msg) {
          msg.textContent = err.message || 'Não foi possível alterar a palavra-passe.';
          msg.classList.add('is-error');
          msg.hidden = false;
        }
      } finally {
        if (submit) submit.disabled = false;
      }
    });
  }

  async function init() {
    const token = getToken();
    if (!token) {
      window.location.replace('/conta');
      return;
    }

    let member = getCachedMember();
    try {
      const me = await apiGet('/member/me');
      member = me.member;
      setCachedMember(member);
    } catch (_) {
      return;
    }

    fillProfile(member);
    const loading = $('#membro-loading');
    if (loading) {
      loading.hidden = true;
      loading.style.display = 'none';
      loading.remove();
    }
    const shell = $('#membro-shell');
    if (shell) shell.hidden = false;
    document.body.classList.add('membro-open');
    setupNav();
    setupPasswordForm();

    try {
      const vid = await apiGet('/member/videos');
      renderVideos(vid.videos || []);
    } catch (_) {
      renderVideos([]);
    }

    $('#btn-logout').addEventListener('click', async () => {
      try {
        await apiPost('/member/logout');
      } catch (_) {}
      clearSession();
      window.location.href = '/conta';
    });
  }

  init();
})();
