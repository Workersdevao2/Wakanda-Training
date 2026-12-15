// Wakanda Training, Main JS + Client-side Cart

document.addEventListener('DOMContentLoaded', () => {
  // ---------- Mobile drawer (left) ----------
  const hamburger = document.querySelector('.hamburger');
  const drawer = document.querySelector('.nav-drawer');
  const overlay = document.querySelector('.nav-drawer-overlay');
  const drawerClose = document.querySelector('.nav-drawer-close');

  function openDrawer() {
    if (!drawer) return;
    drawer.classList.add('open');
    if (overlay) overlay.classList.add('open');
    if (hamburger) hamburger.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove('open');
    if (overlay) overlay.classList.remove('open');
    if (hamburger) hamburger.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (hamburger) {
    hamburger.addEventListener('click', () => {
      if (drawer && drawer.classList.contains('open')) closeDrawer();
      else openDrawer();
    });
  }
  if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
  if (overlay) overlay.addEventListener('click', closeDrawer);

  if (drawer) {
    drawer.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', closeDrawer);
    });

    // Swipe left to close
    let touchStartX = 0;
    let touchStartY = 0;
    drawer.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
      touchStartY = e.changedTouches[0].screenY;
    }, { passive: true });
    drawer.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].screenX - touchStartX;
      const dy = Math.abs(e.changedTouches[0].screenY - touchStartY);
      if (dx < -60 && dy < 80) closeDrawer();
    }, { passive: true });
  }

  // ---------- Announce bar + header solid on scroll ----------
  const header = document.querySelector('.header');
  const announce = document.querySelector('.announce-bar');
  let lastScrollY = window.scrollY;
  let ticking = false;

  function updateHeaderOnScroll() {
    const y = window.scrollY;
    const goingDown = y > lastScrollY;

    if (header) {
      if (y > 24) header.classList.add('is-solid');
      else header.classList.remove('is-solid');
    }

    if (announce) {
      if (y > 80 && goingDown) {
        announce.classList.add('is-hidden');
        document.body.classList.add('announce-hidden');
      } else if (y < 40) {
        announce.classList.remove('is-hidden');
        document.body.classList.remove('announce-hidden');
      }
    }

    lastScrollY = y;
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(updateHeaderOnScroll);
      ticking = true;
    }
  }, { passive: true });
  updateHeaderOnScroll();

  // Active nav link (works with or without .html, and with ../)
  const rawPath = window.location.pathname.split('/').pop() || 'index.html';
  const currentPage = rawPath.replace(/\.html$/, '') || 'index';
  document.querySelectorAll('.nav-desktop a, .nav-drawer-links a').forEach(link => {
    const href = (link.getAttribute('href') || '').split('/').pop().replace(/\.html$/, '') || 'index';
    if (href === currentPage) {
      link.classList.add('active');
    }
  });

  // ---------- Preçário sticky jump: active section on scroll ----------
  initPriceJumpNav();

  // ---------- Cart ----------
  initCart();

  // ---------- Hero slider (fallback first; catalog may rebuild) ----------
  initHeroSlider();

  // ---------- WhatsApp forms ----------
  initWaForms();

  // ---------- Live catalog + dynamic shop (may rebuild hero) ----------
  initCatalogAndShop();
});

// WhatsApp helper — opens chat with the gym number (forms, CTAs to staff)
function openWhatsApp(message = '') {
  const phone = '244940668530';
  const text = encodeURIComponent(normalizeWaMessage(message));
  window.open(`https://wa.me/${phone}?text=${text}`, '_blank');
}

function openWhatsAppI18n(el) {
  const lang = (window.WakandaI18n && window.WakandaI18n.getLang()) || 'pt';
  const msg = (lang === 'en' ? el.getAttribute('data-wa-en') : el.getAttribute('data-wa-pt')) || '';
  openWhatsApp(msg);
}

// Share helper — no phone number → user picks who to send to
function openWhatsAppShare(message = '') {
  const text = encodeURIComponent(normalizeWaMessage(message));
  window.open(`https://wa.me/?text=${text}`, '_blank');
}

function openWhatsAppShareI18n(el) {
  const lang = (window.WakandaI18n && window.WakandaI18n.getLang()) || 'pt';
  const msg = (lang === 'en' ? el.getAttribute('data-wa-en') : el.getAttribute('data-wa-pt')) || '';
  openWhatsAppShare(msg);
}

/** Turn attribute-encoded %0A into real newlines before encodeURIComponent */
function normalizeWaMessage(message) {
  return String(message || '')
    .replace(/%0D%0A/gi, '\n')
    .replace(/%0A/gi, '\n')
    .replace(/%0D/gi, '\n');
}

/* =====================================================
   CLIENT-SIDE CART (localStorage)
   ===================================================== */

const CART_KEY = 'wakanda_cart';

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
  renderCart();
  renderCheckoutPage();
}

function addToCart(id, name, price, image = '') {
  const cart = getCart();
  const existing = cart.find(item => item.id === id);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id, name, price, image, qty: 1 });
  }

  saveCart(cart);
  openCart();
}

function updateQty(id, delta) {
  const cart = getCart();
  const item = cart.find(i => i.id === id);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    const idx = cart.findIndex(i => i.id === id);
    cart.splice(idx, 1);
  }

  saveCart(cart);
}

function removeFromCart(id) {
  const cart = getCart().filter(i => i.id !== id);
  saveCart(cart);
}

function clearCart() {
  localStorage.removeItem(CART_KEY);
  updateCartBadge();
  renderCart();
}

function getCartTotal() {
  return getCart().reduce((sum, item) => sum + item.price * item.qty, 0);
}

function getCartCount() {
  return getCart().reduce((sum, item) => sum + item.qty, 0);
}

function formatPrice(n) {
  return n.toLocaleString('pt-AO') + ' KZ';
}

function updateCartBadge() {
  const count = getCartCount();
  document.querySelectorAll('.cart-badge').forEach(badge => {
    badge.textContent = count;
    badge.style.display = count > 0 ? 'flex' : 'none';
  });
  updateStickyCartBar();
}

function updateStickyCartBar() {
  const bar = document.getElementById('sticky-cart-bar');
  if (!bar) return;
  const count = getCartCount();
  const countEl = document.getElementById('sticky-cart-count');
  const totalEl = document.getElementById('sticky-cart-total');
  if (countEl) countEl.textContent = String(count);
  if (totalEl) totalEl.textContent = formatPrice(getCartTotal());
  if (count > 0) {
    bar.hidden = false;
    document.body.classList.add('has-sticky-cart');
  } else {
    bar.hidden = true;
    document.body.classList.remove('has-sticky-cart');
  }
}

function renderCart() {
  const container = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total');
  const emptyEl = document.getElementById('cart-empty');
  const footerEl = document.getElementById('cart-footer');

  if (!container) return;

  const cart = getCart();

  if (cart.length === 0) {
    container.innerHTML = '';
    if (emptyEl) emptyEl.style.display = 'block';
    if (footerEl) footerEl.style.display = 'none';
    updateStickyCartBar();
    return;
  }

  if (emptyEl) emptyEl.style.display = 'none';
  if (footerEl) footerEl.style.display = 'block';

  container.innerHTML = cart.map(item => `
    <div class="cart-item" data-id="${item.id}">
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">${formatPrice(item.price)} × ${item.qty}</div>
      </div>
      <div class="cart-item-actions">
        <button class="qty-btn" onclick="updateQty('${item.id}', -1)" aria-label="Diminuir">−</button>
        <span class="qty-value">${item.qty}</span>
        <button class="qty-btn" onclick="updateQty('${item.id}', 1)" aria-label="Aumentar">+</button>
        <button class="remove-btn" onclick="removeFromCart('${item.id}')" aria-label="Remover">×</button>
      </div>
    </div>
  `).join('');

  if (totalEl) {
    totalEl.textContent = formatPrice(getCartTotal());
  }
  updateStickyCartBar();
}

function openCart() {
  const drawer = document.getElementById('cart-drawer');
  const overlay = document.getElementById('cart-overlay');
  if (drawer) drawer.classList.add('open');
  if (overlay) overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
  renderCart();
}

function closeCart() {
  const drawer = document.getElementById('cart-drawer');
  const overlay = document.getElementById('cart-overlay');
  if (drawer) drawer.classList.remove('open');
  if (overlay) overlay.classList.remove('open');
  document.body.style.overflow = '';
}

