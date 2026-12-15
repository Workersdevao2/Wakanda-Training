/**
 * /conta — login + create account for member portal
 */
(function () {
  const API_BASE = 'https://wakanda-publish.workersdevao.workers.dev';
  const TOKEN_KEY = 'wt_member_token';
  const MEMBER_KEY = 'wt_member_profile';

  const $ = (sel) => document.querySelector(sel);

  function saveSession(token, member, remember) {
    const store = remember ? localStorage : sessionStorage;
    const other = remember ? sessionStorage : localStorage;
    other.removeItem(TOKEN_KEY);
    other.removeItem(MEMBER_KEY);
    store.setItem(TOKEN_KEY, token);
    if (member) store.setItem(MEMBER_KEY, JSON.stringify(member));
  }

  function getToken() {
    return sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY) || '';
  }

  // Already logged in → panel
  if (getToken()) {
    window.location.replace('/membro');
    return;
  }

  const tabLogin = $('#tab-login');
  const tabRegister = $('#tab-register');
  const formLogin = $('#form-login');
  const formRegister = $('#form-register');
  const titleEl = $('#conta-title');
  const leadEl = $('#conta-lead');

  function setTab(mode) {
    const isLogin = mode === 'login';
    tabLogin.classList.toggle('active', isLogin);
    tabRegister.classList.toggle('active', !isLogin);
    formLogin.hidden = !isLogin;
    formRegister.hidden = isLogin;
    if (titleEl) {
      titleEl.textContent = isLogin ? 'Área do membro' : 'Criar conta';
      titleEl.setAttribute('data-i18n', isLogin ? 'conta.login.title' : 'conta.register.title');
    }
    if (leadEl) {
      leadEl.textContent = isLogin
        ? 'Entre com o email registado no clube.'
        : 'Use o mesmo email que está no seu registo de sócio.';
      leadEl.setAttribute('data-i18n', isLogin ? 'conta.login.lead' : 'conta.register.lead');
    }
    if (window.WakandaI18n && typeof window.WakandaI18n.apply === 'function') {
      window.WakandaI18n.apply();
    }
  }

  tabLogin.addEventListener('click', () => setTab('login'));
  tabRegister.addEventListener('click', () => setTab('register'));

  document.querySelectorAll('.pw-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-target');
      const input = document.getElementById(id);
      if (!input) return;
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.textContent = show ? 'Ocultar' : 'Mostrar';
    });
  });

  async function postJson(path, body) {
    const res = await fetch(API_BASE + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || 'Erro de rede');
      err.status = res.status;
      throw err;
    }
    return data;
  }

  formLogin.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = $('#login-error');
    errEl.classList.remove('show');
    errEl.textContent = '';
    const btn = formLogin.querySelector('button[type="submit"]');
    btn.disabled = true;
    try {
      const email = $('#login-email').value.trim();
      const password = $('#login-password').value;
      const data = await postJson('/member/login', { email, password });
      const remember = $('#login-remember').checked;
      saveSession(data.token, data.member, remember);
      window.location.href = '/membro';
    } catch (err) {
      errEl.textContent = err.message || 'Não foi possível entrar.';
      errEl.classList.add('show');
    } finally {
      btn.disabled = false;
    }
  });

  formRegister.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = $('#register-error');
    errEl.classList.remove('show');
    errEl.textContent = '';
    const password = $('#reg-password').value;
    const password2 = $('#reg-password2').value;
    if (password !== password2) {
      errEl.textContent = 'As palavras-passe não coincidem.';
      errEl.classList.add('show');
      return;
    }
    const btn = formRegister.querySelector('button[type="submit"]');
    btn.disabled = true;
    try {
      const email = $('#reg-email').value.trim();
      const data = await postJson('/member/register', { email, password });
      saveSession(data.token, data.member, true);
      window.location.href = '/membro';
    } catch (err) {
      errEl.textContent = err.message || 'Não foi possível criar a conta.';
      errEl.classList.add('show');
    } finally {
      btn.disabled = false;
    }
  });
})();
