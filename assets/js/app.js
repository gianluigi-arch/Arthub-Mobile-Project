/* ArtHub Mobile-First User Application — Figma-Fidelity & WCAG AA */
(function () {
  'use strict';

  const boot = window.ARTHUB_BOOT || {};
  const view = document.getElementById('appView');
  const bottomNav = document.getElementById('bottomNav');
  const modalBackdrop = document.getElementById('modalBackdrop');
  const modalBody = document.getElementById('modalBody');
  const toastEl = document.getElementById('toast');

  const state = {
    lang: boot.language || 'English',
    notifications: !!boot.notifications,
    isPremium: !!boot.isPremium,
    user: null,
    events: [],
    trending: [],
    categories: [],
    orders: [],
    methods: [],
    groupedMethods: {},
    homeCat: 'all',
    searchQuery: '',
    ticketTab: 'active',
    ticketCat: 'all',
    booking: null,
    pendingPremiumOrder: null,
    activeTimers: [],
  };

  const SVG = {
    back: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>`,
    more: `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5.5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="18.5" cy="12" r="1.6"/></svg>`,
    search: `<svg class="s-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7.5"/><path d="M20 20l-3.8-3.8"/></svg>`,
    chevRight: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9EA2AE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>`,
    chevDown: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6E7079" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>`,
    edit: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#7C808D" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>`,
    bookmark: (filled) => `<svg viewBox="0 0 24 24" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-3.8L6 21V4.5z"/></svg>`,
    bookmarkOff: `<svg class="bm-locked-ico" viewBox="0 0 64 64" fill="none"><path d="M18 14h28a3 3 0 0 1 3 3v38l-17-10.5L15 55V17a3 3 0 0 1 3-3z" fill="#E6E8EF"/><path d="M10 54L54 10" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round"/></svg>`,
    user: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8.5" r="3.5"/><path d="M5 19.5c.8-3.4 3.4-5.2 7-5.2s6.2 1.8 7 5.2"/></svg>`,
    history: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.5 9h7M8.5 12.5h7M8.5 16h4"/></svg>`,
    globe: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5a12 12 0 0 1 0 17M12 3.5a12 12 0 0 0 0 17"/></svg>`,
    logout: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M10 17l5-5-5-5M15 12H4M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/></svg>`,
    eye: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/></svg>`,
    checkSm: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg>`,
    infoCircle: `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" style="flex-shrink:0;margin-top:1px"><circle cx="12" cy="12" r="10"/><path d="M12 8v5M12 16h.01" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>`,
  };

  function wordmarkHtml(size = '', align = '') {
    return `
      <div class="arthub-wordmark ${size} ${align}">
        <span class="wm-logo">
          <svg class="wm-a" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20L12 4l8 16"/></svg>
          <span class="wm-rt">rt</span><span class="wm-hub">Hub</span>
        </span>
        <span class="wm-sub">Igniting Passion, Inspiring Expression.</span>
      </div>
    `;
  }

  function buildBarcodeSvg(seedStr) {
    let hash = 2166136261;
    const str = String(seedStr || 'ARTHUB');
    for (let i = 0; i < str.length; i++) {
      hash ^= str.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const bars = [];
    let x = 4;
    for (let i = 0; i < 62; i++) {
      hash = Math.imul(hash ^ (i * 2654435761), 1597334677);
      const w = ((hash >>> 0) % 3) + 1.5;
      const gap = (((hash >>> 4) & 3) % 2) + 1.8;
      if (x + w > 316) break;
      bars.push(`<rect x="${x.toFixed(1)}" y="2" width="${w.toFixed(1)}" height="56" fill="#11131A"/>`);
      x += w + gap;
    }
    return `<svg viewBox="0 0 320 60" preserveAspectRatio="none" role="img" aria-label="Barcode ${esc(str)}">${bars.join('')}</svg>`;
  }

  const I18N = {
    English: {
      nav_home: 'Home', nav_ticket: 'My Ticket', nav_bookmark: 'Bookmark', nav_settings: 'Settings',
      welcome: 'Welcome mate!', trending: 'Trending Event', recommendation: 'Recommendation',
      see_all: 'See All', search_ph: 'Search events...', my_ticket: 'MY TICKET',
      waiting_pay: 'Waiting For Payment', active: 'Active', past: 'Past',
      settings: 'Settings', bookmark: 'Bookmark',
    },
    'Bahasa Indonesia': {
      nav_home: 'Beranda', nav_ticket: 'Tiket Saya', nav_bookmark: 'Simpanan', nav_settings: 'Pengaturan',
      welcome: 'Selamat datang!', trending: 'Event Populer', recommendation: 'Rekomendasi',
      see_all: 'Lihat Semua', search_ph: 'Cari event...', my_ticket: 'TIKET SAYA',
      waiting_pay: 'Menunggu Pembayaran', active: 'Aktif', past: 'Riwayat',
      settings: 'Pengaturan', bookmark: 'Simpanan',
    },
  };

  function t(key) {
    const dict = I18N[state.lang] || I18N.English;
    return dict[key] || I18N.English[key] || key;
  }

  function applyNavLabels() {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function rp(num) {
    return 'Rp' + Math.round(Number(num) || 0).toLocaleString('id-ID');
  }

  function fmtDateFull(dStr) {
    if (!dStr) return 'TBA';
    const d = new Date(String(dStr).replace(' ', 'T'));
    if (isNaN(d)) return dStr;
    return d.toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' });
  }

  function fmtDateWeekday(dStr) {
    if (!dStr) return 'TBA';
    const d = new Date(String(dStr).replace(' ', 'T'));
    if (isNaN(d)) return dStr;
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: '2-digit', year: 'numeric' });
  }

  function fmtTime(t1, t2) {
    if (!t1) return '';
    const a = String(t1).slice(0, 5).replace(':', '.');
    const b = t2 ? String(t2).slice(0, 5).replace(':', '.') : '';
    return b ? `${a} - ${b} WIB` : `${a} WIB`;
  }

  function statusHuman(st) {
    const map = { lunas: 'LUNAS', menunggu_pembayaran: 'PENDING', kadaluarsa: 'EXPIRED', dibatalkan: 'CANCELLED', aktif: 'ACTIVE', digunakan: 'USED' };
    return map[st] || String(st || '').toUpperCase();
  }

  let toastTimer = null;
  function showToast(title, subOrType = 'ok', maybeType = null) {
    clearTimeout(toastTimer);
    let sub = '';
    let type = 'ok';
    if (maybeType) {
      sub = subOrType;
      type = maybeType;
    } else if (subOrType === 'ok' || subOrType === 'err' || subOrType === 'info') {
      type = subOrType;
    } else {
      sub = subOrType;
    }
    toastEl.className = 'top-banner ' + (type === 'ok' ? '' : type);
    toastEl.innerHTML = `<span class="tb-title">${esc(title)}</span>${sub ? `<span class="tb-sub">${esc(sub)}</span>` : ''}`;
    toastEl.hidden = false;
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 3200);
  }

  function clearTimers() {
    state.activeTimers.forEach((id) => clearInterval(id));
    state.activeTimers = [];
  }

  function openModal(html) {
    modalBody.innerHTML = html;
    modalBackdrop.hidden = false;
  }
  function closeModal() {
    modalBackdrop.hidden = true;
    modalBody.innerHTML = '';
  }
  modalBackdrop.addEventListener('click', (e) => { if (e.target === modalBackdrop) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modalBackdrop.hidden) closeModal(); });

  async function apiGet(url) {
    const res = await fetch(url, { credentials: 'same-origin' });
    const json = await res.json();
    if (res.status === 401) { window.location.href = 'login.html#login'; throw new Error('Unauthorized'); }
    return { status: res.status, json };
  }

  async function apiPost(url, payload) {
    const res = await fetch(url, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (res.status === 401) { window.location.href = 'login.html#login'; throw new Error('Unauthorized'); }
    return { status: res.status, json };
  }

  function navigate(hash) {
    if (!hash.startsWith('#')) hash = '#' + hash;
    if (location.hash === hash) router();
    else location.hash = hash;
  }

  function setNavVisible(visible, activeKey = '') {
    bottomNav.classList.toggle('hidden', !visible);
    view.classList.toggle('no-nav', !visible);
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      const on = btn.dataset.route === activeKey;
      btn.classList.toggle('active', on);
      if (on) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
  }

  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => navigate('#' + btn.dataset.route));
  });

  async function ensureProfileLoaded() {
    if (state.user) return state.user;
    const { json } = await apiGet('api/profile.php');
    if (json.success) {
      state.user = json.user;
      state.isPremium = !!json.extras.is_premium;
      state.lang = json.extras.prefs.language || 'English';
      state.notifications = !!json.extras.prefs.notifications;
      applyNavLabels();
    }
    return state.user;
  }

  async function ensurePaymentMethodsLoaded() {
    if (state.methods.length) return;
    const { json } = await apiGet('api/payment.php');
    if (json.success) {
      state.methods = json.methods;
      state.groupedMethods = json.grouped;
    }
  }

  async function toggleBookmark(eventId, evObj = null) {
    try {
      const { status, json } = await apiPost('api/extras.php', { action: 'toggle_bookmark', id_event: eventId });
      if (status === 403 && json.require_premium) {
        openModal(`
          <div class="modal-head"><h3>Premium Feature</h3><button type="button" class="nav-icon-btn" id="closeMod" aria-label="Tutup">✕</button></div>
          <p class="desc-text" style="margin-bottom:16px">${esc(json.message)}</p>
          <button type="button" class="btn-primary btn-block" id="goPremBtn">Upgrade Premium</button>
        `);
        document.getElementById('closeMod').onclick = closeModal;
        document.getElementById('goPremBtn').onclick = () => { closeModal(); navigate('#premium'); };
        return false;
      }
      if (!json.success) { showToast(json.message || 'Gagal', 'err'); return false; }
      if (evObj) evObj.is_bookmarked = json.added;
      state.events.forEach((e) => { if (e.id_event === eventId) e.is_bookmarked = json.added; });
      state.trending.forEach((e) => { if (e.id_event === eventId) e.is_bookmarked = json.added; });
      showToast(json.added ? 'Saved to Bookmark' : 'Removed from Bookmark');
      return true;
    } catch (e) {
      showToast('Gagal menyimpan bookmark', 'err');
      return false;
    }
  }

  function pmBadgeInfo(name) {
    const n = String(name || '').toUpperCase();
    if (n.includes('QRIS')) return { cls: 'qris', text: 'QRIS' };
    if (n.includes('OVO')) return { cls: 'ovo', text: 'OVO' };
    if (n.includes('GOPAY')) return { cls: 'gopay', text: 'gopay' };
    if (n.includes('DANA')) return { cls: 'dana', text: 'DANA' };
    if (n.includes('BCA')) return { cls: 'bca', text: 'BCA' };
    if (n.includes('BNI')) return { cls: 'bni', text: 'BNI' };
    if (n.includes('MANDIRI')) return { cls: 'mandiri', text: 'mandiri' };
    return { cls: 'default', text: n.slice(0, 4) || 'PAY' };
  }

  function eventRowHtml(ev, showAvatars = false) {
    const tagCls = ev.total_stok <= 0 ? 'danger' : (ev.total_terjual > 0 ? '' : '');
    const tagText = ev.total_stok <= 0 ? 'Sold Out' : 'New';
    return `
      <article class="ev-row" data-ev-id="${ev.id_event}" tabindex="0" role="button">
        <img class="ev-row-thumb" src="${esc(ev.poster_src)}" alt="${esc(ev.nama_event)}">
        <div class="ev-row-body">
          <div class="ev-row-top">
            <span class="ev-tag ${tagCls}">${tagText}</span>
            <span class="ev-date">${esc(fmtDateFull(ev.next_tgl))}</span>
          </div>
          <h4 class="ev-row-title">${esc(ev.nama_event)}</h4>
          ${showAvatars ? `
            <div class="ev-avatars" aria-hidden="true">
              <img src="assets/img/avatar-1.jpg" alt="">
              <img src="assets/img/avatar-2.jpg" alt="">
              <img src="assets/img/avatar-3.jpg" alt="">
              <span>${ev.total_terjual > 0 ? ev.total_terjual + ' booked' : 'Trending'}</span>
            </div>
          ` : ''}
        </div>
      </article>
    `;
  }

  function bindEventRowClicks(container) {
    container.querySelectorAll('[data-ev-id]').forEach((card) => {
      card.addEventListener('click', () => navigate('#event/' + card.dataset.evId));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); navigate('#event/' + card.dataset.evId); }
      });
    });
  }

  /* ==================== VIEW 1: HOME (EXACT FIGMA CLEAN WHITE) ==================== */
  async function renderHome() {
    setNavVisible(true, 'home');
    await ensureProfileLoaded();
    const { json } = await apiGet('api/events.php');
    state.events = json.events || [];
    state.trending = json.trending || [];
    state.categories = json.categories || [];
    state.isPremium = !!json.is_premium;

    const displayName = (state.user && state.user.nama_lengkap) || boot.userName || 'User';
    const adminBtn = (boot.role === 'admin')
      ? `<a href="admin/index.php" class="admin-chip-link">Admin</a>`
      : '';

    view.innerHTML = `
      <header class="home-header">
        <div class="home-hdr-row">
          <div>
            <p class="home-welcome">${esc(t('welcome'))}</p>
            <h1 class="home-username">${esc(displayName)}</h1>
          </div>
          <div class="home-hdr-right">
            ${adminBtn}
            <img src="assets/img/avatar-user.jpg" alt="${esc(displayName)}" class="user-avatar-sm" id="homeAvatarBtn">
          </div>
        </div>
        <div class="search-box">
          ${SVG.search}
          <input type="search" id="homeSearch" aria-label="Cari event" placeholder="${esc(t('search_ph'))}" value="${esc(state.searchQuery)}">
        </div>
      </header>

      <section class="sec" id="trendingSection">
        <div class="sec-head">
          <h3>${esc(t('trending'))}</h3>
        </div>
        <div class="trending-row" id="trendingRow"></div>
      </section>

      <section class="sec" style="padding-top:10px">
        <div class="chip-row" id="homeChips">
          <button type="button" class="chip ${state.homeCat === 'all' ? 'active' : ''}" data-cat="all">All</button>
          <button type="button" class="chip ${state.homeCat === 'theater' ? 'active' : ''}" data-cat="theater">Theater</button>
          <button type="button" class="chip ${state.homeCat === 'music' ? 'active' : ''}" data-cat="music">Music</button>
          <button type="button" class="chip ${state.homeCat === 'art' ? 'active' : ''}" data-cat="art">Art</button>
        </div>
      </section>

      <section class="sec" style="padding-bottom:22px">
        <div class="sec-head">
          <h3>${esc(t('recommendation'))}</h3>
          <button type="button" class="sec-link" id="seeAllCat">${esc(t('see_all'))}</button>
        </div>
        <div class="event-rows" id="recomList"></div>
      </section>
    `;

    function drawLists() {
      const q = state.searchQuery.trim().toLowerCase();
      const trendSec = document.getElementById('trendingSection');
      const trendWrap = document.getElementById('trendingRow');
      trendSec.hidden = q.length > 0;

      trendWrap.innerHTML = state.trending.map((ev) => `
        <article class="trend-item" data-ev-id="${ev.id_event}" tabindex="0" role="button">
          <div class="trend-media">
            <img src="${esc(ev.poster_src)}" alt="${esc(ev.nama_event)}">
            <span class="trend-cat-tag">${esc(ev.nama_kategori)}</span>
          </div>
          <h4 class="trend-title">${esc(ev.nama_event)}</h4>
        </article>
      `).join('');
      bindEventRowClicks(trendWrap);

      const recomWrap = document.getElementById('recomList');
      const filtered = state.events.filter((ev) => {
        const c = ev.nama_kategori.toLowerCase();
        if (state.homeCat === 'music' && !c.includes('music') && !c.includes('orchestra')) return false;
        if (state.homeCat === 'theater' && !c.includes('theater')) return false;
        if (state.homeCat === 'art' && !c.includes('art') && !c.includes('exhibition') && !c.includes('cultural')) return false;
        if (q) {
          const hay = (ev.nama_event + ' ' + ev.primary_venue + ' ' + ev.primary_city + ' ' + ev.nama_kategori).toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
      recomWrap.innerHTML = filtered.map((ev, i) => eventRowHtml(ev, i === 0 && !q)).join('')
        || `<div class="empty-box">Tidak ada event yang cocok.</div>`;
      bindEventRowClicks(recomWrap);
    }

    drawLists();
    document.getElementById('homeAvatarBtn').onclick = () => navigate('#settings/account');
    document.getElementById('homeSearch').addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      drawLists();
    });
    document.querySelectorAll('#homeChips .chip').forEach((ch) => {
      ch.addEventListener('click', () => {
        state.homeCat = ch.dataset.cat;
        document.querySelectorAll('#homeChips .chip').forEach((b) => b.classList.toggle('active', b === ch));
        drawLists();
      });
    });
    document.getElementById('seeAllCat').onclick = () => navigate('#category/' + state.homeCat);
  }

  /* ==================== VIEW 2: CATEGORY (EXACT FIGMA) ==================== */
  async function renderCategory(slug) {
    setNavVisible(false);
    const cat = slug || 'all';
    const meta = {
      all: { top: '', heading: 'Recommendation', ph: 'Search events...' },
      music: { top: 'Musics', heading: 'Music Events', ph: 'Search music events...' },
      theater: { top: 'Theaters', heading: 'Theater Events', ph: 'Search theater events...' },
      art: { top: '', heading: 'Exhibition events and others', ph: 'Search events...' },
    }[cat] || { top: '', heading: 'Recommendation', ph: 'Search events...' };

    const { json } = await apiGet(`api/events.php?category=${encodeURIComponent(cat)}`);
    const list = json.events || [];

    view.innerHTML = `
      <header class="sub-topbar">
        <button type="button" class="nav-icon-btn" id="backHome" aria-label="Kembali">${SVG.back}</button>
        <h1>${esc(meta.top)}</h1>
        <div class="spacer-34"></div>
      </header>
      <div class="sec" style="padding-top:4px;padding-bottom:24px">
        <div class="search-box" style="margin-top:0">
          ${SVG.search}
          <input type="search" id="catSearch" aria-label="${esc(meta.ph)}" placeholder="${esc(meta.ph)}">
        </div>
        <h3 style="margin:18px 0 14px;font-size:16px;font-weight:700">${esc(meta.heading)}</h3>
        <div class="event-rows" id="catList"></div>
      </div>
    `;
    document.getElementById('backHome').onclick = () => navigate('#home');

    function paint(q = '') {
      const box = document.getElementById('catList');
      const items = list.filter((e) => !q || (e.nama_event + ' ' + e.primary_venue).toLowerCase().includes(q));
      box.innerHTML = items.map((e) => eventRowHtml(e, false)).join('') || `<div class="empty-box">Belum ada event di kategori ini.</div>`;
      bindEventRowClicks(box);
    }
    paint();
    document.getElementById('catSearch').addEventListener('input', (e) => paint(e.target.value.trim().toLowerCase()));
  }

  /* ==================== VIEW 3: EVENT DETAILS (EXACT FIGMA) ==================== */
  async function renderEventDetail(eventId) {
    setNavVisible(false);
    const { json } = await apiGet(`api/events.php?id=${encodeURIComponent(eventId)}`);
    if (!json.success) { showToast(json.message, 'err'); navigate('#home'); return; }
    const ev = json.event;
    const schedules = json.schedules || [];
    const dateLabels = schedules.map((s) => {
      const d = new Date(String(s.tgl_event).replace(' ', 'T'));
      return isNaN(d) ? s.tgl_event : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    });

    view.innerHTML = `
      <header class="sub-topbar">
        <button type="button" class="nav-icon-btn" id="evBackBtn" aria-label="Kembali">${SVG.back}</button>
        <h1>Event Details</h1>
        <div class="spacer-34"></div>
      </header>

      <div class="poster-stage">
        <img src="${esc(ev.poster_src)}" alt="${esc(ev.nama_event)}">
        <button type="button" class="poster-bm-btn ${ev.is_bookmarked ? 'active' : ''}" id="evBmBtn" aria-label="Bookmark event">
          ${SVG.bookmark(ev.is_bookmarked)}
        </button>
      </div>

      <div class="ev-detail-sheet">
        <div class="ev-detail-head">
          <h2>${esc(ev.nama_event)}</h2>
          <span class="soft-cat-pill">${esc(ev.nama_kategori)}</span>
        </div>

        ${dateLabels.length ? `<div class="date-strip">${esc(dateLabels.join('  •  '))}</div>` : ''}

        <div class="ev-desc-box">
          <p class="desc-text clamped" id="evDesc">${esc(ev.deskripsi || 'Nikmati pertunjukan spesial bersama ArtHub.')}</p>
          <button type="button" class="sec-link" id="toggleDescBtn" style="padding:4px 0;margin-top:4px">See All</button>
        </div>
      </div>

      <div class="sticky-bar" style="margin-top:auto">
        <button type="button" class="btn-primary btn-block" id="evContinueBtn" ${schedules.length ? '' : 'disabled'}>CONTINUE</button>
      </div>
    `;

    document.getElementById('evBackBtn').onclick = () => navigate('#home');
    document.getElementById('evBmBtn').onclick = async () => {
      const ok = await toggleBookmark(ev.id_event, ev);
      if (ok) renderEventDetail(ev.id_event);
    };
    const descEl = document.getElementById('evDesc');
    const toggleBtn = document.getElementById('toggleDescBtn');
    toggleBtn.onclick = () => {
      const clamped = descEl.classList.toggle('clamped');
      toggleBtn.textContent = clamped ? 'See All' : 'Show Less';
    };
    document.getElementById('evContinueBtn').onclick = () => {
      if (schedules.length > 1) navigate(`#schedule/${ev.id_event}`);
      else if (schedules.length === 1) navigate(`#tickets/${ev.id_event}/${schedules[0].id_jadwal}`);
    };
  }

  /* ==================== VIEW 4: TICKET SCHEDULE (EXACT FIGMA DIAGONAL CARDS) ==================== */
  async function renderSchedule(eventId) {
    setNavVisible(false);
    const { json } = await apiGet(`api/events.php?id=${encodeURIComponent(eventId)}`);
    if (!json.success) { navigate('#home'); return; }
    const schedules = json.schedules || [];
    const stadiumImgs = ['assets/img/stadium-1.jpg', 'assets/img/stadium-2.jpg', 'assets/img/stadium-3.jpg'];

    view.innerHTML = `
      <header class="sub-topbar">
        <button type="button" class="nav-icon-btn" id="schBack" aria-label="Kembali">${SVG.back}</button>
        <h1>Ticket Schedule</h1>
        <div class="spacer-34"></div>
      </header>
      <div class="detail-body">
        ${schedules.map((s, idx) => `
          <article class="tour-card" data-jid="${s.id_jadwal}" tabindex="0" role="button">
            <div class="tour-card-info">
              <div class="tour-city">${esc(s.kota)}</div>
              <div class="tour-venue">${esc(s.nama_venue)}</div>
              <div class="tour-meta">${esc(fmtDateWeekday(s.tgl_event))} • ${esc(fmtTime(s.jam_mulai, s.jam_selesai))}</div>
              <div class="tour-tiers">${s.tickets.map((tk) => esc(tk.nama_kategori)).join(' • ')}</div>
            </div>
            <div class="tour-photo-wrap" aria-hidden="true">
              <img src="${stadiumImgs[idx % stadiumImgs.length]}" alt="">
            </div>
          </article>
        `).join('')}
      </div>
    `;
    document.getElementById('schBack').onclick = () => navigate('#event/' + eventId);
    document.querySelectorAll('[data-jid]').forEach((card) => {
      card.onclick = () => navigate(`#tickets/${eventId}/${card.dataset.jid}`);
      card.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); navigate(`#tickets/${eventId}/${card.dataset.jid}`); } };
    });
  }

  /* ==================== VIEW 5: SELECT TICKETS (SEATMAP + TIERS FIGMA) ==================== */
  async function renderSelectTickets(eventId, jadwalId) {
    setNavVisible(false);
    const { json } = await apiGet(`api/events.php?id=${encodeURIComponent(eventId)}`);
    if (!json.success) { navigate('#home'); return; }
    const ev = json.event;
    const sch = (json.schedules || []).find((s) => s.id_jadwal === Number(jadwalId));
    if (!sch) { navigate('#event/' + eventId); return; }

    let selectedTier = sch.tickets.find((tk) => tk.stok > 0) || null;
    let qty = selectedTier ? 1 : 0;

    function paint() {
      view.innerHTML = `
        <header class="sub-topbar">
          <button type="button" class="nav-icon-btn" id="tkBack" aria-label="Kembali">${SVG.back}</button>
          <h1>Ticket Schedule</h1>
          <div class="spacer-34"></div>
        </header>
        <div class="detail-body">
          <img src="assets/img/seatmap.jpg" alt="Venue Seat Map" class="seatmap-img">

          <div class="venue-header-block">
            <h2>${esc(sch.kota)}</h2>
            <div class="sub-it">${esc(sch.nama_venue)}</div>
            <div class="sub-dt">${esc(fmtDateWeekday(sch.tgl_event))}</div>
          </div>

          <div style="display:flex;flex-direction:column;gap:8px" id="tierList">
            ${sch.tickets.map((tk) => {
              const isSel = selectedTier && selectedTier.id_kategori_tiket === tk.id_kategori_tiket;
              const stCls = tk.sold_out ? 'danger' : (tk.is_low_stock ? 'warn' : 'ok');
              const stTxt = tk.sold_out ? 'Habis' : (tk.is_low_stock ? `Sisa ${tk.stok} Kursi` : 'Tersedia');
              return `
                <div class="tier-item ${isSel ? 'selected' : ''} ${tk.sold_out ? 'sold-out' : ''}" data-tid="${tk.id_kategori_tiket}" tabindex="0" role="button">
                  <div class="tier-left">
                    <span class="tier-name">${esc(tk.nama_kategori)}</span>
                    ${tk.is_low_stock && !tk.sold_out ? `<span class="promo-tag">Limited</span>` : ''}
                  </div>
                  <div class="tier-right">
                    <span class="tier-price">${rp(tk.harga_satuan)}</span>
                    <span class="tier-status ${stCls}">${stTxt}</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          ${selectedTier && !selectedTier.sold_out ? `
            <div class="qty-bar">
              <div>
                <strong style="font-size:13px">${esc(selectedTier.nama_kategori)}</strong>
                <div style="font-size:11.5px;color:var(--muted)">Subtotal: ${rp(selectedTier.harga_satuan * qty)}</div>
              </div>
              <div class="stepper">
                <button type="button" id="qtyMinus" aria-label="Kurangi jumlah" ${qty <= 1 ? 'disabled' : ''}>−</button>
                <span>${qty}</span>
                <button type="button" id="qtyPlus" aria-label="Tambah jumlah" ${qty >= Math.min(5, selectedTier.stok) ? 'disabled' : ''}>+</button>
              </div>
            </div>
          ` : ''}
        </div>

        <div class="sticky-bar" style="margin-top:auto">
          <button type="button" class="btn-primary btn-block" id="tkNext" ${!selectedTier || qty < 1 ? 'disabled' : ''}>CONTINUE</button>
        </div>
      `;

      document.getElementById('tkBack').onclick = () => navigate('#event/' + eventId);
      document.querySelectorAll('[data-tid]').forEach((row) => {
        row.onclick = () => {
          const tk = sch.tickets.find((x) => x.id_kategori_tiket === Number(row.dataset.tid));
          if (!tk || tk.sold_out) return;
          selectedTier = tk;
          qty = 1;
          paint();
        };
      });
      const minus = document.getElementById('qtyMinus');
      const plus = document.getElementById('qtyPlus');
      if (minus) minus.onclick = () => { if (qty > 1) { qty--; paint(); } };
      if (plus) plus.onclick = () => { if (qty < Math.min(5, selectedTier.stok)) { qty++; paint(); } };

      document.getElementById('tkNext').onclick = async () => {
        await ensureProfileLoaded();
        await ensurePaymentMethodsLoaded();
        const defMethod = state.methods[0] || { id_metode: 1, nama_metode: 'QRIS' };
        state.booking = {
          event: ev,
          schedule: sch,
          tier: selectedTier,
          qty,
          useProtection: true,
          agreed: false,
          idMetode: defMethod.id_metode,
          methodName: defMethod.nama_metode,
          attendees: Array.from({ length: qty }, (_, idx) => {
            if (idx === 0 && state.user) {
              return {
                nama_pemegang: state.user.nama_lengkap || '',
                email: state.user.email || '',
                no_hp: state.user.no_hp || '',
                nik: '',
              };
            }
            return { nama_pemegang: '', email: '', no_hp: '', nik: '' };
          }),
        };
        navigate('#reservation');
      };
    }
    paint();
  }

  /* ==================== VIEW 6: TICKET RESERVATION (EXACT FIGMA) ==================== */
  async function renderReservation() {
    setNavVisible(false);
    const bk = state.booking;
    if (!bk) { navigate('#home'); return; }
    await ensureProfileLoaded();

    function totals() {
      const subtotal = bk.tier.harga_satuan * bk.qty;
      const tax = Math.round(subtotal * 0.10);
      const service = 0;
      const protection = bk.useProtection ? 10000 * bk.qty : 0;
      return { subtotal, tax, service, protection, grand: subtotal + tax + service + protection };
    }

    function openPersonSheet(idx) {
      const p = bk.attendees[idx];
      openModal(`
        <div class="modal-head">
          <h3>Adult (${idx + 1})</h3>
          <button type="button" class="nav-icon-btn" id="closeP" aria-label="Tutup">✕</button>
        </div>
        ${idx === 0 && state.user ? `<button type="button" class="sec-link" id="fillMeBtn" style="margin-bottom:12px;padding:0">Auto-fill from my account</button>` : ''}
        <form id="personForm">
          <div class="form-group">
            <label for="pNama">Full Name</label>
            <input class="input-ctrl" id="pNama" required value="${esc(p.nama_pemegang)}" placeholder="Your full name">
          </div>
          <div class="form-group">
            <label for="pEmail">Email</label>
            <input class="input-ctrl" id="pEmail" type="email" required value="${esc(p.email)}" placeholder="Your email">
          </div>
          <div class="form-group">
            <label for="pHp">Phone Number</label>
            <input class="input-ctrl" id="pHp" required value="${esc(p.no_hp)}" placeholder="Your phone number">
          </div>
          <div class="form-group">
            <label for="pNik">National Identity Number/ID</label>
            <input class="input-ctrl" id="pNik" required maxlength="16" inputmode="numeric" value="${esc(p.nik)}" placeholder="16 digit National Identity Number">
          </div>
          <button type="submit" class="btn-primary btn-block" style="margin-top:6px">SAVE</button>
        </form>
      `);
      document.getElementById('closeP').onclick = closeModal;
      const fillBtn = document.getElementById('fillMeBtn');
      if (fillBtn) {
        fillBtn.onclick = () => {
          document.getElementById('pNama').value = state.user.nama_lengkap || '';
          document.getElementById('pEmail').value = state.user.email || '';
          document.getElementById('pHp').value = state.user.no_hp || '';
        };
      }
      document.getElementById('personForm').onsubmit = (e) => {
        e.preventDefault();
        const nama = document.getElementById('pNama').value.trim();
        const email = document.getElementById('pEmail').value.trim();
        const hp = document.getElementById('pHp').value.trim();
        const nik = document.getElementById('pNik').value.replace(/\D/g, '');
        if (nik.length !== 16) { showToast('NIK wajib 16 digit angka', 'err'); return; }
        bk.attendees[idx] = { nama_pemegang: nama, email, no_hp: hp, nik };
        closeModal();
        paint();
      };
    }

    function paint() {
      const { subtotal, tax, service, protection, grand } = totals();
      const allComplete = bk.attendees.every((a) => a.nama_pemegang && a.email && a.no_hp && a.nik.length === 16);

      view.innerHTML = `
        <header class="sub-topbar">
          <button type="button" class="nav-icon-btn" id="resBack" aria-label="Kembali">${SVG.back}</button>
          <h1>Ticket Reservation</h1>
          <div class="spacer-34"></div>
        </header>
        <div class="detail-body">
          <div class="thin-card">
            <div style="font-size:15.5px;font-weight:600">${esc(bk.schedule.kota)}</div>
            <div style="font-size:11.5px;font-style:italic;color:var(--muted);margin-top:2px">${esc(bk.schedule.nama_venue)}</div>
            <div style="font-size:11.5px;color:#555966;margin-top:10px">${esc(fmtDateWeekday(bk.schedule.tgl_event))}</div>
            <div style="font-size:11px;color:var(--muted);margin-top:2px">${esc(bk.tier.nama_kategori)} • ${esc(fmtTime(bk.schedule.jam_mulai, bk.schedule.jam_selesai))}</div>
          </div>

          <div class="section-label">Order Details</div>
          <div class="thin-card">
            <div class="order-head-row">
              <strong>${esc(bk.event.nama_event)}</strong>
              <span class="tier-badge-orange">${esc(bk.tier.nama_kategori)}</span>
            </div>
            <div class="price-line dashed-line">
              <span>Dewasa</span>
              <span style="color:var(--muted-light)">×${bk.qty}</span>
              <strong>${rp(subtotal)}</strong>
            </div>
            <div class="price-line">
              <span>Local Tax <button type="button" class="info-dot-btn" data-tip="Tax charged in accordance with local government regulations.">ⓘ</button></span>
              <strong>${rp(tax)}</strong>
            </div>
            <div class="price-line">
              <span>Service Fee <button type="button" class="info-dot-btn" data-tip="Platform operations and transaction processing fee.">ⓘ</button></span>
              <strong>${rp(service)}</strong>
            </div>
            <div class="price-line">
              <label style="display:flex;align-items:center;gap:6px;cursor:pointer">
                <input type="checkbox" id="protChk" ${bk.useProtection ? 'checked' : ''} style="accent-color:var(--purple)">
                <span>Ticket Purchase Protection</span>
                <button type="button" class="info-dot-btn" data-tip="Optional protection coverage for eligible ticket purchases.">ⓘ</button>
              </label>
              <strong>${rp(protection)}</strong>
            </div>
            <div class="grand-total-box">
              <span>Grand Total</span>
              <span>${rp(grand)}</span>
            </div>
          </div>

          <div class="section-label">Person Details</div>
          <div>
            ${bk.attendees.map((a, idx) => {
              const done = a.nama_pemegang && a.email && a.no_hp && a.nik.length === 16;
              return `
                <div class="person-card" data-pidx="${idx}" tabindex="0" role="button">
                  <div>
                    <strong>${done ? esc(a.nama_pemegang.toUpperCase()) : `Adult (${idx + 1})`}</strong>
                    <div class="p-sub">${done ? `ID - ${esc(a.nik)}` : 'Tap to enter attendee identity'}</div>
                  </div>
                  ${SVG.edit}
                </div>
              `;
            }).join('')}
          </div>

          <label class="check-row" style="margin-top:4px">
            <input type="checkbox" id="agreeChk" ${bk.agreed ? 'checked' : ''}>
            <span>I have read and agree to the <span style="color:var(--purple)">terms and conditions</span> for purchasing tickets</span>
          </label>
        </div>

        <div class="sticky-bar" style="margin-top:auto">
          <button type="button" class="btn-primary btn-block" id="bookingSubmit" ${allComplete && bk.agreed ? '' : 'disabled'}>BOOKING</button>
        </div>
      `;

      document.getElementById('resBack').onclick = () => navigate(`#tickets/${bk.event.id_event}/${bk.schedule.id_jadwal}`);
      document.getElementById('protChk').onchange = (e) => { bk.useProtection = e.target.checked; paint(); };
      document.getElementById('agreeChk').onchange = (e) => { bk.agreed = e.target.checked; document.getElementById('bookingSubmit').disabled = !(allComplete && bk.agreed); };
      document.querySelectorAll('[data-pidx]').forEach((el) => {
        el.onclick = () => openPersonSheet(Number(el.dataset.pidx));
      });
      document.querySelectorAll('[data-tip]').forEach((btn) => {
        btn.onclick = (e) => { e.stopPropagation(); showToast('Info', btn.dataset.tip, 'info'); };
      });

      document.getElementById('bookingSubmit').onclick = async () => {
        const submitBtn = document.getElementById('bookingSubmit');
        submitBtn.disabled = true;
        submitBtn.textContent = 'PROCESSING...';
        try {
          const { json } = await apiPost('api/orders.php', {
            id_kategori_tiket: bk.tier.id_kategori_tiket,
            quantity: bk.qty,
            id_metode: bk.idMetode,
            use_protection: bk.useProtection,
            penonton: bk.attendees,
          });
          if (!json.success) {
            showToast(json.message || 'Gagal booking', 'err');
            submitBtn.disabled = false;
            submitBtn.textContent = 'BOOKING';
            return;
          }
          state.booking = null;
          navigate('#payment/' + json.kode_pesan);
        } catch (err) {
          showToast('Gagal membuat pesanan', 'err');
          submitBtn.disabled = false;
          submitBtn.textContent = 'BOOKING';
        }
      };
    }
    paint();
  }

  /* ==================== VIEW 7: PAYMENT & PAYMENT METHOD ==================== */
  async function renderPaymentScreen(kodePesan) {
    setNavVisible(false);
    await ensurePaymentMethodsLoaded();
    const { json } = await apiGet(`api/orders.php?kode_pesan=${encodeURIComponent(kodePesan)}`);
    if (!json.success) { showToast('Pesanan tidak ditemukan', 'err'); navigate('#my-ticket'); return; }
    const ord = json.order;
    if (ord.status === 'lunas') { navigate('#ticket-detail/' + kodePesan); return; }

    let showSteps = false;
    function paint() {
      const badge = pmBadgeInfo(ord.nama_metode);
      view.innerHTML = `
        <header class="sub-topbar">
          <button type="button" class="nav-icon-btn" id="payBack" aria-label="Kembali">${SVG.back}</button>
          <h1>Payment</h1>
          <div class="spacer-34"></div>
        </header>
        <div class="detail-body">
          <div class="thin-card" style="display:flex;justify-content:space-between;align-items:center">
            <div class="pm-left">
              <span class="pm-logo ${badge.cls}">${esc(badge.text)}</span>
              <span class="pm-name">${esc(ord.nama_metode)}</span>
            </div>
            <button type="button" class="change-pill" id="changeMethodBtn">Change</button>
          </div>

          <div class="thin-card">
            <div style="font-size:15.5px;font-weight:600">${esc(ord.kota)}</div>
            <div style="font-size:11.5px;font-style:italic;color:var(--muted);margin-top:2px">${esc(ord.nama_venue)}</div>
            <div style="font-size:11.5px;color:#555966;margin-top:10px">${esc(fmtDateWeekday(ord.tgl_event))}</div>
            <div style="font-size:11px;color:var(--muted);margin-top:2px">${esc(ord.nama_tiket)} • ${esc(fmtTime(ord.jam_mulai, ord.jam_selesai))}</div>
          </div>

          <div class="section-label">Order Details</div>
          <div class="thin-card">
            <div class="order-head-row">
              <strong>${esc(ord.nama_event)}</strong>
              <span class="tier-badge-orange">${esc(ord.nama_tiket)}</span>
            </div>
            <div class="price-line dashed-line">
              <span>Dewasa</span>
              <span style="color:var(--muted-light)">×${ord.quantity}</span>
              <strong>${rp(ord.subtotal)}</strong>
            </div>
            <div class="price-line"><span>Local Tax</span><strong>${rp(ord.pajak_lokal)}</strong></div>
            <div class="price-line"><span>Service Fee</span><strong>${rp(ord.biaya_layanan)}</strong></div>
            <div class="price-line"><span>Ticket Purchase Protection</span><strong>${rp(ord.proteksi)}</strong></div>
            <div class="grand-total-box"><span>Grand Total</span><span>${rp(ord.total)}</span></div>
          </div>

          <div>
            <button type="button" class="accordion-btn" id="toggleStepsBtn" aria-expanded="${showSteps ? 'true' : 'false'}">
              <span>See Payment Procedures</span>
              ${showSteps ? SVG.chevDown : SVG.chevRight}
            </button>
            ${showSteps ? `
              <div class="thin-card" style="margin-top:8px;font-size:12px;line-height:1.65;color:#555966">
                <strong style="color:var(--text)">Payment via ${esc(ord.nama_metode)}</strong>
                <ol style="margin:6px 0 0;padding-left:18px">
                  <li>Tap <strong>PAY WITH ${esc(ord.nama_metode)}</strong> below.</li>
                  <li>You will see the QR Code for payment using ${esc(ord.nama_metode)}.</li>
                  <li>Tap <strong>Download QRIS</strong> to save the QR Code if paying on the same device.</li>
                  <li>Open your e-wallet / mobile banking app and complete payment before the timer ends.</li>
                </ol>
              </div>
            ` : ''}
          </div>
        </div>

        <div class="sticky-bar" style="margin-top:auto">
          <button type="button" class="btn-primary btn-block" id="payNowBtn">PAY WITH ${esc(ord.nama_metode.toUpperCase())}</button>
        </div>
      `;
      document.getElementById('payBack').onclick = () => navigate('#my-ticket');
      document.getElementById('changeMethodBtn').onclick = () => navigate('#payment-method/' + kodePesan);
      document.getElementById('toggleStepsBtn').onclick = () => { showSteps = !showSteps; paint(); };
      document.getElementById('payNowBtn').onclick = () => navigate('#qris/' + kodePesan);
    }
    paint();
  }

  async function renderPaymentMethodPicker(kodeOrPrem) {
    setNavVisible(false);
    await ensurePaymentMethodsLoaded();
    const isPrem = kodeOrPrem === 'premium';
    let currentId = isPrem ? (state.pendingPremiumOrder ? state.pendingPremiumOrder.idMetode : 1) : 1;
    let totalAmount = isPrem ? 500000 : 0;
    if (!isPrem) {
      const { json } = await apiGet(`api/orders.php?kode_pesan=${encodeURIComponent(kodeOrPrem)}`);
      if (json.success && json.order) {
        currentId = json.order.id_metode;
        totalAmount = json.order.total;
      }
    }

    const groups = Object.keys(state.groupedMethods);
    view.innerHTML = `
      <header class="sub-topbar">
        <button type="button" class="nav-icon-btn" id="pmBack" aria-label="Kembali">${SVG.back}</button>
        <h1>Payment Method</h1>
        <div class="spacer-34"></div>
      </header>
      <div class="detail-body">
        ${groups.map((grp) => `
          <div>
            <div class="pm-group-title">${esc(grp)}</div>
            ${state.groupedMethods[grp].map((m) => {
              const b = pmBadgeInfo(m.nama_metode);
              return `
                <div class="pm-row ${m.id_metode === currentId ? 'selected' : ''}" data-mid="${m.id_metode}" data-mname="${esc(m.nama_metode)}" tabindex="0" role="button">
                  <div class="pm-left">
                    <span class="pm-logo ${b.cls}">${esc(b.text)}</span>
                    <span class="pm-name">${esc(m.nama_metode)}</span>
                  </div>
                  ${SVG.chevRight}
                </div>
              `;
            }).join('')}
          </div>
        `).join('')}
      </div>
      <div class="sticky-bar split" style="margin-top:auto">
        <span style="font-size:13.5px;font-weight:600;color:var(--muted)">Grand Total</span>
        <strong style="font-size:16px;color:var(--text)">${rp(totalAmount)}</strong>
      </div>
    `;
    document.getElementById('pmBack').onclick = () => navigate(isPrem ? '#premium' : '#payment/' + kodeOrPrem);
    document.querySelectorAll('[data-mid]').forEach((el) => {
      el.onclick = async () => {
        const mid = Number(el.dataset.mid);
        const mname = el.dataset.mname;
        if (isPrem) {
          state.pendingPremiumOrder = { idMetode: mid, methodName: mname, price: 500000 };
          navigate('#qris/premium');
          return;
        }
        const { json } = await apiPost('api/payment.php', { action: 'change_method', kode_pesan: kodeOrPrem, id_metode: mid });
        if (json.success) {
          showToast('Payment Method Updated', mname);
          navigate('#payment/' + kodeOrPrem);
        } else {
          showToast(json.message || 'Gagal mengganti metode', 'err');
        }
      };
    });
  }

  /* ==================== VIEW 8: QRIS CODE (EXACT FIGMA) ==================== */
  async function renderQris(kodeOrPrem) {
    setNavVisible(false);
    clearTimers();
    const isPrem = kodeOrPrem === 'premium';

    if (isPrem) {
      const prem = state.pendingPremiumOrder || { idMetode: 1, methodName: 'QRIS', price: 500000 };
      const qrText = `ARTHUB-PREMIUM-${boot.userId}-${prem.methodName}-500000`;
      view.innerHTML = `
        <header class="sub-topbar">
          <button type="button" class="nav-icon-btn" id="qrBack" aria-label="Kembali">${SVG.back}</button>
          <h1>QRIS Code</h1>
          <div class="spacer-34"></div>
        </header>
        <div class="qris-screen">
          ${wordmarkHtml()}
          <div class="qris-ev-title">Premium Member Of ArtHub</div>
          <div class="qris-ev-venue">2 Months • ${esc(prem.methodName)}</div>
          <div class="qris-amount">${rp(500000)}</div>
          <div class="qris-brand-badge">QRIS</div>
          <div class="qr-box-clean">${window.ArtHubQR.renderQrSvg(qrText, 224)}</div>
          <div class="countdown-peach">
            <span>Sisa Waktu Pelunasan</span>
            <span id="qrTimer">01:59:59</span>
          </div>
          <button type="button" class="btn-primary btn-block" id="dlQrBtn">DOWNLOAD QRIS</button>
          <button type="button" class="btn-ghost-subtle btn-block" style="margin-top:10px" id="confirmPremBtn">Confirm Payment (Demo)</button>
        </div>
      `;
      document.getElementById('qrBack').onclick = () => navigate('#premium');
      document.getElementById('dlQrBtn').onclick = () => {
        window.ArtHubQR.downloadQrPng(qrText, 'arthub-premium-qris.png');
        showToast('DOWNLOAD SUCCESS', 'Your QRIS has been downloaded successfully');
      };
      document.getElementById('confirmPremBtn').onclick = async () => {
        const { json } = await apiPost('api/extras.php', { action: 'upgrade_premium', method: prem.methodName });
        if (json.success) {
          state.isPremium = true;
          showToast('Pembayaran Berhasil', 'Thank You for Joining the ArtHub Members');
          navigate('#home');
        }
      };
      return;
    }

    const { json } = await apiGet(`api/orders.php?kode_pesan=${encodeURIComponent(kodeOrPrem)}`);
    if (!json.success) { navigate('#my-ticket'); return; }
    const ord = json.order;
    if (ord.status === 'lunas') { navigate('#ticket-detail/' + kodeOrPrem); return; }

    const qrPayload = `ARTHUB|${ord.kode_pesan}|${ord.nama_metode}|${Math.round(ord.total)}`;
    view.innerHTML = `
      <header class="sub-topbar">
        <button type="button" class="nav-icon-btn" id="qrBack" aria-label="Kembali">${SVG.back}</button>
        <h1>QRIS Code</h1>
        <div class="spacer-34"></div>
      </header>
      <div class="qris-screen">
        ${wordmarkHtml()}
        <div class="qris-ev-title">${esc(ord.nama_event)}</div>
        <div class="qris-ev-venue">${esc(ord.nama_venue)}</div>
        <div class="qris-amount">${rp(ord.total)}</div>
        <div class="qris-brand-badge">${esc(ord.nama_metode.toUpperCase())}</div>
        <div class="qr-box-clean">${window.ArtHubQR.renderQrSvg(qrPayload, 224)}</div>
        <div class="countdown-peach">
          <span>Sisa Waktu Pelunasan</span>
          <span id="qrTimer">--:--:--</span>
        </div>
        <button type="button" class="btn-primary btn-block" id="dlQrBtn">DOWNLOAD QRIS</button>
        <button type="button" class="btn-ghost-subtle btn-block" style="margin-top:10px" id="simPayBtn">Confirm Payment (Demo)</button>
        <button type="button" class="btn-danger-text" style="margin-top:6px" id="cancelPayBtn">Cancel Order</button>
      </div>
    `;

    const deadline = new Date(ord.batas_bayar.replace(' ', 'T')).getTime();
    function updateCountdown() {
      const diff = Math.max(0, Math.floor((deadline - Date.now()) / 1000));
      const h = String(Math.floor(diff / 3600)).padStart(2, '0');
      const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
      const s = String(diff % 60).padStart(2, '0');
      const el = document.getElementById('qrTimer');
      if (el) el.textContent = diff > 0 ? `${h}:${m}:${s}` : '00:00:00';
    }
    updateCountdown();
    state.activeTimers.push(setInterval(updateCountdown, 1000));

    document.getElementById('qrBack').onclick = () => navigate('#payment/' + kodeOrPrem);
    document.getElementById('dlQrBtn').onclick = () => {
      window.ArtHubQR.downloadQrPng(qrPayload, `QRIS-${ord.kode_pesan}.png`);
      showToast('DOWNLOAD SUCCESS', 'Your QRIS has been downloaded successfully');
    };
    document.getElementById('simPayBtn').onclick = async () => {
      const { json: res } = await apiPost('api/payment.php', { action: 'confirm', kode_pesan: kodeOrPrem });
      if (!res.success) { showToast(res.message || 'Gagal konfirmasi', 'err'); return; }
      showToast('Pembayaran Berhasil', 'See Your Ticket On My Ticket Page');
      navigate('#home');
    };
    document.getElementById('cancelPayBtn').onclick = async () => {
      const { json: res } = await apiPost('api/payment.php', { action: 'cancel', kode_pesan: kodeOrPrem });
      if (res.success) {
        showToast('Order Cancelled', res.message, 'info');
        navigate('#my-ticket');
      } else {
        showToast(res.message || 'Gagal membatalkan', 'err');
      }
    };
  }

  /* ==================== VIEW 9: MY TICKET, TICKET DETAILS, E-TICKET (EXACT FIGMA) ==================== */
  async function renderMyTicket() {
    setNavVisible(true, 'my-ticket');
    clearTimers();
    const { json } = await apiGet('api/orders.php');
    state.orders = json.orders || [];

    const waiting = state.orders.filter((o) => o.status === 'menunggu_pembayaran');
    const paidOrPast = state.orders.filter((o) => o.status !== 'menunggu_pembayaran');
    const todayStr = new Date().toISOString().slice(0, 10);

    function isActiveOrder(o) {
      if (o.status !== 'lunas') return false;
      const allUsed = o.tickets.length > 0 && o.tickets.every((tk) => tk.status === 'digunakan');
      if (allUsed) return false;
      if (o.tgl_event && o.tgl_event < todayStr) return false;
      return true;
    }

    function paint() {
      const list = paidOrPast.filter((o) => {
        if (state.ticketTab === 'active' && !isActiveOrder(o)) return false;
        if (state.ticketTab === 'past' && isActiveOrder(o)) return false;
        const c = (o.kategori_event || '').toLowerCase();
        if (state.ticketCat === 'music' && !c.includes('music') && !c.includes('orchestra')) return false;
        if (state.ticketCat === 'theater' && !c.includes('theater')) return false;
        if (state.ticketCat === 'art' && !c.includes('art') && !c.includes('exhibition')) return false;
        return true;
      });

      const firstWait = waiting[0] || null;
      view.innerHTML = `
        <header class="sub-topbar">
          <div class="spacer-34"></div>
          <h1>Ticket</h1>
          <div class="spacer-34"></div>
        </header>

        <section class="ticket-wave-banner">
          <h2>${esc(t('my_ticket'))}</h2>
          <p>Access your active event passes, check booking status, and view e-tickets easily.</p>

          ${firstWait ? `
            <div class="waiting-wrap">
              <div class="waiting-head">
                <span>${esc(t('waiting_pay'))}</span>
                <span>${waiting.length > 1 ? `${waiting.length} Orders` : ''}</span>
              </div>
              <article class="waiting-card" data-pay-kode="${esc(firstWait.kode_pesan)}" tabindex="0" role="button">
                <div class="waiting-top">
                  <span>Confirmation Number</span>
                  <strong>${esc(firstWait.kode_pesan)}</strong>
                </div>
                <div class="waiting-timer">
                  <span>Period Payment Time</span>
                  <span>Complete Now</span>
                </div>
                <div class="waiting-mid">
                  <div>
                    <h4>${esc(firstWait.nama_event)}</h4>
                    <div class="sub">${esc(firstWait.nama_venue)}</div>
                  </div>
                  ${wordmarkHtml('sm', 'left')}
                </div>
                <div class="waiting-foot">
                  ${esc(fmtDateWeekday(firstWait.tgl_event))} • ${esc(firstWait.nama_tiket)} (${firstWait.quantity}x)
                </div>
              </article>
            </div>
          ` : ''}
        </section>

        <section class="sec" style="padding-top:14px">
          <div class="chip-row" id="tkCatChips">
            <button type="button" class="chip ${state.ticketCat === 'all' ? 'active' : ''}" data-tc="all">All</button>
            <button type="button" class="chip ${state.ticketCat === 'theater' ? 'active' : ''}" data-tc="theater">Theater</button>
            <button type="button" class="chip ${state.ticketCat === 'music' ? 'active' : ''}" data-tc="music">Music</button>
            <button type="button" class="chip ${state.ticketCat === 'art' ? 'active' : ''}" data-tc="art">Art</button>
          </div>

          <button type="button" class="btn-primary btn-block" id="checkAddBtn" style="margin-top:12px">CHECK & ADD TICKETS</button>

          <div class="underline-tabs" role="tablist">
            <button type="button" class="u-tab ${state.ticketTab === 'active' ? 'active' : ''}" data-tt="active" role="tab" aria-selected="${state.ticketTab === 'active'}">${esc(t('active'))}</button>
            <button type="button" class="u-tab ${state.ticketTab === 'past' ? 'active' : ''}" data-tt="past" role="tab" aria-selected="${state.ticketTab === 'past'}">${esc(t('past'))}</button>
          </div>
        </section>

        <section class="sec" style="padding-bottom:24px">
          <div style="display:flex;flex-direction:column;gap:12px">
            ${list.map((o) => `
              <article class="my-ticket-card" data-ord-kode="${esc(o.kode_pesan)}" tabindex="0" role="button">
                <div class="mt-top">
                  <span>Confirmation Number</span>
                  <strong>${esc(o.kode_pesan)}</strong>
                </div>
                <div class="mt-mid">
                  <img src="${esc(o.poster_src)}" alt="${esc(o.nama_event)}">
                  <h4>${esc(o.nama_event)}</h4>
                </div>
                <div class="mt-foot">
                  <div>
                    <strong>${esc(o.kota)}</strong>
                    <span>${esc(o.nama_venue)}</span>
                  </div>
                  <div style="text-align:right">
                    <strong>${esc(fmtDateFull(o.tgl_event))}</strong>
                    <span>${esc(o.nama_tiket)} (${o.quantity}x)</span>
                  </div>
                </div>
              </article>
            `).join('') || `<div class="empty-box">No tickets in ${esc(state.ticketTab)} tab yet.</div>`}
          </div>
        </section>
      `;

      document.querySelectorAll('[data-pay-kode]').forEach((el) => {
        el.onclick = () => navigate('#qris/' + el.dataset.payKode);
      });
      document.getElementById('checkAddBtn').onclick = () => navigate('#home');
      document.querySelectorAll('[data-tc]').forEach((b) => {
        b.onclick = () => { state.ticketCat = b.dataset.tc; paint(); };
      });
      document.querySelectorAll('[data-tt]').forEach((b) => {
        b.onclick = () => { state.ticketTab = b.dataset.tt; paint(); };
      });
      document.querySelectorAll('[data-ord-kode]').forEach((el) => {
        el.onclick = () => navigate('#ticket-detail/' + el.dataset.ordKode);
      });
    }
    paint();
  }

  async function renderTicketDetail(kodePesan) {
    setNavVisible(false);
    const { json } = await apiGet(`api/orders.php?kode_pesan=${encodeURIComponent(kodePesan)}`);
    if (!json.success) { navigate('#my-ticket'); return; }
    const o = json.order;
    let showPrice = true;

    function paint() {
      view.innerHTML = `
        <header class="sub-topbar">
          <button type="button" class="nav-icon-btn" id="tdBack" aria-label="Kembali">${SVG.back}</button>
          <h1>Ticket Details</h1>
          <div class="spacer-34"></div>
        </header>
        <div class="detail-body">
          <div class="td-header">
            ${wordmarkHtml('sm', 'left')}
            <div class="td-conf">
              <span>Confirmation Number</span>
              <strong>${esc(o.kode_pesan)}</strong>
            </div>
          </div>

          <div class="barcode-box">${buildBarcodeSvg(o.kode_pesan)}</div>

          <div>
            <strong style="font-size:13.5px;display:block">${esc(o.nama_event)}</strong>
            <div style="font-size:12px;color:var(--muted);margin-top:2px">${esc(o.nama_venue)}, ${esc(o.kota)}</div>
            <div style="font-size:11.5px;color:#555966;margin-top:8px">${esc(fmtDateWeekday(o.tgl_event))} • ${esc(fmtTime(o.jam_mulai, o.jam_selesai))}</div>
            <div style="font-size:11px;color:var(--muted);margin-top:2px">${esc(o.nama_tiket)} (${o.quantity}x)</div>
          </div>

          <div class="dashed-sep"></div>

          <div>
            ${o.tickets.map((tk, i) => `
              <div style="margin-bottom:10px">
                <span style="display:block;font-size:10.5px;color:var(--muted)">Person ${i + 1}</span>
                <strong style="font-size:13px">${esc(tk.nama_pemegang.toUpperCase())}</strong>
                <div style="font-size:11px;color:var(--muted)">ID - ${esc(tk.nik)} • ${esc(tk.kode_tiket)}</div>
              </div>
            `).join('')}
          </div>

          <div class="dashed-sep" style="margin:6px 0"></div>

          <div>
            <button type="button" class="accordion-btn" id="tdPriceToggle" style="border:0;padding:6px 0">
              <strong style="font-size:13px">Price Details</strong>
              ${showPrice ? SVG.chevDown : SVG.chevRight}
            </button>
            ${showPrice ? `
              <div style="padding-top:6px">
                <div class="price-line"><span>Tickets (${o.quantity}x ${esc(o.nama_tiket)})</span><strong>${rp(o.subtotal)}</strong></div>
                <div class="price-line"><span>Local Tax</span><strong>${rp(o.pajak_lokal)}</strong></div>
                <div class="price-line"><span>Service Fee</span><strong>${rp(o.biaya_layanan)}</strong></div>
                <div class="price-line"><span>Ticket Purchase Protection</span><strong>${rp(o.proteksi)}</strong></div>
                <div class="price-line" style="font-size:15px;font-weight:700;color:var(--text);padding-top:10px">
                  <span>Grand Total</span><span>${rp(o.total)}</span>
                </div>
              </div>
            ` : ''}
          </div>

          ${o.status === 'lunas' ? `
            <button type="button" class="btn-primary btn-block" id="viewEticketBtn" style="margin-top:8px">PRINT E-TICKET</button>
            <button type="button" class="btn-outline btn-block" id="addMoreTicketBtn">ADD TICKET</button>
          ` : `
            <button type="button" class="btn-primary btn-block" id="payWaitingBtn" style="margin-top:8px">COMPLETE PAYMENT</button>
          `}

          <div class="peach-note">
            ${SVG.infoCircle}
            <span>E-Ticket passes are available 2 hours before the event gate opens and tickets have been paid in full.</span>
          </div>
        </div>
      `;
      document.getElementById('tdBack').onclick = () => navigate('#my-ticket');
      document.getElementById('tdPriceToggle').onclick = () => { showPrice = !showPrice; paint(); };
      const ve = document.getElementById('viewEticketBtn');
      if (ve) ve.onclick = () => navigate('#eticket/' + kodePesan);
      const am = document.getElementById('addMoreTicketBtn');
      if (am) am.onclick = () => navigate('#home');
      const pw = document.getElementById('payWaitingBtn');
      if (pw) pw.onclick = () => navigate('#qris/' + kodePesan);
    }
    paint();
  }

  async function renderETicket(kodePesan) {
    setNavVisible(false);
    const { json } = await apiGet(`api/orders.php?kode_pesan=${encodeURIComponent(kodePesan)}`);
    if (!json.success || json.order.status !== 'lunas') { navigate('#my-ticket'); return; }
    const o = json.order;

    view.innerHTML = `
      <header class="sub-topbar no-print">
        <button type="button" class="nav-icon-btn" id="etBack" aria-label="Kembali">${SVG.back}</button>
        <h1>E-TICKET</h1>
        <div class="spacer-34"></div>
      </header>
      <div class="detail-body">
        ${o.tickets.map((tk, i) => `
          <article class="thin-card" style="padding:18px;margin-bottom:6px">
            <div class="td-header">
              ${wordmarkHtml('sm', 'left')}
              <div class="td-conf">
                <span>Confirmation Number</span>
                <strong>${esc(o.kode_pesan)}</strong>
              </div>
            </div>

            <div>
              <strong style="font-size:13.5px;display:block">${esc(o.nama_event)}</strong>
              <div style="font-size:11.5px;color:var(--muted);margin-top:2px">${esc(o.nama_venue)}</div>
              <div style="font-size:11.5px;color:#555966;margin-top:8px">${esc(fmtDateWeekday(o.tgl_event))} • ${esc(fmtTime(o.jam_mulai, o.jam_selesai))}</div>
              <div style="font-size:11px;color:var(--muted);margin-top:2px">${esc(o.nama_tiket)} • ${esc(statusHuman(tk.status))}</div>
            </div>

            <div class="dashed-sep"></div>

            <div>
              <span style="display:block;font-size:10.5px;color:var(--muted)">Person ${i + 1}</span>
              <strong style="font-size:13.5px">${esc(tk.nama_pemegang.toUpperCase())}</strong>
              <div style="font-size:11px;color:var(--muted)">ID - ${esc(tk.nik)}</div>
            </div>

            <div class="dashed-sep"></div>

            <div style="text-align:center;padding:8px 0 4px">
              ${window.ArtHubQR.renderQrSvg(tk.kode_tiket, 200)}
              <div style="font-size:12.5px;font-weight:700;letter-spacing:0.6px;margin-top:10px">${esc(tk.kode_tiket)}</div>
              <div style="font-size:12px;color:var(--muted);margin-top:4px">Scan This Code At The Gate</div>
            </div>
          </article>
        `).join('')}

        <button type="button" class="btn-primary btn-block no-print" id="etPrintBtn">PRINT / SAVE PDF E-TICKET</button>
      </div>
    `;
    document.getElementById('etBack').onclick = () => navigate('#ticket-detail/' + kodePesan);
    document.getElementById('etPrintBtn').onclick = () => window.print();
  }

  /* ==================== VIEW 10: BOOKMARK & PREMIUM (EXACT FIGMA) ==================== */
  async function renderBookmark() {
    setNavVisible(true, 'bookmark');
    await ensureProfileLoaded();

    if (!state.isPremium) {
      view.innerHTML = `
        <header class="sub-topbar">
          <div class="spacer-34"></div>
          <h1>${esc(t('bookmark'))}</h1>
          <div class="spacer-34"></div>
        </header>
        <div class="bm-locked">
          ${SVG.bookmarkOff}
          <p>Let's upgrade to premium immediately, to enjoy this feature</p>
          <button type="button" class="btn-primary" id="goUpgradeBtn" style="padding:0 28px">Upgrade Premium</button>
        </div>
      `;
      document.getElementById('goUpgradeBtn').onclick = () => navigate('#premium');
      return;
    }

    const { json } = await apiGet('api/events.php?bookmarked=1');
    const items = json.events || [];
    view.innerHTML = `
      <header class="sub-topbar">
        <div class="spacer-34"></div>
        <h1>${esc(t('bookmark'))}</h1>
        <div class="spacer-34"></div>
      </header>
      <section class="sec" style="padding-bottom:24px">
        <div class="event-rows" id="bmList">
          ${items.map((ev) => eventRowHtml(ev, false)).join('') || `<div class="empty-box">No bookmarked events yet. Tap the bookmark icon on any event detail page to save it here.</div>`}
        </div>
      </section>
    `;
    bindEventRowClicks(document.getElementById('bmList'));
  }

  async function renderPremiumPackages() {
    setNavVisible(true, 'bookmark');
    await ensurePaymentMethodsLoaded();
    view.innerHTML = `
      <header class="sub-topbar">
        <button type="button" class="nav-icon-btn" id="premBack" aria-label="Kembali">${SVG.back}</button>
        <h1>Bookmark</h1>
        <div class="spacer-34"></div>
      </header>

      <div class="prem-collage-hdr" aria-hidden="true">
        <div class="prem-collage-grid">
          <img src="assets/img/coldplay.jpg" alt="">
          <img src="assets/img/sabrina.jpg" alt="">
          <img src="assets/img/collage-1975.jpg" alt="">
          <img src="assets/img/harry.jpg" alt="">
          <img src="assets/img/oasis.jpg" alt="">
          <img src="assets/img/twice.jpg" alt="">
          <img src="assets/img/cyrano.jpg" alt="">
          <img src="assets/img/andersen.jpg" alt="">
        </div>
        <div class="prem-collage-fade"></div>
      </div>

      <div class="detail-body" style="padding-top:4px">
        <h3 style="margin:0 0 8px;font-size:15.5px;font-weight:700">Packages Available</h3>
        <div class="prem-plan-card">
          <h3>Premium Member</h3>
          <div class="prem-plan-price"><strong>Rp 500.000</strong> for 2 months</div>
          <div class="prem-benefit-title">Benefit</div>
          <ul class="prem-benefit-list">
            <li>1 Standard Account</li>
            <li>Get the Bookmark Feature</li>
            <li>Getting Discounts During Specific Events</li>
            <li>Gain Special Access to Certain Events</li>
          </ul>
        </div>
        <button type="button" class="btn-primary btn-block" style="margin-top:8px" id="joinPremBtn">JOIN PREMIUM MEMBER</button>
      </div>
    `;
    document.getElementById('premBack').onclick = () => navigate('#bookmark');
    document.getElementById('joinPremBtn').onclick = () => navigate('#payment-method/premium');
  }

  /* ==================== VIEW 11: SETTINGS & SUB-PAGES (EXACT FIGMA) ==================== */
  async function renderSettings(sub = '') {
    const profileRes = await apiGet('api/profile.php');
    if (profileRes.json.success) {
      state.user = profileRes.json.user;
      state.isPremium = !!profileRes.json.extras.is_premium;
      state.lang = profileRes.json.extras.prefs.language || 'English';
      state.notifications = !!profileRes.json.extras.prefs.notifications;
      applyNavLabels();
    }
    const u = state.user || {};

    if (!sub) {
      setNavVisible(true, 'settings');
      view.innerHTML = `
        <header class="sub-topbar">
          <div class="spacer-34"></div>
          <h1>${esc(t('settings'))}</h1>
          <div class="more-wrap">
            <button type="button" class="nav-icon-btn" id="setMoreBtn" aria-label="Menu tambahan" aria-haspopup="menu">${SVG.more}</button>
            <div class="more-menu" id="setMoreMenu" role="menu" hidden>
              <button type="button" role="menuitem" id="goFeedbackMenu">Send Feedback</button>
              <button type="button" role="menuitem" id="goHelpMenu">Help</button>
            </div>
          </div>
        </header>

        <div class="detail-body" style="padding-top:6px">
          <img src="assets/img/stadium-banner.jpg" alt="ArtHub Stadium" class="settings-banner">

          <div class="settings-group-title" style="margin-top:0">Accounts</div>
          <div class="settings-row" data-sub="account" tabindex="0" role="button">
            <span class="settings-row-left">${SVG.user} Account Details</span>
            ${SVG.chevRight}
          </div>

          <div class="settings-group-title">More</div>
          <div class="settings-row" data-sub="history" tabindex="0" role="button">
            <span class="settings-row-left">${SVG.history} Transaction History</span>
            ${SVG.chevRight}
          </div>
          <div class="settings-row" data-sub="language" tabindex="0" role="button">
            <span class="settings-row-left">${SVG.globe} Language</span>
            ${SVG.chevRight}
          </div>
          <a class="settings-row" href="api/logout.php">
            <span class="settings-row-left">${SVG.logout} Logout</span>
            ${SVG.chevRight}
          </a>
        </div>
      `;
      const moreBtn = document.getElementById('setMoreBtn');
      const moreMenu = document.getElementById('setMoreMenu');
      moreBtn.onclick = (e) => { e.stopPropagation(); moreMenu.hidden = !moreMenu.hidden; };
      document.addEventListener('click', () => { if (moreMenu) moreMenu.hidden = true; }, { once: true });
      document.getElementById('goFeedbackMenu').onclick = () => navigate('#settings/feedback');
      document.getElementById('goHelpMenu').onclick = () => navigate('#settings/help');
      document.querySelectorAll('[data-sub]').forEach((el) => {
        el.onclick = () => navigate('#settings/' + el.dataset.sub);
      });
      return;
    }

    setNavVisible(false);
    if (sub === 'account') {
      view.innerHTML = `
        <header class="sub-topbar">
          <button type="button" class="nav-icon-btn" id="stBack" aria-label="Kembali">${SVG.back}</button>
          <h1>Account Details</h1>
          <div class="spacer-34"></div>
        </header>
        <div class="detail-body">
          <div class="avatar-center-wrap">
            <img src="assets/img/avatar-user.jpg" alt="${esc(u.nama_lengkap)}">
          </div>

          <div class="section-label">Accounts</div>
          <div class="thin-card">
            <div class="acc-field"><span class="k">Full Name</span><span class="v">${esc((u.nama_lengkap || '').toUpperCase())}</span></div>
            <div class="acc-info-grid">
              <div class="acc-field"><span class="k">Gender</span><span class="v">${esc(u.jenis_kelamin || '-')}</span></div>
              <div class="acc-field"><span class="k">Birth</span><span class="v">${esc(fmtDateFull(u.tgl_lahir))}</span></div>
            </div>
            <div class="acc-field"><span class="k">Phone Number</span><span class="v">${esc(u.no_hp)}</span></div>
            <div class="acc-field"><span class="k">Email</span><span class="v">${esc(u.email)}</span></div>
          </div>

          <button type="button" class="btn-primary btn-block" id="goEditAcc">EDIT ACCOUNT</button>

          <div class="section-label" style="margin-top:8px">Password</div>
          <div class="person-card" id="goChPass" tabindex="0" role="button">
            <span style="font-size:13.5px;font-weight:500">Change Your Password</span>
            ${SVG.edit}
          </div>

          <div class="section-label">Notifications</div>
          <div class="thin-card" style="display:flex;justify-content:space-between;align-items:center">
            <span style="font-size:13.5px;font-weight:500">Turn On Notifications</span>
            <label class="ios-switch" aria-label="Turn On Notifications">
              <input type="checkbox" id="notifSwitch" ${state.notifications ? 'checked' : ''}>
              <span class="ios-slider"></span>
            </label>
          </div>
        </div>
      `;
      document.getElementById('stBack').onclick = () => navigate('#settings');
      document.getElementById('goEditAcc').onclick = () => navigate('#settings/edit-account');
      document.getElementById('goChPass').onclick = () => navigate('#settings/change-password');
      document.getElementById('notifSwitch').onchange = async (e) => {
        state.notifications = e.target.checked;
        await apiPost('api/profile.php', { action: 'save_prefs', notifications: state.notifications });
        showToast('Notifications Updated', state.notifications ? 'Notifications turned on' : 'Notifications turned off');
      };
      return;
    }

    if (sub === 'edit-account') {
      const parts = String(u.tgl_lahir || '').split('-');
      const yyyy = parts[0] || '', mm = parts[1] || '', dd = parts[2] || '';
      view.innerHTML = `
        <header class="sub-topbar">
          <button type="button" class="nav-icon-btn" id="eaBack" aria-label="Kembali">${SVG.back}</button>
          <h1>Edit Account</h1>
          <div class="spacer-34"></div>
        </header>
        <div class="detail-body">
          <div class="avatar-center-wrap">
            <img src="assets/img/avatar-user.jpg" alt="${esc(u.nama_lengkap)}">
          </div>
          <div class="section-label">Accounts</div>
          <form id="editAccForm">
            <div class="form-group">
              <input class="input-ctrl" id="eaNama" aria-label="Full Name" required value="${esc(u.nama_lengkap)}" placeholder="Enter your full name">
            </div>
            <div class="form-group dob-grid">
              <input class="input-ctrl" id="eaDd" aria-label="Day" maxlength="2" inputmode="numeric" value="${esc(dd)}" placeholder="DD">
              <input class="input-ctrl" id="eaMm" aria-label="Month" maxlength="2" inputmode="numeric" value="${esc(mm)}" placeholder="MM">
              <input class="input-ctrl" id="eaYy" aria-label="Year" maxlength="4" inputmode="numeric" value="${esc(yyyy)}" placeholder="YYYY">
            </div>
            <div class="form-group">
              <select class="input-ctrl" id="eaJk" aria-label="Gender">
                <option value="">Select gender</option>
                <option value="Laki-laki" ${u.jenis_kelamin === 'Laki-laki' ? 'selected' : ''}>Laki-laki</option>
                <option value="Perempuan" ${u.jenis_kelamin === 'Perempuan' ? 'selected' : ''}>Perempuan</option>
              </select>
            </div>
            <div class="form-group">
              <input class="input-ctrl" id="eaEmail" aria-label="Email" type="email" required value="${esc(u.email)}" placeholder="Enter your email">
            </div>
            <div class="form-group">
              <input class="input-ctrl" id="eaHp" aria-label="Phone Number" required value="${esc(u.no_hp)}" placeholder="Enter your phone number">
            </div>
            <button type="submit" class="btn-primary btn-block" style="margin-top:8px">SAVE</button>
          </form>
        </div>
      `;
      document.getElementById('eaBack').onclick = () => navigate('#settings/account');
      document.getElementById('editAccForm').onsubmit = async (e) => {
        e.preventDefault();
        const d = document.getElementById('eaDd').value.padStart(2, '0');
        const m = document.getElementById('eaMm').value.padStart(2, '0');
        const y = document.getElementById('eaYy').value.trim();
        const tgl = (y.length === 4 && m && d) ? `${y}-${m}-${d}` : (u.tgl_lahir || '2000-01-01');
        const { json } = await apiPost('api/profile.php', {
          action: 'update_profile',
          nama_lengkap: document.getElementById('eaNama').value.trim(),
          tgl_lahir: tgl,
          jenis_kelamin: document.getElementById('eaJk').value,
          email: document.getElementById('eaEmail').value.trim(),
          no_hp: document.getElementById('eaHp').value.trim(),
        });
        if (!json.success) { showToast(json.message, 'err'); return; }
        state.user = null;
        showToast('Account Changed Successfully');
        navigate('#settings/account');
      };
      return;
    }

    if (sub === 'change-password') {
      view.innerHTML = `
        <header class="sub-topbar">
          <button type="button" class="nav-icon-btn" id="cpBack" aria-label="Kembali">${SVG.back}</button>
          <h1>Change Password</h1>
          <div class="spacer-34"></div>
        </header>
        <div class="detail-body">
          <form id="cpForm">
            <div class="form-group pw-wrap">
              <input class="input-ctrl" id="cpCur" aria-label="Current Password" type="password" placeholder="Current password (optional)">
              <button type="button" class="pw-eye" data-toggle-pw="cpCur" aria-label="Toggle visibility">${SVG.eye}</button>
            </div>
            <div class="form-group pw-wrap">
              <input class="input-ctrl" id="cpNew" aria-label="New Password" type="password" required minlength="8" placeholder="Enter your new password">
              <button type="button" class="pw-eye" data-toggle-pw="cpNew" aria-label="Toggle visibility">${SVG.eye}</button>
            </div>
            <div class="form-group pw-wrap">
              <input class="input-ctrl" id="cpConf" aria-label="Confirm New Password" type="password" required minlength="8" placeholder="Confirm your new password">
              <button type="button" class="pw-eye" data-toggle-pw="cpConf" aria-label="Toggle visibility">${SVG.eye}</button>
            </div>
            <p class="pw-hint">*To keep your account secure, create a password that's hard to guess — mix letters, numbers, and symbols!</p>
            <button type="submit" class="btn-primary btn-block">SAVE PASSWORD</button>
          </form>
        </div>
      `;
      document.getElementById('cpBack').onclick = () => navigate('#settings/account');
      document.querySelectorAll('[data-toggle-pw]').forEach((b) => {
        b.onclick = () => {
          const inp = document.getElementById(b.dataset.togglePw);
          inp.type = inp.type === 'password' ? 'text' : 'password';
        };
      });
      document.getElementById('cpForm').onsubmit = async (e) => {
        e.preventDefault();
        const { json } = await apiPost('api/profile.php', {
          action: 'change_password',
          current_password: document.getElementById('cpCur').value,
          new_password: document.getElementById('cpNew').value,
          confirm_password: document.getElementById('cpConf').value,
        });
        if (!json.success) { showToast(json.message, 'err'); return; }
        showToast('PASSWORD CHANGE', 'Your password has been successfully changed');
        navigate('#settings/account');
      };
      return;
    }

    if (sub === 'history') {
      const { json } = await apiGet('api/orders.php');
      const orders = json.orders || [];
      view.innerHTML = `
        <header class="sub-topbar">
          <button type="button" class="nav-icon-btn" id="thBack" aria-label="Kembali">${SVG.back}</button>
          <h1>Transaction History</h1>
          <div class="spacer-34"></div>
        </header>
        <div class="detail-body">
          ${orders.map((o) => {
            const pCls = o.status === 'lunas' ? '' : (o.status === 'menunggu_pembayaran' ? 'warn' : 'danger');
            return `
              <div>
                <div class="tx-date-lbl">${esc(fmtDateFull(o.tgl_pesan))}</div>
                <article class="tx-card" data-h-kode="${esc(o.kode_pesan)}" tabindex="0" role="button">
                  <div class="tx-card-head">
                    <div>
                      <span class="c-lbl">Confirmation Number</span>
                      <strong>${esc(o.kode_pesan)}</strong>
                    </div>
                    <span class="tx-status-pill ${pCls}">${esc(statusHuman(o.status))}</span>
                  </div>
                  <div class="tx-card-body">
                    <h4>${esc(o.nama_event)}</h4>
                    <div class="tx-venue">${esc(o.nama_venue)}</div>
                    <div class="tx-card-foot">
                      <span>${esc(fmtDateWeekday(o.tgl_event))}</span>
                      <strong>${rp(o.total)}</strong>
                    </div>
                  </div>
                </article>
              </div>
            `;
          }).join('') || `<div class="empty-box">No transaction history yet.</div>`}
        </div>
      `;
      document.getElementById('thBack').onclick = () => navigate('#settings');
      document.querySelectorAll('[data-h-kode]').forEach((el) => {
        el.onclick = () => navigate('#ticket-detail/' + el.dataset.hKode);
      });
      return;
    }

    if (sub === 'language') {
      const langs = ['Bahasa Indonesia', 'English', 'Nederlands', 'Italiano', 'Deutsch', 'Korea'];
      let picked = state.lang;
      let expanded = true;

      function paintLang() {
        view.innerHTML = `
          <header class="sub-topbar">
            <button type="button" class="nav-icon-btn" id="lgBack" aria-label="Kembali">${SVG.back}</button>
            <h1>Language</h1>
            <div class="spacer-34"></div>
          </header>
          <div class="detail-body">
            <button type="button" class="accordion-btn" id="langAccBtn" aria-expanded="${expanded}">
              <span>Application Language</span>
              ${expanded ? SVG.chevDown : SVG.chevRight}
            </button>
            ${expanded ? `
              <div class="lang-list" role="radiogroup" aria-label="Application Language">
                ${langs.map((l) => `
                  <div class="lang-row ${l === picked ? 'selected' : ''}" data-lg="${esc(l)}" role="radio" aria-checked="${l === picked}" tabindex="0">
                    <span>${esc(l)}</span>
                    <span class="lang-radio">${l === picked ? SVG.checkSm : ''}</span>
                  </div>
                `).join('')}
              </div>
            ` : ''}
          </div>
          <div class="sticky-bar" style="margin-top:auto">
            <button type="button" class="btn-primary btn-block" id="saveLangBtn">SAVE CHANGED</button>
          </div>
        `;
        document.getElementById('lgBack').onclick = () => navigate('#settings');
        document.getElementById('langAccBtn').onclick = () => { expanded = !expanded; paintLang(); };
        document.querySelectorAll('[data-lg]').forEach((el) => {
          el.onclick = () => { picked = el.dataset.lg; paintLang(); };
        });
        document.getElementById('saveLangBtn').onclick = async () => {
          state.lang = picked;
          await apiPost('api/profile.php', { action: 'save_prefs', language: picked });
          applyNavLabels();
          showToast('Language Updated', picked);
          navigate('#settings');
        };
      }
      paintLang();
      return;
    }

    if (sub === 'feedback') {
      view.innerHTML = `
        <header class="sub-topbar">
          <button type="button" class="nav-icon-btn" id="fbBack" aria-label="Kembali">${SVG.back}</button>
          <h1>Send Feedback</h1>
          <div class="spacer-34"></div>
        </header>
        <div class="detail-body">
          <form class="thin-card" id="fbForm">
            <strong style="display:block;font-size:14.5px;margin-bottom:4px">Help Us Improve ArtHub</strong>
            <p class="desc-text" style="margin-bottom:12px">Your feedback will be delivered directly to the ArtHub Admin team.</p>
            <div class="form-group">
              <textarea class="input-ctrl" id="fbText" rows="5" required placeholder="Share your experience, suggestion, or issue..."></textarea>
            </div>
            <button type="submit" class="btn-primary btn-block">SEND FEEDBACK</button>
          </form>
        </div>
      `;
      document.getElementById('fbBack').onclick = () => navigate('#settings');
      document.getElementById('fbForm').onsubmit = async (e) => {
        e.preventDefault();
        const { json } = await apiPost('api/profile.php', { action: 'feedback', message: document.getElementById('fbText').value.trim() });
        if (json.success) { showToast('Feedback Sent', json.message); navigate('#settings'); }
        else showToast(json.message || 'Gagal mengirim', 'err');
      };
      return;
    }

    if (sub === 'help') {
      view.innerHTML = `
        <header class="sub-topbar">
          <button type="button" class="nav-icon-btn" id="hpBack" aria-label="Kembali">${SVG.back}</button>
          <h1>Help</h1>
          <div class="spacer-34"></div>
        </header>
        <div class="detail-body">
          <div class="thin-card">
            <strong style="display:block;margin-bottom:6px">How to Book Tickets</strong>
            <p class="desc-text">1. Select an event from Home or Category.<br>2. Choose your preferred schedule and ticket tier.<br>3. Complete attendee details (16-digit National ID) and tap BOOKING.<br>4. Finish payment via QRIS, E-Wallet, or Virtual Account before the timer expires.</p>
          </div>
          <div class="thin-card">
            <strong style="display:block;margin-bottom:6px">How to Check-In with E-Ticket</strong>
            <p class="desc-text">Open <strong>My Ticket → Active → Ticket Details → PRINT E-TICKET</strong> and show the QR Code at the venue gate.</p>
          </div>
        </div>
      `;
      document.getElementById('hpBack').onclick = () => navigate('#settings');
    }
  }

  /* ==================== ROUTER ==================== */
  async function router() {
    clearTimers();
    const raw = (location.hash || '#home').slice(1);
    const parts = raw.split('/');
    const route = parts[0] || 'home';
    try {
      if (route === 'home') await renderHome();
      else if (route === 'category') await renderCategory(parts[1] || 'all');
      else if (route === 'event') await renderEventDetail(parts[1]);
      else if (route === 'schedule') await renderSchedule(parts[1]);
      else if (route === 'tickets') await renderSelectTickets(parts[1], parts[2]);
      else if (route === 'reservation') await renderReservation();
      else if (route === 'payment-method') await renderPaymentMethodPicker(parts[1]);
      else if (route === 'payment') await renderPaymentScreen(parts[1]);
      else if (route === 'qris') await renderQris(parts[1]);
      else if (route === 'my-ticket') await renderMyTicket();
      else if (route === 'ticket-detail') await renderTicketDetail(parts[1]);
      else if (route === 'eticket') await renderETicket(parts[1]);
      else if (route === 'bookmark') await renderBookmark();
      else if (route === 'premium') await renderPremiumPackages();
      else if (route === 'settings') await renderSettings(parts[1] || '');
      else await renderHome();
      window.scrollTo(0, 0);
    } catch (err) {
      view.innerHTML = `<div class="empty-box">Terjadi kesalahan memuat halaman.<br><br><button type="button" class="btn-primary" onclick="location.hash='#home'">Back to Home</button></div>`;
    }
  }

  window.addEventListener('hashchange', router);
  applyNavLabels();
  router();
})();