function buildOrderMessage(name, phone, note) {
  const cart = getCart();
  const lang = (window.WakandaI18n && window.WakandaI18n.getLang()) || 'pt';
  let message = lang === 'en'
    ? 'Hi! I want to order:\n\n'
    : 'Olá! Quero encomendar:\n\n';

  cart.forEach(item => {
    message += `• ${item.name} × ${item.qty}, ${formatPrice(item.price * item.qty)}\n`;
  });

  message += `\n*Total: ${formatPrice(getCartTotal())}*`;
  if (name) message += (lang === 'en' ? `\n\nName: ${name}` : `\n\nNome: ${name}`);
  if (phone) message += (lang === 'en' ? `\nPhone: ${phone}` : `\nTelefone: ${phone}`);
  if (note) message += (lang === 'en' ? `\nNote: ${note}` : `\nNota: ${note}`);
  return message;
}

function checkoutWhatsApp() {
  const cart = getCart();
  if (cart.length === 0) return;
  const name = document.getElementById('checkout-name')?.value.trim() || '';
  const phone = document.getElementById('checkout-phone')?.value.trim() || '';
  const note = document.getElementById('checkout-note')?.value.trim() || '';
  openWhatsApp(buildOrderMessage(name, phone, note));
}

function renderCheckoutPage() {
  const emptyEl = document.getElementById('checkout-empty');
  const mainEl = document.getElementById('checkout-main');
  const itemsEl = document.getElementById('checkout-items');
  const totalEl = document.getElementById('checkout-total');
  if (!emptyEl || !mainEl || !itemsEl) return;

  const cart = getCart();
  if (cart.length === 0) {
    emptyEl.hidden = false;
    mainEl.hidden = true;
    return;
  }

  emptyEl.hidden = true;
  mainEl.hidden = false;
  itemsEl.innerHTML = cart.map(item => `
    <div class="checkout-item" data-id="${item.id}">
      <div class="checkout-item-info">
        <div class="checkout-item-name">${item.name}</div>
        <div class="checkout-item-meta">${formatPrice(item.price)} × ${item.qty}</div>
      </div>
      <div class="checkout-item-actions">
        <button type="button" class="qty-btn" onclick="updateQty('${item.id}', -1)" aria-label="-">−</button>
        <span class="qty-val">${item.qty}</span>
        <button type="button" class="qty-btn" onclick="updateQty('${item.id}', 1)" aria-label="+">+</button>
        <button type="button" class="remove-btn" onclick="removeFromCart('${item.id}')" aria-label="Remove">×</button>
      </div>
      <div class="checkout-item-line">${formatPrice(item.price * item.qty)}</div>
    </div>
  `).join('');

  if (totalEl) totalEl.textContent = formatPrice(getCartTotal());
}

function submitCheckout(e) {
  if (e) e.preventDefault();
  const cart = getCart();
  if (cart.length === 0) return;
  const name = document.getElementById('co-name')?.value.trim() || '';
  const phone = document.getElementById('co-phone')?.value.trim() || '';
  const note = document.getElementById('co-note')?.value.trim() || '';
  if (!name || !phone) return;
  openWhatsApp(buildOrderMessage(name, phone, note));
}

function initPriceJumpNav() {
  const nav = document.querySelector('.price-jump');
  if (!nav) return;
  const links = [...nav.querySelectorAll('.price-jump-link[href^="#"]')];
  if (!links.length) return;

  const sections = links
    .map((a) => {
      const id = (a.getAttribute('href') || '').slice(1);
      const el = id ? document.getElementById(id) : null;
      return el ? { link: a, el } : null;
    })
    .filter(Boolean);

  function setActive(activeLink) {
    links.forEach((a) => a.classList.toggle('is-active', a === activeLink));
    // Keep active pill visible in horizontal scroll on mobile
    if (activeLink && activeLink.scrollIntoView) {
      try {
        activeLink.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
      } catch (_) {}
    }
  }

  function onScroll() {
    const offset = 120; // header + sticky jump
    let current = sections[0];
    for (const s of sections) {
      const top = s.el.getBoundingClientRect().top;
      if (top - offset <= 0) current = s;
    }
    if (current) setActive(current.link);
  }

  links.forEach((a) => {
    a.addEventListener('click', () => {
      // Mark immediately for feedback; scroll handler refines
      setActive(a);
    });
  });

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

function initCart() {
  updateCartBadge();
  renderCart();
  renderCheckoutPage();

  // Close on overlay click
  const overlay = document.getElementById('cart-overlay');
  if (overlay) {
    overlay.addEventListener('click', closeCart);
  }
}

function addTshirt(colorKey, baseName, price) {
  const select = document.getElementById('size-' + colorKey);
  const size = select ? select.value : 'M';
  const id = 'tshirt-' + colorKey + '-' + size;
  const name = baseName + ', Tamanho ' + size;
  addToCart(id, name, price);
}

/* =====================================================
   HERO MEDIA SLIDER (photos + videos alternating, or catalog photos)
   ===================================================== */

/** Replace hero slides from catalog.hero (photos only). Re-inits slider. */
function applyCatalogHero(heroItems) {
  const mediaRoot = document.getElementById('hero-media');
  if (!mediaRoot || !Array.isArray(heroItems) || !heroItems.length) return;

  const overlay = mediaRoot.querySelector('.hero-overlay');
  // Remove existing slides
  Array.from(mediaRoot.querySelectorAll('.hero-slide')).forEach((el) => el.remove());

  heroItems.forEach((item, idx) => {
    if (!item || !item.url) return;
    const slide = document.createElement('div');
    slide.className = 'hero-slide' + (idx === 0 ? ' active' : '');
    slide.setAttribute('data-type', 'photo');
    slide.setAttribute('data-from-catalog', '1');
    const img = document.createElement('img');
    img.src = item.url;
    img.alt = item.alt || 'Wakanda Training';
    img.loading = idx === 0 ? 'eager' : 'lazy';
    img.decoding = 'async';
    slide.appendChild(img);
    mediaRoot.insertBefore(slide, overlay || null);
  });

  // Re-run slider in photo-only mode
  initHeroSlider();
}

function initHeroSlider() {
  const mediaRoot = document.getElementById('hero-media');
  const allSlides = Array.from(document.querySelectorAll('.hero-slide'));
  const dotsContainer = document.getElementById('hero-dots');
  if (!allSlides.length || !mediaRoot) return;

  // Cleanup previous instance (catalog rebuild)
  if (mediaRoot._heroCleanup) {
    try { mediaRoot._heroCleanup(); } catch (_) {}
    mediaRoot._heroCleanup = null;
  }

  const fromCatalog = allSlides.some(s => s.getAttribute('data-from-catalog') === '1');
  const photoPool = allSlides.filter(s => s.getAttribute('data-type') === 'photo');
  const videoPool = allSlides.filter(s => s.getAttribute('data-type') === 'video');

  let ordered;

  if (fromCatalog || (photoPool.length && !videoPool.length)) {
    // Catalog-driven or photo-only: use DOM order as-is
    ordered = allSlides.filter(s => s.style.display !== 'none');
    allSlides.forEach(s => {
      s.style.display = '';
      s.removeAttribute('aria-hidden');
    });
  } else {
    // Legacy: random strict V-I-V-I sequence
    function shuffle(arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const t = a[i]; a[i] = a[j]; a[j] = t;
      }
      return a;
    }

    const pairCount = Math.min(videoPool.length, photoPool.length);
    const videos = shuffle(videoPool).slice(0, pairCount);
    const photos = shuffle(photoPool).slice(0, pairCount);

    ordered = [];
    for (let i = 0; i < pairCount; i++) {
      ordered.push(videos[i], photos[i]);
    }

    // Hide unused slides
    allSlides.forEach(s => {
      if (!ordered.includes(s)) {
        s.classList.remove('active');
        s.style.display = 'none';
        s.setAttribute('aria-hidden', 'true');
      } else {
        s.style.display = '';
        s.removeAttribute('aria-hidden');
      }
    });
  }

  // Re-append in order
  const overlay = mediaRoot.querySelector('.hero-overlay');
  ordered.forEach(s => mediaRoot.appendChild(s));
  if (overlay) mediaRoot.appendChild(overlay);

  // Blurred cover fill behind photo slides (no crop on the main image)
  ordered.forEach(slide => {
    if (slide.getAttribute('data-type') !== 'photo') return;
    if (slide.querySelector('.hero-slide-blur')) return;
    const main = slide.querySelector('img');
    if (!main || !main.src) return;
    const blur = main.cloneNode(false);
    blur.className = 'hero-slide-blur';
    blur.removeAttribute('loading');
    blur.removeAttribute('decoding');
    blur.setAttribute('aria-hidden', 'true');
    blur.alt = '';
    slide.insertBefore(blur, main);
  });

  const slides = ordered;
  let current = 0;
  let timer = null;
  let onEndedHandler = null;
  const PHOTO_MS = 5000;

  slides.forEach((s, i) => s.classList.toggle('active', i === 0));

  if (dotsContainer) {
    dotsContainer.innerHTML = '';
    slides.forEach((_, i) => {
      const btn = document.createElement('button');
      btn.className = 'hero-dot' + (i === 0 ? ' active' : '');
      btn.setAttribute('aria-label', 'Slide ' + (i + 1));
      btn.addEventListener('click', () => goTo(i));
      dotsContainer.appendChild(btn);
    });
  }

  function clearSchedule() {
    clearTimeout(timer);
    timer = null;
    if (onEndedHandler) {
      slides.forEach(s => {
        const v = s.querySelector('video');
        if (v) v.removeEventListener('ended', onEndedHandler);
      });
      onEndedHandler = null;
    }
  }

  function pauseAllVideos() {
    slides.forEach(s => {
      const v = s.querySelector('video');
      if (v) {
        v.pause();
        try { v.currentTime = 0; } catch (e) {}
      }
    });
  }

  function forceMuteInline(v) {
    // Safari requires muted + playsinline (attribute + property) before play()
    v.muted = true;
    v.defaultMuted = true;
    v.volume = 0;
    v.playsInline = true;
    v.setAttribute('muted', '');
    v.setAttribute('playsinline', '');
    v.setAttribute('webkit-playsinline', '');
    v.setAttribute('autoplay', '');
  }

  function playActiveVideo(slide) {
    const v = slide.querySelector('video');
    if (!v) return;
    forceMuteInline(v);
    v.loop = false;
    if (v.getAttribute('preload') !== 'auto') {
      v.setAttribute('preload', 'auto');
    }
    try { v.load(); } catch (e) {}
    const tryPlay = () => {
      const p = v.play();
      if (p && typeof p.then === 'function') {
        p.catch(() => {
          const resume = () => {
            forceMuteInline(v);
            v.play().catch(() => {});
            document.removeEventListener('touchstart', resume);
            document.removeEventListener('click', resume);
          };
          document.addEventListener('touchstart', resume, { once: true, passive: true });
          document.addEventListener('click', resume, { once: true });
        });
      }
    };
    if (v.readyState >= 2) {
      tryPlay();
    } else {
      v.addEventListener('loadeddata', tryPlay, { once: true });
      v.load();
      tryPlay();
    }
  }

  function syncHeroMode(slide) {
    const hero = document.querySelector('.hero');
    if (!hero) return;
    const isPhoto = slide.getAttribute('data-type') === 'photo';
    hero.classList.toggle('hero--photo', isPhoto);
  }

  function goTo(index) {
    slides[current].classList.remove('active');
    const dots = dotsContainer ? dotsContainer.querySelectorAll('.hero-dot') : [];
    if (dots[current]) dots[current].classList.remove('active');

    clearSchedule();
    pauseAllVideos();
    current = ((index % slides.length) + slides.length) % slides.length;
    slides[current].classList.add('active');
    if (dots[current]) dots[current].classList.add('active');
    syncHeroMode(slides[current]);
    playActiveVideo(slides[current]);
    scheduleNext();
  }

  function next() {
    goTo(current + 1);
  }

  function scheduleNext() {
    clearSchedule();
    const slide = slides[current];
    const video = slide.querySelector('video');

    if (video) {
      onEndedHandler = () => next();
      video.addEventListener('ended', onEndedHandler);
      const fallbackMs = (video.duration && isFinite(video.duration))
        ? (video.duration * 1000) + 500
        : 20000;
      timer = setTimeout(next, fallbackMs);
    } else {
      timer = setTimeout(next, PHOTO_MS);
    }
  }

  // Start
  syncHeroMode(slides[0]);
  playActiveVideo(slides[0]);
  scheduleNext();

  function onVisibility() {
    if (document.hidden) {
      clearSchedule();
      pauseAllVideos();
    } else {
      playActiveVideo(slides[current]);
      scheduleNext();
    }
  }
  document.addEventListener('visibilitychange', onVisibility);

  mediaRoot._heroCleanup = () => {
    clearSchedule();
    pauseAllVideos();
    document.removeEventListener('visibilitychange', onVisibility);
  };
}



/* =====================================================
   Form → Admin inbox (Worker / D1) + WhatsApp
   ===================================================== */
const WT_API_BASE = 'https://wakanda-publish.workersdevao.workers.dev';

function submitFormToAdmin(payload) {
  return fetch(WT_API_BASE + '/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  }).catch(() => null);
}

/* Optional donation receipt → Cloudinary (unsigned preset, images + PDF) */
const WT_CLOUD_NAME = 'qcyzyqdm';
const WT_UPLOAD_PRESET = 'forever_unsigned';
const WT_RECEIPT_FOLDER = 'wakanda-training/comprovativos';
const WT_RECEIPT_MAX_BYTES = 8 * 1024 * 1024;

async function uploadReceiptToCloudinary(file) {
  if (!file) return null;
  const isImage =
    (file.type && file.type.startsWith('image/')) ||
    /\.(jpe?g|png|gif|webp|avif)$/i.test(file.name || '');
  const isPdf =
    file.type === 'application/pdf' || /\.pdf$/i.test(file.name || '');
  if (!isImage && !isPdf) {
    throw new Error('unsupported_type');
  }
  if (file.size > WT_RECEIPT_MAX_BYTES) {
    throw new Error('too_large');
  }
  const fd = new FormData();
  fd.append('file', file);
  fd.append('upload_preset', WT_UPLOAD_PRESET);
  fd.append('folder', WT_RECEIPT_FOLDER);
  // PDFs must be resource_type=raw (image/upload URLs return ACL deny on delivery).
  // Images use image endpoint. Do not use auto for receipts — it often classifies PDF as image.
  const resourcePath = isPdf ? 'raw' : 'image';
  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${WT_CLOUD_NAME}/${resourcePath}/upload`,
    { method: 'POST', body: fd }
  );
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = (data && data.error && data.error.message) || 'upload_failed';
    throw new Error(msg);
  }
  let url = data.secure_url || data.url;
  if (!url) throw new Error('no_url');
  // Harden: if a PDF ever comes back as image/upload, rewrite delivery path to raw.
  if (isPdf && /\/image\/upload\//.test(url)) {
    url = url.replace('/image/upload/', '/raw/upload/');
  }
  return {
    url: String(url),
    publicId: data.public_id || '',
    resourceType: data.resource_type || resourcePath
  };
}

/* =====================================================
   WhatsApp forms (perguntas + inscrição)
   ===================================================== */
function initWaForms() {
  document.querySelectorAll('form.wa-form').forEach(form => {
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      const type = form.getAttribute('data-form-type') || '';
      const data = {};
      let valid = true;

      form.querySelectorAll('input, select, textarea').forEach(el => {
        el.classList.remove('invalid');
        if (el.type === 'file') return; // handled separately (doacao receipt)
        // Checkboxes: only include value when checked; otherwise empty
        let val = '';
        if (el.type === 'checkbox') {
          val = el.checked ? (el.value || '').trim() : '';
        } else {
          val = (el.value || '').trim();
        }
        if (el.name) data[el.name] = val;
        if (el.required && !val) {
          el.classList.add('invalid');
          valid = false;
        }
      });

      // Trial class is free — never send tax or payment to admin/WhatsApp
      if (type === 'inscricao' && data.tipo === 'Aula experimental') {
        data.taxa_nova = '';
        data.pagamento = '';
      }

      if (!valid) {
        const first = form.querySelector('.invalid');
        if (first) first.focus();
        return;
      }

      // SOS donation: optional receipt upload (image or PDF) → Cloudinary URL in fields
      if (type === 'doacao' || type === 'sos') {
        const fileInput = form.querySelector('input[type="file"][name="comprovativo"]');
        const file = fileInput && fileInput.files && fileInput.files[0];
        const statusEl = form.querySelector('#sos-receipt-status');
        const submitBtn = form.querySelector('button[type="submit"]');
        const langNow = (window.WakandaI18n && window.WakandaI18n.getLang()) || 'pt';
        const t = (key, fallback) => {
          if (window.WakandaI18n && typeof window.WakandaI18n.t === 'function') {
            const v = window.WakandaI18n.t(key, langNow);
            if (v) return v;
          }
          return fallback;
        };
        if (file) {
          if (submitBtn) submitBtn.disabled = true;
          if (statusEl) {
            statusEl.style.display = 'block';
            statusEl.textContent = t('sos.form.receipt.uploading', 'A carregar comprovativo…');
          }
          try {
            const up = await uploadReceiptToCloudinary(file);
            if (up && up.url) {
              data.comprovativo_url = up.url;
              if (statusEl) statusEl.textContent = t('sos.form.receipt.ok', 'Comprovativo anexado.');
            }
          } catch (err) {
            if (statusEl) {
              statusEl.textContent = t(
                'sos.form.receipt.fail',
                'Não foi possível carregar o ficheiro. Podes enviar o comprovativo no WhatsApp.'
              );
            }
            // continue without receipt — optional field
          } finally {
            if (submitBtn) submitBtn.disabled = false;
          }
        }
      }

      let message = '';
      const lang = (window.WakandaI18n && window.WakandaI18n.getLang()) || 'pt';
      const en = lang === 'en';
      if (type === 'inscricao') {
        // Resolve detalhe from the visible branch
        const detalhe =
          data.detalhe_mod ||
          data.detalhe_trial ||
          (data.tipo === 'Gordus Project' ? 'Gordus Project 90 Plus' : '') ||
          data.detalhe ||
          '';
        if (en) {
          const isTrial = data.tipo === 'Aula experimental';
          message =
            (isTrial
              ? 'Hi! I want to book a *free trial class* at Wakanda Training.\n\n'
              : 'Hi! I want to *join* Wakanda Training.\n\n') +
            '*Name:* ' + data.nome + '\n' +
            '*Phone:* ' + data.telefone + '\n' +
            (data.email ? '*Email:* ' + data.email + '\n' : '') +
            (data.idade ? '*Age:* ' + data.idade + '\n' : '') +
            (data.altura_peso ? '*Height / weight:* ' + data.altura_peso + '\n' : '') +
            (data.morada ? '*Address / area:* ' + data.morada + '\n' : '') +
            '*Type:* ' + data.tipo + '\n' +
            (detalhe ? '*Detail:* ' + detalhe + '\n' : '') +
            (data.plano ? '*Plan:* ' + data.plano + '\n' : '') +
            (data.pack_grupo ? '*Group pack:* ' + data.pack_grupo + '\n' : '') +
            (data.pack_pt ? '*PT pack:* ' + data.pack_pt + '\n' : '') +
            (data.pack_wilson ? '*Coach Wilson pack:* ' + data.pack_wilson + '\n' : '') +
            (data.avaliacao_fisica ? '*Physical assessment:* ' + data.avaliacao_fisica + '\n' : '') +
            (data.local_wilson ? '*Session location:* ' + data.local_wilson + '\n' : '') +
            (data.pack_avulsa ? '*Drop-in:* ' + data.pack_avulsa + '\n' : '') +
            (!isTrial && data.taxa_nova ? '*Enrollment fee:* ' + data.taxa_nova + '\n' : '') +
            (!isTrial && data.pagamento ? '*Preferred payment:* ' + data.pagamento + '\n' : '') +
            (data.horario ? '*Preferred time:* ' + data.horario + '\n' : '') +
            (data.mensagem ? '*Goals / message:* ' + data.mensagem + '\n' : '') +
            (isTrial
              ? '\n_Please confirm a day and time for the trial class._'
              : data.tipo === 'Reinscrição'
              ? '\n_I want to *re-enroll* (fee 10.000 AKZ). I will send proof of payment next._'
              : data.tipo === 'Gordus Project'
              ? '\n_I will also send:_\n• ID document\n• Half-body photo (before)\n• A relative\'s contact'
              : data.plano === 'Aulas personalizadas · Coach Wilson'
              ? '\n_Coach Wilson · in-person personal training._\n_I will also send in this chat:_\n• ID document (PDF or photo)\n• Half-body photo\n• A relative\'s contact'
              : '\n_I will also send in this chat:_\n• ID document (PDF or photo)\n• Half-body photo\n• A relative\'s contact');
        } else {
          const isTrial = data.tipo === 'Aula experimental';
          message =
            (isTrial
              ? 'Olá! Quero marcar uma *aula experimental grátis* na Wakanda Training.\n\n'
              : 'Olá! Quero *inscrever-me* na Wakanda Training.\n\n') +
            '*Nome:* ' + data.nome + '\n' +
            '*Telefone:* ' + data.telefone + '\n' +
            (data.email ? '*Email:* ' + data.email + '\n' : '') +
            (data.idade ? '*Idade:* ' + data.idade + '\n' : '') +
            (data.altura_peso ? '*Altura / peso:* ' + data.altura_peso + '\n' : '') +
            (data.morada ? '*Morada / zona:* ' + data.morada + '\n' : '') +
            '*Tipo:* ' + data.tipo + '\n' +
            (detalhe ? '*Detalhe:* ' + detalhe + '\n' : '') +
            (data.plano ? '*Plano:* ' + data.plano + '\n' : '') +
            (data.pack_grupo ? '*Pack grupo:* ' + data.pack_grupo + '\n' : '') +
            (data.pack_pt ? '*Pack PT:* ' + data.pack_pt + '\n' : '') +
            (data.pack_wilson ? '*Pack Coach Wilson:* ' + data.pack_wilson + '\n' : '') +
            (data.avaliacao_fisica ? '*Avaliação física:* ' + data.avaliacao_fisica + '\n' : '') +
            (data.local_wilson ? '*Local das sessões:* ' + data.local_wilson + '\n' : '') +
            (data.pack_avulsa ? '*Avulsa:* ' + data.pack_avulsa + '\n' : '') +
            (!isTrial && data.taxa_nova ? '*Taxa inscrição:* ' + data.taxa_nova + '\n' : '') +
            (!isTrial && data.pagamento ? '*Pagamento preferido:* ' + data.pagamento + '\n' : '') +
            (data.horario ? '*Horário preferido:* ' + data.horario + '\n' : '') +
            (data.mensagem ? '*Objectivos / mensagem:* ' + data.mensagem + '\n' : '') +
            (isTrial
              ? '\n_Por favor confirmem o dia e a hora da aula experimental._'
              : data.tipo === 'Reinscrição'
              ? '\n_Quero *reinscrever-me* (taxa 10.000 AKZ). Envio comprovativo em seguida._'
              : data.tipo === 'Gordus Project'
              ? '\n_Vou enviar em seguida:_\n• Bilhete de identidade\n• Foto meio corpo (antes)\n• Contacto de um parente'
              : data.plano === 'Aulas personalizadas · Coach Wilson'
              ? '\n_Coach Wilson · aulas personalizadas presenciais._\n_Vou enviar em seguida na conversa:_\n• Bilhete de identidade (PDF ou foto)\n• Foto meio corpo\n• Contacto de um parente'
              : '\n_Vou enviar em seguida na conversa:_\n• Bilhete de identidade (PDF ou foto)\n• Foto meio corpo\n• Contacto de um parente');
        }
      } else if (type === 'pergunta-modalidade') {
        message =
          'Olá! Tenho uma *pergunta sobre modalidade*.\n\n' +
          '*Nome:* ' + data.nome + '\n' +
          '*Telefone:* ' + data.telefone + '\n' +
          '*Modalidade:* ' + data.modalidade + '\n' +
          '*Assunto:* ' + data.assunto + '\n' +
          (data.mensagem ? '*Mensagem:* ' + data.mensagem + '\n' : '');
      } else if (type === 'pergunta-evento') {
        message =
          'Olá! Tenho uma *pergunta sobre evento*.\n\n' +
          '*Nome:* ' + (data.nome || '') + '\n' +
          '*Telefone:* ' + (data.telefone || '') + '\n' +
          (data.evento ? '*Evento:* ' + data.evento + '\n' : '') +
          (data.mensagem ? '*Mensagem:* ' + data.mensagem + '\n' : '');
      } else if (type === 'contacto' || type === 'contact') {
        message =
          'Olá! *Contacto* via site.\n\n' +
          '*Nome:* ' + (data.nome || '') + '\n' +
          '*Telefone:* ' + (data.telefone || '') + '\n' +
          (data.email ? '*Email:* ' + data.email + '\n' : '') +
          (data.assunto ? '*Assunto:* ' + data.assunto + '\n' : '') +
          (data.mensagem ? '*Mensagem:* ' + data.mensagem + '\n' : '');
      } else if (type === 'doacao' || type === 'sos') {
        if (en) {
          message =
            'SOS Wakanda Training — *contribution confirmation*\n\n' +
            '*Name:* ' + (data.nome || '') + '\n' +
            '*Phone:* ' + (data.telefone || '') + '\n' +
            (data.valor ? '*Amount:* ' + data.valor + '\n' : '') +
            (data.metodo ? '*Method:* ' + data.metodo + '\n' : '') +
            (data.mensagem ? '*Message:* ' + data.mensagem + '\n' : '') +
            (data.comprovativo_url
              ? '*Receipt:* ' + data.comprovativo_url + '\n'
              : '\n_I will send the payment receipt in this chat._');
        } else {
          message =
            'SOS Wakanda Training — *confirmação de contribuição*\n\n' +
            '*Nome:* ' + (data.nome || '') + '\n' +
            '*Telefone:* ' + (data.telefone || '') + '\n' +
            (data.valor ? '*Valor:* ' + data.valor + '\n' : '') +
            (data.metodo ? '*Método:* ' + data.metodo + '\n' : '') +
            (data.mensagem ? '*Mensagem:* ' + data.mensagem + '\n' : '') +
            (data.comprovativo_url
              ? '*Comprovativo:* ' + data.comprovativo_url + '\n'
              : '\n_Vou enviar o comprovativo de pagamento nesta conversa._');
        }
      } else {
        message =
          'Olá! Contacto via formulário do site (' + (type || 'form') + ').\n\n' +
          Object.keys(data)
            .filter((k) => data[k])
            .map((k) => '*' + k + ':* ' + data[k])
            .join('\n');
      }

      const finalMessage = message.trim();

      // Save to admin inbox (Worker / D1), then open WhatsApp
      submitFormToAdmin({
        type: type || 'form',
        fields: data,
        message: finalMessage,
        page: location.pathname + location.search
      }).finally(() => {
        openWhatsApp(finalMessage);

        // SOS donation: clear form + show confirmation
        if (type === 'doacao' || type === 'sos') {
          form.reset();
          const statusEl = form.querySelector('#sos-receipt-status');
          if (statusEl) {
            statusEl.style.display = 'none';
            statusEl.textContent = '';
          }
          const successEl = form.querySelector('#sos-form-success');
          if (successEl) {
            successEl.style.display = 'block';
            // Prefer live UI language (data-lang / toggle) over any earlier snapshot
            const langNow =
              (document.documentElement.getAttribute('data-lang') === 'en' ||
                document.documentElement.getAttribute('data-lang') === 'pt')
                ? document.documentElement.getAttribute('data-lang')
                : (window.WakandaI18n && window.WakandaI18n.getLang
                    ? window.WakandaI18n.getLang()
                    : 'pt');
            const successPt =
              'Obrigado! A tua contribuição foi registada. Abrimos o WhatsApp para confirmares com a equipa.';
            const successEn =
              'Thank you! Your contribution was registered. We opened WhatsApp so you can confirm with the team.';
            let successMsg = langNow === 'en' ? successEn : successPt;
            if (window.WakandaI18n && typeof window.WakandaI18n.t === 'function') {
              const v = window.WakandaI18n.t('sos.form.success', langNow);
              if (v) successMsg = v;
            }
            successEl.textContent = successMsg;
            successEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        }
      });
    });
  });

  // Prefill modality from URL hash on Modalidades page
  const hash = (window.location.hash || '').replace('#', '');
  const map = {
    crossfit: 'CrossFit & Hyrox',
    musculacao: 'Musculação',
    kickboxing: 'Kickboxing',
    zumba: 'Zumba',
    kids: 'Functional Kids',
    jiujitsu: 'Jiu Jitsu Brasileiro',
    judo: 'Judô'
  };
  if (map[hash]) {
    const sel = document.getElementById('mod-modalidade');
    if (sel) sel.value = map[hash];
  }

  // Inscrição: smart form — fields depend on "Quero inscrever-me em"
  (function initInscricaoForm() {
    const tipo = document.getElementById('ins-tipo');
    if (!tipo) return;
    function tr(key, fallback) {
      try {
        if (window.WakandaI18n && typeof window.WakandaI18n.t === 'function') {
          const v = window.WakandaI18n.t(key);
          if (v) return v;
        }
      } catch (e) {}
      return fallback;
    }

    const rowMod = document.getElementById('row-detalhe-mod');
    const rowTrial = document.getElementById('row-detalhe-trial');
    const rowPlano = document.getElementById('row-plano');
    const rowGrupo = document.getElementById('row-pack-grupo');
    const rowPt = document.getElementById('row-pack-pt');
    const rowAv = document.getElementById('row-pack-avulsa');
    const rowWilson = document.getElementById('row-pack-wilson');
    const rowAvaliacao = document.getElementById('row-avaliacao-wilson');
    const rowLocalWilson = document.getElementById('row-local-wilson');

    const selMod = document.getElementById('ins-detalhe-mod');
    const selTrial = document.getElementById('ins-detalhe-trial');
    const selPlano = document.getElementById('ins-plano');
    const selGrupo = document.getElementById('ins-pack-grupo');
    const selPt = document.getElementById('ins-pack-pt');
    const selAv = document.getElementById('ins-pack-avulsa');
    const selWilson = document.getElementById('ins-pack-wilson');
    const selLocalWilson = document.getElementById('ins-local-wilson');
    const chkAvaliacao = document.getElementById('ins-avaliacao');

    function setReq(el, on) {
      if (!el) return;
      if (on) el.setAttribute('required', 'required');
      else {
        el.removeAttribute('required');
        el.classList.remove('invalid');
      }
    }

    function show(row, on) {
      if (!row) return;
      row.hidden = !on;
    }

    function syncPacks() {
      const plano = selPlano ? selPlano.value : '';
      const isMod = tipo.value === 'Modalidade';
      const isWilson = plano === 'Aulas personalizadas · Coach Wilson';
      show(rowGrupo, isMod && plano === 'Aulas de grupo');
      show(rowPt, isMod && plano === 'Treino personalizado');
      show(rowAv, isMod && plano === 'Aula / sessão avulsa');
      show(rowWilson, isMod && isWilson);
      show(rowAvaliacao, isMod && isWilson);
      show(rowLocalWilson, isMod && isWilson);
      setReq(selGrupo, isMod && plano === 'Aulas de grupo');
      setReq(selPt, isMod && plano === 'Treino personalizado');
      setReq(selAv, isMod && plano === 'Aula / sessão avulsa');
      setReq(selWilson, isMod && isWilson);
      setReq(selLocalWilson, isMod && isWilson);
      setReq(selMod, isMod && plano === 'Aula / sessão avulsa');
      const labelMod2 = document.getElementById('label-detalhe-mod');
      if (labelMod2) {
        labelMod2.textContent = (isMod && plano === 'Aula / sessão avulsa')
          ? tr('enroll.mod.label.req', 'Modalidade *')
          : tr('enroll.mod.label', 'Modalidade de interesse');
      }
      if (isMod && plano === 'Aulas de grupo' && selMod && !selMod.value) {
        const optAll = [...selMod.options].find(o => o.value.startsWith('Todas'));
        if (optAll) selMod.value = optAll.value;
      }
      if (!(isMod && plano === 'Aulas de grupo') && selGrupo) selGrupo.value = '';
      if (!(isMod && plano === 'Treino personalizado') && selPt) selPt.value = '';
      if (!(isMod && plano === 'Aula / sessão avulsa') && selAv) selAv.value = '';
      if (!(isMod && isWilson) && selWilson) selWilson.value = '';
      if (!(isMod && isWilson) && selLocalWilson) selLocalWilson.value = '';
      if (!(isMod && isWilson) && chkAvaliacao) chkAvaliacao.checked = false;

      // Hide 20k taxa checkbox for Wilson (uses 40k membership instead)
      const rowTaxa = document.getElementById('row-taxa-inscricao');
      const chkTaxa = document.getElementById('ins-taxa');
      if (rowTaxa && isMod) {
        rowTaxa.hidden = isWilson;
        if (isWilson && chkTaxa) chkTaxa.checked = false;
      } else if (rowTaxa && !isMod) {
        rowTaxa.hidden = true;
        if (chkTaxa) chkTaxa.checked = false;
      }
    }

    function syncTipo() {
      const v = tipo.value;
      const isMod = v === 'Modalidade';
      const isTrial = v === 'Aula experimental';
      // Gordus: no extra detalhe row (tipo already names the program)

      show(rowMod, isMod);
      show(rowTrial, isTrial);
      show(rowPlano, isMod);

      setReq(selMod, false);
      setReq(selTrial, isTrial);
      setReq(selPlano, isMod);

      // Taxa de inscrição: only for Modalidade; clear if hidden
      const rowTaxa = document.getElementById('row-taxa-inscricao');
      const chkTaxa = document.getElementById('ins-taxa');
      if (rowTaxa) rowTaxa.hidden = !isMod;
      if (!isMod && chkTaxa) chkTaxa.checked = false;

      // Pagamento: hide for free trial class and Treino Online; clear value so it cannot leak
      const isOnline = v === 'Treino Online';
      const rowPag = document.getElementById('row-pagamento');
      const selPag = document.getElementById('ins-pagamento');
      if (rowPag) rowPag.hidden = isTrial || isOnline;
      if ((isTrial || isOnline) && selPag) selPag.value = '';

      const labelMod = document.getElementById('label-detalhe-mod');
      const hintMod = document.getElementById('hint-detalhe-mod');
      if (labelMod) labelMod.textContent = tr('enroll.mod.label', 'Modalidade de interesse');
      if (hintMod) hintMod.hidden = !isMod;

      if (!isMod) {
        if (selMod) selMod.value = '';
        if (selPlano) selPlano.value = '';
      }
      if (!isTrial && selTrial) selTrial.value = '';

      // Documents checklist by type
      const docsMap = {
        'Modalidade': 'docs-membro',
        'Reinscrição': 'docs-reinscricao',
        'Gordus Project': 'docs-gordus',
        'Aula experimental': 'docs-trial',
        'Treino Online': 'docs-default'
      };
      ['docs-membro', 'docs-reinscricao', 'docs-gordus', 'docs-trial', 'docs-default'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.hidden = true;
      });
      const docsId = docsMap[v] || 'docs-default';
      const docsEl = document.getElementById(docsId);
      if (docsEl) docsEl.hidden = false;

      syncPacks();
    }

    tipo.addEventListener('change', syncTipo);
    if (selPlano) selPlano.addEventListener('change', syncPacks);
    syncTipo();
    // Prefill from Preçário links: ?tipo=&plano=&pack=
    (function prefillFromQuery() {
      const params = new URLSearchParams(window.location.search);
      const qTipo = params.get('tipo');
      const qPlano = params.get('plano');
      const qPack = params.get('pack');
      if (!qTipo) return;

      const tipoMap = {
        'Modalidade': 'Modalidade',
        'Reinscrição': 'Reinscrição',
        'Reinscricao': 'Reinscrição',
        'Gordus Project': 'Gordus Project',
        'Gordus': 'Gordus Project',
        'Aula experimental': 'Aula experimental'
      };
      const tipoVal = tipoMap[qTipo] || qTipo;
      if ([...tipo.options].some(o => o.value === tipoVal)) {
        tipo.value = tipoVal;
      }
      syncTipo();

      const planoMap = {
        'grupo': 'Aulas de grupo',
        'Aulas de grupo': 'Aulas de grupo',
        'pt': 'Treino personalizado',
        'Treino personalizado': 'Treino personalizado',
        'wilson': 'Aulas personalizadas · Coach Wilson',
        'Aulas personalizadas · Coach Wilson': 'Aulas personalizadas · Coach Wilson',
        'avulsa': 'Aula / sessão avulsa',
        'Aula / sessão avulsa': 'Aula / sessão avulsa'
      };
      if (qPlano && selPlano) {
        const pv = planoMap[qPlano] || qPlano;
        if ([...selPlano.options].some(o => o.value === pv)) {
          selPlano.value = pv;
        }
        syncPacks();
      }

      const packGrupoMap = {
        'grupo-1x': '1× / semana — 35.000 AKZ',
        'grupo-2x': '2× / semana — 40.000 AKZ',
        'grupo-3x': '3× / semana — 45.000 AKZ (Mais popular)',
        'grupo-4x': '4× / semana — 50.000 AKZ',
        'grupo-5x': '5× / semana — 55.000 AKZ',
        'grupo-7x': '7× / semana — 60.000 AKZ (Acesso total)'
      };
      const packPtMap = {
        'pt-1x': '1× / semana (4 sessões) — 40.000 AKZ',
        'pt-2x': '2× / semana (8 sessões) — 80.000 AKZ',
        'pt-3x': '3× / semana (12 sessões) — 120.000 AKZ (Mais popular)',
        'pt-4x': '4× / semana (16 sessões) — 160.000 AKZ',
        'pt-5x': '5× / semana (20 sessões) — 200.000 AKZ',
        'pt-6x': '6× / semana (24 sessões) — 240.000 AKZ (Melhor valor)'
      };
      const packAvMap = {
        'grupo-membro': 'Aula de grupo (membro) — 7.500 AKZ',
        'grupo-visitante': 'Aula de grupo (visitante) — 10.000 AKZ',
        'pt-membro': 'Sessão PT (membro) — 15.000 AKZ',
        'pt-visitante': 'Sessão PT (visitante) — 20.000 AKZ'
      };
      const packWilsonMap = {
        'wilson-1x': '1× / semana (4 sessões) — 80.000 AKZ',
        'wilson-2x': '2× / semana (8 sessões) — 160.000 AKZ',
        'wilson-3x': '3× / semana (12 sessões) — 240.000 AKZ (Mais popular)',
        'wilson-4x': '4× / semana (16 sessões) — 320.000 AKZ',
        'wilson-5x': '5× / semana (20 sessões) — 400.000 AKZ',
        'wilson-6x': '6× / semana (24 sessões) — 480.000 AKZ (Melhor valor)',
        'wilson-interno': 'Sessão avulsa — Interno — 30.000 AKZ',
        'wilson-externo': 'Sessão avulsa — Externo — 40.000 AKZ'
      };

      if (qPack && selGrupo && packGrupoMap[qPack]) {
        selGrupo.value = packGrupoMap[qPack];
      }
      if (qPack && selPt && packPtMap[qPack]) {
        selPt.value = packPtMap[qPack];
      }
      if (qPack && selAv && packAvMap[qPack]) {
        selAv.value = packAvMap[qPack];
      }
      if (qPack && selWilson && packWilsonMap[qPack]) {
        selWilson.value = packWilsonMap[qPack];
      }

      const qMod = params.get('mod');
      if (qMod && selMod) {
        const modMap = {
          'hyrox': 'CrossFit & Hyrox',
          'crossfit': 'CrossFit & Hyrox',
          'CrossFit & Hyrox': 'CrossFit & Hyrox',
          'musculacao': 'Musculação',
          'Musculação': 'Musculação',
          'kickboxing': 'Kickboxing',
          'Kickboxing': 'Kickboxing',
          'judo': 'Judô',
          'Judô': 'Judô',
          'jiujitsu': 'Jiu Jitsu Brasileiro',
          'Jiu Jitsu Brasileiro': 'Jiu Jitsu Brasileiro',
          'zumba': 'Zumba',
          'Zumba': 'Zumba',
          'kids': 'Functional Kids',
          'Functional Kids': 'Functional Kids',
          'gymnastics': 'Gymnastics',
          'Gymnastics': 'Gymnastics',
          'weightlifting': 'Weightlifting',
          'Weightlifting': 'Weightlifting',
          'gap': 'G.A.P.',
          'G.A.P.': 'G.A.P.'
        };
        const mv = modMap[qMod] || qMod;
        if ([...selMod.options].some(o => o.value === mv)) {
          selMod.value = mv;
        }
      }

      const form = document.getElementById('form-inscricao');
      if (form) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    })();

  })();


}

/* =====================================================
   LIVE CATALOG (Cloudinary) + DYNAMIC SHOP
   ===================================================== */
const WT_CLOUD = 'qcyzyqdm';
const WT_FOLDER = 'wakanda-training';
const WT_WORKER = 'https://wakanda-publish.workersdevao.workers.dev';
// Worker /catalog is source of truth (D1 cache). Cloudinary unversioned raw is CDN-cached ~30 days.
const WT_CATALOG_API = WT_WORKER + '/catalog';
const WT_CATALOG_URL = `https://res.cloudinary.com/${WT_CLOUD}/raw/upload/${WT_FOLDER}/catalog.json`;
const WT_CATALOG_V1 = `https://res.cloudinary.com/${WT_CLOUD}/raw/upload/v1/${WT_FOLDER}/catalog.json`;

window.WT_CATALOG = null;

async function initCatalogAndShop() {
  // Start from defaults (products.js)
  let catalog = {
    products: (window.WT_DEFAULTS && window.WT_DEFAULTS.products) || window.PRODUCTS || [],
    zones: (window.WT_DEFAULTS && window.WT_DEFAULTS.zones) || window.DELIVERY_ZONES || [],
    texts: (window.WT_DEFAULTS && window.WT_DEFAULTS.texts) || { pt: {}, en: {} },
    images: (window.WT_DEFAULTS && window.WT_DEFAULTS.images) || {},
    hero: null,
    sections: null
  };

  // Drafts (same browser as admin)
  try {
    const dp = localStorage.getItem('wt_products_override');
    const dz = localStorage.getItem('wt_zones_override');
    const dt = localStorage.getItem('wt_texts_override');
    const di = localStorage.getItem('wt_images_override');
    const dh = localStorage.getItem('wt_hero_override');
    const ds = localStorage.getItem('wt_sections_override');
    if (dp) catalog.products = JSON.parse(dp);
    if (dz) catalog.zones = JSON.parse(dz);
    if (dt) catalog.texts = JSON.parse(dt);
    if (di) catalog.images = { ...catalog.images, ...JSON.parse(di) };
    if (dh) catalog.hero = JSON.parse(dh);
    if (ds) catalog.sections = JSON.parse(ds);
  } catch (_) {}

  // Order: Worker (fresh) → last publish URL → Cloudinary v1 → unversioned (often stale)
  const catalogUrls = [WT_CATALOG_API + '?t=' + Date.now()];
  try {
    const last = localStorage.getItem('wt_catalog_url');
    if (last && last.indexOf('/raw/upload/wakanda-training/catalog.json') === -1) {
      catalogUrls.push(last);
    }
  } catch (_) {}
  catalogUrls.push(WT_CATALOG_V1 + '?t=' + Date.now());
  catalogUrls.push(WT_CATALOG_URL + '?t=' + Date.now());

  for (const url of catalogUrls) {
    try {
      const res = await fetch(url, { cache: 'no-store', mode: 'cors' });
      if (!res.ok) continue;
      const remote = await res.json();
      if (!remote || !Array.isArray(remote.products)) continue;
      if (!localStorage.getItem('wt_products_override') && remote.products.length) {
        catalog.products = remote.products;
      }
      if (!localStorage.getItem('wt_zones_override') && Array.isArray(remote.zones)) {
        catalog.zones = remote.zones;
      }
      if (!localStorage.getItem('wt_texts_override') && remote.texts) {
        catalog.texts = remote.texts;
      }
      if (!localStorage.getItem('wt_images_override') && remote.images) {
        catalog.images = { ...catalog.images, ...remote.images };
      }
      if (!localStorage.getItem('wt_hero_override') && Array.isArray(remote.hero)) {
        catalog.hero = remote.hero;
      }
      if (!localStorage.getItem('wt_sections_override') && remote.sections) {
        catalog.sections = remote.sections;
      }
      catalog.updatedAt = remote.updatedAt;
      break;
    } catch (_) {
      // try next URL
    }
  }

  window.WT_CATALOG = catalog;
  window.PRODUCTS = catalog.products;
  window.DELIVERY_ZONES = catalog.zones;

  applySiteImages(catalog.images);
  renderShopFromCatalog(catalog.products);
  if (Array.isArray(catalog.hero) && catalog.hero.length) {
    applyCatalogHero(catalog.hero);
  }
  applyHomeModalities(catalog.sections);
  applyCoaches(catalog.sections);
  applyResultados(catalog.sections);
  applyHomeEvent(catalog.sections);
}

/** Render home modalities from catalog.sections.home_modalities; else keep static HTML. */
function applyHomeModalities(sections) {
  const dynamic = document.getElementById('home-modalities-dynamic');
  const staticEl = document.getElementById('home-modalities-static');
  if (!dynamic || !staticEl) return;

  const items = sections && Array.isArray(sections.home_modalities)
    ? sections.home_modalities.slice().sort((a, b) => (a.order || 0) - (b.order || 0))
    : [];

  if (!items.length) {
    dynamic.hidden = true;
    dynamic.innerHTML = '';
    staticEl.hidden = false;
    return;
  }

  dynamic.innerHTML = items.map((m) => {
    const href = (m.href || '/modalidades').replace(/"/g, '');
    const title = (m.title || '').replace(/</g, '&lt;');
    const sub = (m.subtitle || '').replace(/</g, '&lt;');
    const img = (m.image || '').replace(/"/g, '');
    const alt = title || 'Modalidade';
    return (
      '<a href="' + href + '" class="card card-overlay">' +
        (img
          ? '<img src="' + img + '" alt="' + alt + '" class="card-img" loading="lazy" decoding="async" />'
          : '<div class="card-img" style="background:#1a1a1a;min-height:180px;"></div>') +
        '<div class="card-overlay-content">' +
          '<h3>' + title + '</h3>' +
          (sub ? '<p>' + sub + '</p>' : '') +
        '</div>' +
      '</a>'
    );
  }).join('');

  dynamic.hidden = false;
  staticEl.hidden = true;
}

/** Render coaches on Sobre Nós from catalog.sections.coaches; else keep static HTML. */
function applyCoaches(sections) {
  const dynamic = document.getElementById('coaches-dynamic');
  const staticEl = document.getElementById('coaches-static');
  if (!dynamic || !staticEl) return;

  const items = sections && Array.isArray(sections.coaches)
    ? sections.coaches.slice().sort((a, b) => (a.order || 0) - (b.order || 0))
    : [];

  if (!items.length) {
    dynamic.hidden = true;
    dynamic.innerHTML = '';
    staticEl.hidden = false;
    return;
  }

  dynamic.innerHTML = items.map((c) => {
    const name = (c.name || '').replace(/</g, '&lt;');
    const role = (c.role || '').replace(/</g, '&lt;');
    const img = (c.image || '').replace(/"/g, '');
    const alt = name || 'Coach Wakanda Training';
    return (
      '<div class="card" style="overflow: hidden;">' +
        (img
          ? '<img src="' + img + '" alt="' + alt + '" style="width: 100%; aspect-ratio: 3/4; object-fit: cover; object-position: top;" loading="lazy" decoding="async" />'
          : '<div style="width:100%;aspect-ratio:3/4;background:#1a1a1a;"></div>') +
        '<div class="card-body" style="text-align: center;">' +
          '<h3 style="font-size: 1rem; margin-bottom: 0.2rem;">' + name + '</h3>' +
          (role ? '<p style="font-size: 0.85rem; color: var(--text-muted);">' + role + '</p>' : '') +
        '</div>' +
      '</div>'
    );
  }).join('');

  dynamic.hidden = false;
  staticEl.hidden = true;
}

/** Render resultados gallery from catalog.sections.resultados; else keep static HTML. */
function applyResultados(sections) {
  const dynamic = document.getElementById('resultados-dynamic');
  const staticEl = document.getElementById('resultados-static');
  if (!dynamic || !staticEl) return;

  const items = sections && Array.isArray(sections.resultados)
    ? sections.resultados.slice().sort((a, b) => (a.order || 0) - (b.order || 0))
    : [];

  if (!items.length) {
    dynamic.hidden = true;
    dynamic.innerHTML = '';
    staticEl.hidden = false;
    return;
  }

  dynamic.innerHTML = items.map((r) => {
    const img = (r.image || '').replace(/"/g, '');
    const alt = ((r.alt || 'Transformação, antes e depois')).replace(/</g, '&lt;').replace(/"/g, '&quot;');
    if (!img) {
      return '<div class="resultado-poster" style="background:#1a1a1a;min-height:200px;"></div>';
    }
    return (
      '<img src="' + img + '" alt="' + alt + '" class="resultado-poster" loading="lazy" decoding="async" />'
    );
  }).join('');

  dynamic.hidden = false;
  staticEl.hidden = true;
}

/**
 * Featured homepage event card from catalog.sections.home_event.
 * Hidden when missing, incomplete, or empty image/title.
 * Supports PT/EN text fields; re-renders on wakanda:lang.
 */
function applyHomeEvent(sections) {
  const sectionEl = document.getElementById('home-event-section');
  const cardEl = document.getElementById('home-event-dynamic');
  if (!sectionEl || !cardEl) return;

  const ev = sections && sections.home_event && typeof sections.home_event === 'object'
    ? sections.home_event
    : null;

  const lang = (window.WakandaI18n && window.WakandaI18n.getLang()) || 'pt';
  const pick = (field) => {
    if (!ev || !field) return '';
    const v = ev[field];
    if (v == null) return '';
    if (typeof v === 'string') return v;
    if (typeof v === 'object') return (v[lang] || v.pt || v.en || '').trim();
    return '';
  };

  const image = (ev && typeof ev.image === 'string' ? ev.image : '').trim();
  const title = pick('title');
  const badge = pick('badge');
  const meta = pick('meta');
  const body = pick('body');
  const ctaLabel = pick('ctaLabel') || (lang === 'en' ? 'View event' : 'Ver evento');
  let href = (ev && typeof ev.href === 'string' ? ev.href : '').trim();
  if (!href) href = 'https://attituderunclub.com/eventos';

  if (!image || !title) {
    sectionEl.hidden = true;
    cardEl.innerHTML = '';
    return;
  }

  const safeImg = image.replace(/"/g, '');
  const safeTitle = title.replace(/</g, '&lt;');
  const safeBadge = badge.replace(/</g, '&lt;');
  const safeMeta = meta.replace(/</g, '&lt;');
  const safeBody = body.replace(/</g, '&lt;');
  const safeCta = ctaLabel.replace(/</g, '&lt;');
  const safeHref = href.replace(/"/g, '');

  cardEl.innerHTML =
    '<div class="home-event-media">' +
      '<img src="' + safeImg + '" alt="' + safeTitle + '" loading="lazy" decoding="async" />' +
    '</div>' +
    '<div class="home-event-copy">' +
      (safeBadge ? '<span class="hero-tag">' + safeBadge + '</span>' : '') +
      '<h2>' + safeTitle + '</h2>' +
      (safeMeta ? '<p class="home-event-meta">' + safeMeta + '</p>' : '') +
      (safeBody ? '<p class="home-event-body">' + safeBody + '</p>' : '') +
      '<div class="home-event-actions">' +
        '<a href="' + safeHref + '" class="btn btn-solid" target="_blank" rel="noopener noreferrer">' +
          safeCta +
        '</a>' +
      '</div>' +
    '</div>';

  sectionEl.hidden = false;
}

// Re-render featured event when language toggles
document.addEventListener('wakanda:lang', () => {
  if (window.WT_CATALOG && window.WT_CATALOG.sections) {
    applyHomeEvent(window.WT_CATALOG.sections);
  }
});

function applySiteImages(images) {
  if (!images || typeof images !== 'object') return;

  /**
   * Cloudinary delivery: keep full image (c_limit, no crop), auto format/quality.
   * maxW defaults keep mobile sharp without multi-MB PNG downloads.
   */
  function cloudinaryDeliveryUrl(url, maxW) {
    if (!url || typeof url !== 'string') return '';
    const u = url.trim();
    if (!u) return '';
    const marker = '/image/upload/';
    const idx = u.indexOf(marker);
    if (idx === -1) return u;
    const after = u.slice(idx + marker.length);
    const firstSeg = (after.split('/')[0] || '');
    // Skip if transforms already present (not a pure version segment like v123456)
    if (firstSeg && !/^v\d+$/.test(firstSeg)) return u;
    const w = maxW || 1600;
    const tx = 'f_auto,q_auto:good,c_limit,w_' + w;
    return u.slice(0, idx + marker.length) + tx + '/' + after;
  }

  function resolveSiteUrl(url, maxW) {
    if (!url || typeof url !== 'string') return '';
    const u = url.trim();
    if (!u) return '';
    const absolute =
      u.startsWith('http') || u.startsWith('/') || u.startsWith('data:')
        ? u
        : '../' + u.replace(/^\.\.\//, '');
    return cloudinaryDeliveryUrl(absolute, maxW);
  }

  const HIDDEN = '__hidden__';

  function isHiddenSlot(val) {
    if (val == null) return true;
    if (typeof val !== 'string') return true;
    const v = val.trim();
    return !v || v === HIDDEN || v.startsWith('__');
  }

  function isUsableImageUrl(val) {
    if (!val || typeof val !== 'string') return false;
    const v = val.trim();
    if (!v || isHiddenSlot(v)) return false;
    // Real paths / CDN only — never treat sentinel as a file path
    return (
      v.startsWith('http') ||
      v.startsWith('/') ||
      v.startsWith('images/') ||
      v.startsWith('../images/') ||
      v.startsWith('data:')
    );
  }

  function hideSiteEl(el) {
    if (!el) return;
    el.classList.add('site-img-hidden');
    el.setAttribute('aria-hidden', 'true');
    el.setAttribute('hidden', '');
    if (el.tagName === 'IMG' || el.tagName === 'SOURCE') {
      el.removeAttribute('src');
      el.removeAttribute('srcset');
      el.alt = '';
    } else {
      el.style.backgroundImage = 'none';
    }
    const wrap = el.closest('.corp-gallery-item, .slot-ph-item');
    if (wrap) {
      wrap.classList.add('site-img-hidden');
      wrap.setAttribute('hidden', '');
    }
  }

  document.querySelectorAll('[data-site-img]').forEach((el) => {
    const key = el.getAttribute('data-site-img');
    if (!key || !Object.prototype.hasOwnProperty.call(images, key)) return;
    const raw = images[key];
    if (isHiddenSlot(raw) || !isUsableImageUrl(raw)) {
      hideSiteEl(el);
      return;
    }
    const maxW = Number(el.getAttribute('data-img-w')) || 1200;
    const resolved = resolveSiteUrl(raw, maxW);
    if (!resolved) {
      hideSiteEl(el);
      return;
    }
    if (el.tagName === 'IMG' || el.tagName === 'SOURCE') {
      el.removeAttribute('hidden');
      el.classList.remove('site-img-hidden');
      el.src = resolved;
      el.removeAttribute('aria-hidden');
      el.classList.add('has-site-img');
      const item = el.closest('.corp-gallery-item, .slot-ph-item');
      if (item) {
        item.classList.add('is-filled');
        item.classList.remove('site-img-hidden');
        item.removeAttribute('hidden');
      }
    } else if (el.tagName === 'VIDEO') {
      el.poster = resolved;
    }
  });
  document.querySelectorAll('[data-site-img-bg]').forEach((el) => {
    const key = el.getAttribute('data-site-img-bg');
    if (!key || !Object.prototype.hasOwnProperty.call(images, key)) return;
    const raw = images[key];
    if (isHiddenSlot(raw) || !isUsableImageUrl(raw)) {
      hideSiteEl(el);
      return;
    }
    const maxW = Number(el.getAttribute('data-img-w')) || 1920;
    const resolved = resolveSiteUrl(raw, maxW);
    if (!resolved) {
      hideSiteEl(el);
      return;
    }
    el.removeAttribute('hidden');
    el.classList.remove('site-img-hidden');
    el.style.backgroundImage = `url('${resolved}')`;
    el.classList.add('has-site-img');
  });

  // Collapse contact gallery only (do not touch other .grid-2 layouts)
  document.querySelectorAll('.contacto-espaco-grid').forEach((grid) => {
    const imgs = [...grid.querySelectorAll('[data-site-img], img')].filter(
      (img) => !img.classList.contains('site-img-hidden') && !img.hasAttribute('hidden')
    );
    if (imgs.length === 1) {
      grid.classList.add('site-img-grid--single');
      imgs[0].classList.add('site-img-solo');
    } else {
      grid.classList.remove('site-img-grid--single');
      imgs.forEach((img) => img.classList.remove('site-img-solo'));
    }
  });
}

function renderShopFromCatalog(products) {
  const apparelGrid = document.getElementById('shop-apparel');
  const accGrid = document.getElementById('shop-accessories');
  if (!apparelGrid && !accGrid) return;

  const active = (products || []).filter((p) => p.active !== false);
  const apparel = active.filter((p) => p.category === 'apparel').sort((a, b) => (a.order || 0) - (b.order || 0));
  const accessories = active.filter((p) => p.category !== 'apparel').sort((a, b) => (a.order || 0) - (b.order || 0));

  function productCard(p) {
    const img = resolveProductImage(p.image);
    const hasSizes = Array.isArray(p.sizes) && p.sizes.length;
    const sizeSelect = hasSizes
      ? `<div style="margin: 0.75rem 0 0.5rem;">
          <label style="font-size: 0.75rem; letter-spacing: 0.04em; text-transform: uppercase; color: var(--text-muted); display: block; margin-bottom: 0.35rem;">Tamanho</label>
          <select id="size-${p.id}" class="product-size-select" style="width: 100%; padding: 0.55rem 0.75rem; background: var(--surface); border: 1px solid var(--border); border-radius: 6px; color: var(--text); font-family: inherit; font-size: 0.9rem;">
            ${p.sizes.map((s, i) => `<option value="${s}" ${s === 'M' || i === 0 ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>`
      : '';
    const onclick = hasSizes
      ? `addSizedProduct('${p.id}', '${escapeJs(p.name)}', ${p.price}, '${escapeJs(img)}')`
      : `addToCart('${p.id}', '${escapeJs(p.name)}', ${p.price}, '${escapeJs(img)}')`;

    return `
      <div class="card product-card" data-product-id="${p.id}">
        <img src="${img}" alt="${escapeHtml(p.name)}" class="product-img" loading="lazy" decoding="async" />
        <div class="card-body">
          <h3>${escapeHtml(p.name)}</h3>
          <p style="font-size: 0.85rem; margin-bottom: 0.35rem;">${escapeHtml(p.description || '')}</p>
          <p class="product-price">${formatPrice(p.price)}</p>
          ${sizeSelect}
          <div class="product-actions">
            <button class="btn btn-sm btn-solid" onclick="${onclick}">
              <span data-i18n="shop.add">Adicionar ao carrinho</span>
            </button>
          </div>
        </div>
      </div>`;
  }

  if (apparelGrid) {
    apparelGrid.innerHTML = apparel.map(productCard).join('') || '<p class="text-muted">Sem produtos de vestuário.</p>';
  }
  if (accGrid) {
    accGrid.innerHTML = accessories.map(productCard).join('') || '<p class="text-muted">Sem acessórios.</p>';
  }
}

function resolveProductImage(src) {
  if (!src) return '';
  if (src.startsWith('http') || src.startsWith('data:') || src.startsWith('/')) return src;
  // loja.html is at site root
  if (src.startsWith('images/')) return '../' + src;
  return src;
}

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeJs(s) {
  return String(s || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

function addSizedProduct(baseId, baseName, price, image) {
  const select = document.getElementById('size-' + baseId);
  const size = select ? select.value : 'M';
  const id = baseId + '-' + size;
  const name = baseName + ', Tamanho ' + size;
  addToCart(id, name, price, image);
}

// Keep legacy addTshirt working
function addTshirt(colorKey, baseName, price) {
  addSizedProduct('tshirt-' + colorKey, baseName, price, '');
}
