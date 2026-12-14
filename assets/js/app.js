/* ArtHub Mobile-First User Application */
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
    booking: null, // { event, schedule, tier, qty, useProtection, attendees[], agreed, idMetode, methodName }
    pendingPremiumOrder: null, // { idMetode, methodName, price: 500000 }
    activeTimers: [],
  };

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
    const val = Math.round(Number(num) || 0);
    return 'Rp' + val.toLocaleString('id-ID');
  }

  function fmtDate(dStr) {
    if (!dStr) return 'TBA';
    const d = new Date(dStr.replace(' ', 'T'));
    if (isNaN(d)) return dStr;
    return d.toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function fmtDateLong(dStr) {
    if (!dStr) return 'TBA';
    const d = new Date(dStr.replace(' ', 'T'));
    if (isNaN(d)) return dStr;
    return d.toLocaleDateString('en-US', { weekday: 'short', day: '2-digit', month: 'long', year: 'numeric' });
  }

  function fmtTime(t1, t2) {
    if (!t1) return '';
    const a = String(t1).slice(0, 5).replace(':', '.');
    const b = t2 ? String(t2).slice(0, 5).replace(':', '.') : '';
    return b ? `${a}-${b} WIB` : `${a} WIB`;
  }

  let toastTimer = null;
  function showToast(msg, type = 'ok') {
    clearTimeout(toastTimer);
    toastEl.textContent = msg;
    toastEl.className = 'toast ' + type;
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
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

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
      btn.classList.toggle('active', btn.dataset.route === activeKey);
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
          <div class="modal-head"><h3>Premium Feature</h3><button class="icon-btn" id="closeMod">✕</button></div>
          <p class="desc-text" style="margin-bottom:14px">${esc(json.message)}</p>
          <button class="btn-primary btn-block" id="goPremBtn">Upgrade Premium (Rp500.000 / 2 bln)</button>
        `);
        document.getElementById('closeMod').onclick = closeModal;
        document.getElementById('goPremBtn').onclick = () => { closeModal(); navigate('#premium'); };
        return false;
      }
      if (!json.success) { showToast(json.message || 'Gagal', 'err'); return false; }
      if (evObj) evObj.is_bookmarked = json.added;
      state.events.forEach((e) => { if (e.id_event === eventId) e.is_bookmarked = json.added; });
      state.trending.forEach((e) => { if (e.id_event === eventId) e.is_bookmarked = json.added; });
      showToast(json.message);
      return true;
    } catch (e) {
      showToast('Gagal menyimpan bookmark', 'err');
      return false;
    }
  }

  function soldLabel(ev) {
    const n = ev.total_terjual || 0;
    return n > 0 ? `${n} terjual` : 'Baru';
  }

  function eventCardHtml(ev) {
    const bmActive = ev.is_bookmarked ? 'active' : '';
    const stockBadge = ev.total_stok > 0
      ? `<span class="badge badge-purple">${esc(ev.nama_kategori)}</span>`
      : `<span class="badge badge-danger">Habis</span>`;
    return `
      <article class="ev-card" data-ev-id="${ev.id_event}">
        <img class="ev-thumb" src="${esc(ev.poster_src)}" alt="${esc(ev.nama_event)}">
        <div class="ev-body">
          <div>
            <div class="ev-badges">
              ${stockBadge}
              <button type="button" class="bm-mini ${bmActive}" data-bm-id="${ev.id_event}" title="Bookmark" aria-label="Bookmark">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="${ev.is_bookmarked ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M6 4h12a1 1 0 0 1 1 1v16l-7-4-7 4V5a1 1 0 0 1 1-1z"/></svg>
              </button>
            </div>
            <h4 class="ev-title">${esc(ev.nama_event)}</h4>
            <div class="ev-sub">${esc(fmtDate(ev.next_tgl))} • ${esc(ev.primary_venue)}</div>
          </div>
          <div class="ev-foot">
            <span class="ev-price">${ev.min_price > 0 ? 'Mulai ' + rp(ev.min_price) : 'Lihat Jadwal'}</span>
            <span class="sold-pill">${esc(soldLabel(ev))}</span>
          </div>
        </div>
      </article>
    `;
  }

  function bindEventCardClicks(container, onBookmarkChanged) {
    container.querySelectorAll('[data-bm-id]').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const id = Number(btn.dataset.bmId);
        const ok = await toggleBookmark(id);
        if (ok && onBookmarkChanged) onBookmarkChanged();
      });
    });
    container.querySelectorAll('[data-ev-id]').forEach((card) => {
      card.addEventListener('click', () => navigate('#event/' + card.dataset.evId));
    });
  }

  /* ==================== VIEW 1: HOME ==================== */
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
      ? `<a href="admin/index.php" class="admin-jump">Admin Panel</a>`
      : '';
    const premTag = state.isPremium ? `<span class="prem-badge">★ Premium</span>` : '';

    view.innerHTML = `
      <header class="purple-header">
        <div class="hdr-row">
          <div class="hdr-title-group">
            <h2>${esc(t('welcome'))}</h2>
            <h1>${esc(displayName)} ${premTag}</h1>
          </div>
          ${adminBtn}
        </div>
        <div class="search-wrap">
          <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
          <input type="search" id="homeSearch" placeholder="${esc(t('search_ph'))}" value="${esc(state.searchQuery)}">
        </div>
      </header>

      <section class="sec" id="trendingSection">
        <div class="sec-head">
          <h3>${esc(t('trending'))}</h3>
          <button type="button" class="sec-link" id="seeAllTrend">${esc(t('see_all'))}</button>
        </div>
        <div class="trending-row" id="trendingRow"></div>
      </section>

      <section class="sec">
        <div class="chip-row" id="homeChips">
          <button type="button" class="chip ${state.homeCat === 'all' ? 'active' : ''}" data-cat="all">All</button>
          <button type="button" class="chip ${state.homeCat === 'theater' ? 'active' : ''}" data-cat="theater">Theater</button>
          <button type="button" class="chip ${state.homeCat === 'music' ? 'active' : ''}" data-cat="music">Music</button>
          <button type="button" class="chip ${state.homeCat === 'art' ? 'active' : ''}" data-cat="art">Art</button>
        </div>
      </section>

      <section class="sec" style="padding-bottom:18px">
        <div class="sec-head">
          <h3>${esc(t('recommendation'))}</h3>
          <button type="button" class="sec-link" id="seeAllCat">${esc(t('see_all'))}</button>
        </div>
        <div class="event-list" id="recomList"></div>
      </section>
    `;

    function drawLists() {
      const q = state.searchQuery.trim().toLowerCase();
      const trendWrap = document.getElementById('trendingRow');
      const filteredTrend = state.trending.filter((e) => !q || e.nama_event.toLowerCase().includes(q));
      trendWrap.innerHTML = filteredTrend.map((ev) => `
        <div class="trend-card" data-ev-id="${ev.id_event}">
          <img src="${esc(ev.poster_src)}" alt="${esc(ev.nama_event)}">
          <div class="trend-grad"></div>
          <div class="trend-top">
            <span class="cat-pill">${esc(ev.nama_kategori)}</span>
            <button type="button" class="bm-mini ${ev.is_bookmarked ? 'active' : ''}" data-bm-id="${ev.id_event}" aria-label="Bookmark">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="${ev.is_bookmarked ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M6 4h12a1 1 0 0 1 1 1v16l-7-4-7 4V5a1 1 0 0 1 1-1z"/></svg>
            </button>
          </div>
          <div class="trend-info">
            <div class="date">${esc(fmtDate(ev.next_tgl))} • ${esc(ev.primary_city)}</div>
            <h4>${esc(ev.nama_event)}</h4>
            <div class="meta">${ev.min_price > 0 ? rp(ev.min_price) : 'Lihat Tiket'}</div>
          </div>
        </div>
      `).join('') || `<p class="desc-text">Tidak ada event trending yang cocok.</p>`;
      bindEventCardClicks(trendWrap, drawLists);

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
      recomWrap.innerHTML = filtered.map(eventCardHtml).join('') || `<div class="empty-box">Event tidak ditemukan untuk filter ini.</div>`;
      bindEventCardClicks(recomWrap, drawLists);
    }

    drawLists();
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
    document.getElementById('seeAllTrend').onclick = () => navigate('#category/all');
  }

  /* ==================== VIEW 2: CATEGORY ==================== */
  async function renderCategory(slug) {
    setNavVisible(false);
    const cat = slug || 'all';
    const titles = {
      all: 'All Events & Recommendations',
      music: 'Music Events',
      theater: 'Theater Events',
      art: 'Exhibition Events & Others',
    };
    const { json } = await apiGet(`api/events.php?category=${encodeURIComponent(cat)}`);
    const list = json.events || [];

    view.innerHTML = `
      <div class="sub-topbar">
        <button type="button" class="icon-btn" id="backHome">←</button>
        <h1>${esc(titles[cat] || 'Events')}</h1>
        <div class="spacer-38"></div>
      </div>
      <div class="sec">
        <div class="search-wrap bordered" style="margin-top:0">
          <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
          <input type="search" id="catSearch" placeholder="Cari di kategori ini...">
        </div>
        <div class="chip-row" style="margin-top:12px">
          <button type="button" class="chip ${cat === 'all' ? 'active' : ''}" data-c="all">All</button>
          <button type="button" class="chip ${cat === 'music' ? 'active' : ''}" data-c="music">Music</button>
          <button type="button" class="chip ${cat === 'theater' ? 'active' : ''}" data-c="theater">Theater</button>
          <button type="button" class="chip ${cat === 'art' ? 'active' : ''}" data-c="art">Art</button>
        </div>
        <div class="event-list" id="catList" style="margin-top:14px"></div>
      </div>
    `;
    document.getElementById('backHome').onclick = () => navigate('#home');
    document.querySelectorAll('[data-c]').forEach((b) => {
      b.onclick = () => navigate('#category/' + b.dataset.c);
    });

    function paint(q = '') {
      const box = document.getElementById('catList');
      const items = list.filter((e) => !q || (e.nama_event + ' ' + e.primary_venue).toLowerCase().includes(q));
      box.innerHTML = items.map(eventCardHtml).join('') || `<div class="empty-box">Belum ada event di kategori ini.</div>`;
      bindEventCardClicks(box, () => renderCategory(cat));
    }
    paint();
    document.getElementById('catSearch').addEventListener('input', (e) => paint(e.target.value.trim().toLowerCase()));
  }

  /* ==================== VIEW 3: EVENT DETAILS ==================== */
  async function renderEventDetail(eventId) {
    setNavVisible(false);
    const { json } = await apiGet(`api/events.php?id=${encodeURIComponent(eventId)}`);
    if (!json.success) { showToast(json.message, 'err'); navigate('#home'); return; }
    const ev = json.event;
    const schedules = json.schedules || [];
    const firstSch = schedules[0] || null;
    const minPrice = schedules.flatMap((s) => s.tickets).reduce((m, t) => Math.min(m, t.harga_satuan), Infinity);

    view.innerHTML = `
      <div class="hero-poster-wrap">
        <img src="${esc(ev.poster_src)}" alt="${esc(ev.nama_event)}">
        <div class="hero-poster-overlay"></div>
        <div class="hero-poster-top">
          <button type="button" class="icon-btn transparent" id="evBackBtn">←</button>
          <button type="button" class="icon-btn transparent" id="evBmBtn" style="color:${ev.is_bookmarked ? '#7869d1' : '#1c1d2c'}">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="${ev.is_bookmarked ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M6 4h12a1 1 0 0 1 1 1v16l-7-4-7 4V5a1 1 0 0 1 1-1z"/></svg>
          </button>
        </div>
        <div class="hero-poster-caption">
          <span class="cat-pill">${esc(ev.nama_kategori)} • ${esc(ev.tipe_event.replace('_', ' ').toUpperCase())}</span>
          <h1>${esc(ev.nama_event)}</h1>
        </div>
      </div>

      <div class="detail-body">
        <div class="info-grid">
          <div class="info-tile">
            <div class="lbl">Tanggal Terdekat</div>
            <div class="val">${firstSch ? esc(fmtDate(firstSch.tgl_event)) : 'TBA'}</div>
          </div>
          <div class="info-tile">
            <div class="lbl">Lokasi Utama</div>
            <div class="val">${firstSch ? esc(firstSch.nama_venue + ', ' + firstSch.kota) : 'TBA'}</div>
          </div>
        </div>

        <div class="card-box">
          <div class="sec-head" style="margin-bottom:6px">
            <h3>Tentang Event</h3>
            <span class="sold-pill">${ev.total_terjual} terjual</span>
          </div>
          <p class="desc-text clamped" id="evDesc">${esc(ev.deskripsi || 'Nikmati pertunjukan spesial bersama ArtHub.')}</p>
          <button type="button" class="sec-link" id="toggleDescBtn" style="margin-top:6px">See All</button>
        </div>

        <div class="card-box">
          <h3>Ticket Schedule (${schedules.length})</h3>
          ${schedules.length ? schedules.map((s) => `
            <div class="schedule-card" style="margin-top:8px" data-sch-id="${s.id_jadwal}">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <strong>${esc(s.kota)}, ${esc(s.negara)}</strong>
                <span class="badge badge-purple">${esc(fmtDate(s.tgl_event))}</span>
              </div>
              <div class="ev-sub" style="margin-top:4px">${esc(s.nama_venue)} • ${esc(fmtTime(s.jam_mulai, s.jam_selesai))}</div>
              <div class="tier-pills">
                ${s.tickets.map((tk) => `<span class="tier-pill">${esc(tk.nama_kategori)} (${tk.stok > 0 ? rp(tk.harga_satuan) : 'Habis'})</span>`).join('')}
              </div>
            </div>
          `).join('') : '<p class="desc-text">Jadwal belum tersedia.</p>'}
        </div>
      </div>

      <div class="sticky-cta">
        <div>
          <div style="font-size:11px;color:var(--muted);font-weight:600">Mulai dari</div>
          <strong style="font-size:16px;color:var(--purple)">${isFinite(minPrice) ? rp(minPrice) : 'TBA'}</strong>
        </div>
        <button type="button" class="btn-primary" id="evContinueBtn" ${schedules.length ? '' : 'disabled'}>CONTINUE</button>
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
    document.querySelectorAll('[data-sch-id]').forEach((el) => {
      el.onclick = () => navigate(`#tickets/${ev.id_event}/${el.dataset.schId}`);
    });
    document.getElementById('evContinueBtn').onclick = () => {
      if (schedules.length > 1) navigate(`#schedule/${ev.id_event}`);
      else if (schedules.length === 1) navigate(`#tickets/${ev.id_event}/${schedules[0].id_jadwal}`);
    };
  }

  /* ==================== VIEW 4: TICKET SCHEDULE ==================== */
  async function renderSchedule(eventId) {
    setNavVisible(false);
    const { json } = await apiGet(`api/events.php?id=${encodeURIComponent(eventId)}`);
    if (!json.success) { navigate('#home'); return; }
    const ev = json.event;
    const schedules = json.schedules || [];

    view.innerHTML = `
      <div class="sub-topbar">
        <button type="button" class="icon-btn" id="schBack">←</button>
        <h1>Ticket Schedule</h1>
        <div class="spacer-38"></div>
      </div>
      <div class="detail-body">
        <div class="card-box">
          <strong>${esc(ev.nama_event)}</strong>
          <div class="ev-sub" style="margin-top:4px">Pilih kota dan jadwal pertunjukan yang tersedia</div>
        </div>
        ${schedules.map((s) => `
          <div class="schedule-card" data-jid="${s.id_jadwal}">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <strong style="font-size:15px">${esc(s.kota)}, ${esc(s.negara)}</strong>
              <span class="badge badge-purple">${esc(fmtDateLong(s.tgl_event))}</span>
            </div>
            <div class="ev-sub" style="margin-top:6px">${esc(s.nama_venue)}</div>
            <div class="ev-sub" style="margin-top:2px">Waktu: ${esc(fmtTime(s.jam_mulai, s.jam_selesai))}</div>
            <div class="tier-pills">
              ${s.tickets.map((tk) => `<span class="tier-pill">${esc(tk.nama_kategori)} • ${tk.stok > 0 ? rp(tk.harga_satuan) : 'Sold Out'}</span>`).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    `;
    document.getElementById('schBack').onclick = () => navigate('#event/' + eventId);
    document.querySelectorAll('[data-jid]').forEach((card) => {
      card.onclick = () => navigate(`#tickets/${eventId}/${card.dataset.jid}`);
    });
  }

  /* ==================== VIEW 5: SELECT TICKETS ==================== */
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
      const subtotal = selectedTier ? selectedTier.harga_satuan * qty : 0;
      view.innerHTML = `
        <div class="sub-topbar">
          <button type="button" class="icon-btn" id="tkBack">←</button>
          <h1>Select Tickets</h1>
          <div class="spacer-38"></div>
        </div>
        <div class="detail-body">
          <div class="card-box">
            <span class="badge badge-purple">${esc(ev.nama_kategori)}</span>
            <h3 style="margin-top:8px">${esc(ev.nama_event)}</h3>
            <div class="ev-sub">${esc(sch.nama_venue)}, ${esc(sch.kota)}</div>
            <div class="ev-sub" style="margin-top:2px">${esc(fmtDateLong(sch.tgl_event))} • ${esc(fmtTime(sch.jam_mulai, sch.jam_selesai))}</div>
          </div>

          <div class="card-box" style="padding:12px">
            <h3 style="margin-bottom:8px">Venue Layout</h3>
            <img src="assets/img/seatmap.jpg" alt="Seat Map" style="width:100%;max-height:190px;object-fit:contain;border-radius:12px;background:#f8f9fd">
          </div>

          <div style="display:flex;flex-direction:column;gap:10px" id="tierList">
            ${sch.tickets.map((tk) => {
              const isSel = selectedTier && selectedTier.id_kategori_tiket === tk.id_kategori_tiket;
              const badge = tk.sold_out
                ? `<span class="badge badge-danger">Habis</span>`
                : (tk.is_low_stock ? `<span class="badge badge-warn">Sisa ${tk.stok} Kursi</span>` : `<span class="badge badge-ok">Tersedia (${tk.stok})</span>`);
              return `
                <div class="tier-row ${isSel ? 'selected' : ''}" data-tid="${tk.id_kategori_tiket}">
                  <div>
                    <strong>${esc(tk.nama_kategori)}</strong>
                    <div style="color:var(--purple);font-weight:700;font-size:14px;margin:3px 0">${rp(tk.harga_satuan)}</div>
                    ${badge}
                  </div>
                  ${isSel && !tk.sold_out ? `
                    <div class="stepper">
                      <button type="button" id="qtyMinus" ${qty <= 1 ? 'disabled' : ''}>−</button>
                      <span>${qty}</span>
                      <button type="button" id="qtyPlus" ${qty >= Math.min(5, tk.stok) ? 'disabled' : ''}>+</button>
                    </div>
                  ` : `<button type="button" class="chip ${isSel ? 'active' : ''}" ${tk.sold_out ? 'disabled' : ''}>${tk.sold_out ? 'Habis' : (isSel ? 'Dipilih' : 'Pilih')}</button>`}
                </div>
              `;
            }).join('')}
          </div>
        </div>
        <div class="sticky-cta">
          <div>
            <div style="font-size:11px;color:var(--muted);font-weight:600">${selectedTier ? esc(selectedTier.nama_kategori) + ' × ' + qty : 'Pilih tiket'}</div>
            <strong style="font-size:16px;color:var(--purple)">${rp(subtotal)}</strong>
          </div>
          <button type="button" class="btn-primary" id="tkNext" ${!selectedTier || qty < 1 ? 'disabled' : ''}>CONTINUE</button>
        </div>
      `;

      document.getElementById('tkBack').onclick = () => navigate('#event/' + eventId);
      document.querySelectorAll('[data-tid]').forEach((row) => {
        row.onclick = (e) => {
          if (e.target.id === 'qtyMinus' || e.target.id === 'qtyPlus') return;
          const tk = sch.tickets.find((x) => x.id_kategori_tiket === Number(row.dataset.tid));
          if (!tk || tk.sold_out) return;
          selectedTier = tk;
          qty = 1;
          paint();
        };
      });
      const minus = document.getElementById('qtyMinus');
      const plus = document.getElementById('qtyPlus');
      if (minus) minus.onclick = (e) => { e.stopPropagation(); if (qty > 1) { qty--; paint(); } };
      if (plus) plus.onclick = (e) => { e.stopPropagation(); if (qty < Math.min(5, selectedTier.stok)) { qty++; paint(); } };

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

  /* ==================== VIEW 6: TICKET RESERVATION ==================== */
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
      const grand = subtotal + tax + service + protection;
      return { subtotal, tax, service, protection, grand };
    }

    function openPersonSheet(idx) {
      const p = bk.attendees[idx];
      openModal(`
        <div class="modal-head">
          <h3>Penonton ${idx + 1} (Dewasa)</h3>
          <button type="button" class="icon-btn" id="closeP">✕</button>
        </div>
        ${idx === 0 && state.user ? `<button type="button" class="sec-link" id="fillMeBtn" style="margin-bottom:10px;padding:0">Isi dari akun saya (${esc(state.user.nama_lengkap)})</button>` : ''}
        <form id="personForm">
          <div class="form-group">
            <label>Full Name</label>
            <input class="input-ctrl" id="pNama" required value="${esc(p.nama_pemegang)}" placeholder="Nama lengkap sesuai KTP">
          </div>
          <div class="form-group">
            <label>Email</label>
            <input class="input-ctrl" id="pEmail" type="email" required value="${esc(p.email)}" placeholder="email@contoh.com">
          </div>
          <div class="form-group">
            <label>Phone Number</label>
            <input class="input-ctrl" id="pHp" required value="${esc(p.no_hp)}" placeholder="0812xxxxxxxx">
          </div>
          <div class="form-group">
            <label>National Identity Number / NIK (16 digit)</label>
            <input class="input-ctrl" id="pNik" required maxlength="16" inputmode="numeric" value="${esc(p.nik)}" placeholder="16 digit angka NIK">
          </div>
          <button type="submit" class="btn-primary btn-block">SAVE</button>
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
        <div class="sub-topbar">
          <button type="button" class="icon-btn" id="resBack">←</button>
          <h1>Ticket Reservation</h1>
          <div class="spacer-38"></div>
        </div>
        <div class="detail-body">
          <div class="card-box">
            <strong>${esc(bk.event.nama_event)}</strong>
            <div class="ev-sub" style="margin-top:4px">${esc(bk.schedule.nama_venue)}, ${esc(bk.schedule.kota)}</div>
            <div class="ev-sub">${esc(fmtDateLong(bk.schedule.tgl_event))} • ${esc(bk.tier.nama_kategori)} (${bk.qty} tiket)</div>
          </div>

          <div class="card-box">
            <h3>Order Details</h3>
            <div class="price-line"><span>Dewasa × ${bk.qty} (${esc(bk.tier.nama_kategori)})</span><strong>${rp(subtotal)}</strong></div>
            <div class="price-line"><span>Local Tax (10%) <button type="button" class="sec-link" data-tip="Tax charged in accordance with local government regulations and applicable laws.">ⓘ</button></span><strong>${rp(tax)}</strong></div>
            <div class="price-line"><span>Service Fee <button type="button" class="sec-link" data-tip="A fee charged to support platform operations and transaction processing.">ⓘ</button></span><strong>${rp(service)}</strong></div>
            <div class="price-line">
              <label style="display:flex;align-items:center;gap:6px;cursor:pointer">
                <input type="checkbox" id="protChk" ${bk.useProtection ? 'checked' : ''} style="accent-color:var(--purple)">
                <span>Ticket Purchase Protection</span>
                <button type="button" class="sec-link" data-tip="Optional protection coverage for eligible ticket purchases, subject to terms and conditions.">ⓘ</button>
              </label>
              <strong>${rp(protection)}</strong>
            </div>
            <div class="price-line total"><span>Grand Total</span><span>${rp(grand)}</span></div>
          </div>

          <div class="card-box">
            <h3>Person Details</h3>
            <p class="desc-text" style="font-size:12px">Lengkapi identitas (NIK 16 digit) setiap pemegang e-tiket.</p>
            ${bk.attendees.map((a, idx) => {
              const done = a.nama_pemegang && a.email && a.no_hp && a.nik.length === 16;
              return `
                <div class="person-row ${done ? 'done' : ''}" data-pidx="${idx}">
                  <div>
                    <strong>Adult (${idx + 1}) ${done ? '✓' : ''}</strong>
                    <div class="ev-sub">${done ? esc(a.nama_pemegang + ' • ID-' + a.nik) : 'Tap untuk isi data penonton'}</div>
                  </div>
                  <span>›</span>
                </div>
              `;
            }).join('')}
          </div>

          <label class="check-row">
            <input type="checkbox" id="agreeChk" ${bk.agreed ? 'checked' : ''}>
            <span>I have read and agree to the terms and conditions for purchasing tickets</span>
          </label>
        </div>

        <div class="sticky-cta">
          <div>
            <div style="font-size:11px;color:var(--muted);font-weight:600">Grand Total</div>
            <strong style="font-size:16px;color:var(--purple)">${rp(grand)}</strong>
          </div>
          <button type="button" class="btn-primary" id="bookingSubmit" ${allComplete && bk.agreed ? '' : 'disabled'}>BOOKING</button>
        </div>
      `;

      document.getElementById('resBack').onclick = () => navigate(`#tickets/${bk.event.id_event}/${bk.schedule.id_jadwal}`);
      document.getElementById('protChk').onchange = (e) => { bk.useProtection = e.target.checked; paint(); };
      document.getElementById('agreeChk').onchange = (e) => { bk.agreed = e.target.checked; document.getElementById('bookingSubmit').disabled = !(allComplete && bk.agreed); };
      document.querySelectorAll('[data-pidx]').forEach((el) => {
        el.onclick = () => openPersonSheet(Number(el.dataset.pidx));
      });
      document.querySelectorAll('[data-tip]').forEach((btn) => {
        btn.onclick = (e) => { e.stopPropagation(); showToast(btn.dataset.tip, 'ok'); };
      });

      document.getElementById('bookingSubmit').onclick = async () => {
        const submitBtn = document.getElementById('bookingSubmit');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Memproses...';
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
      view.innerHTML = `
        <div class="sub-topbar">
          <button type="button" class="icon-btn" id="payBack">←</button>
          <h1>Payment</h1>
          <div class="spacer-38"></div>
        </div>
        <div class="detail-body">
          <div class="card-box" style="display:flex;justify-content:space-between;align-items:center">
            <div>
              <div style="font-size:11px;color:var(--muted);font-weight:600">Payment Method (${esc(ord.grup_metode)})</div>
              <strong style="font-size:16px">${esc(ord.nama_metode)}</strong>
            </div>
            <button type="button" class="sec-link" id="changeMethodBtn">Change</button>
          </div>

          <div class="card-box">
            <span class="badge badge-purple">${esc(ord.kode_pesan)}</span>
            <h3 style="margin-top:8px">${esc(ord.nama_event)}</h3>
            <div class="ev-sub">${esc(ord.nama_venue)}, ${esc(ord.kota)}</div>
            <div class="ev-sub">${esc(fmtDateLong(ord.tgl_event))} • ${esc(ord.nama_tiket)} (${ord.quantity}x)</div>
          </div>

          <div class="card-box">
            <h3>Order Details</h3>
            <div class="price-line"><span>Dewasa × ${ord.quantity}</span><strong>${rp(ord.subtotal)}</strong></div>
            <div class="price-line"><span>Local Tax</span><strong>${rp(ord.pajak_lokal)}</strong></div>
            <div class="price-line"><span>Service Fee</span><strong>${rp(ord.biaya_layanan)}</strong></div>
            <div class="price-line"><span>Ticket Purchase Protection</span><strong>${rp(ord.proteksi)}</strong></div>
            <div class="price-line total"><span>Grand Total</span><span>${rp(ord.total)}</span></div>
          </div>

          <div class="card-box">
            <div class="sec-head" style="margin-bottom:0">
              <h3 style="margin:0">See Payment Procedures</h3>
              <button type="button" class="sec-link" id="toggleStepsBtn">${showSteps ? 'Hide' : 'Show'}</button>
            </div>
            ${showSteps ? `
              <ol style="margin:10px 0 0;padding-left:18px;font-size:13px;line-height:1.6;color:#43495c">
                <li>Pilih tombol <strong>PAY WITH ${esc(ord.nama_metode)}</strong> di bawah.</li>
                <li>Anda akan melihat QR Code / kode pembayaran ArtHub.</li>
                <li>Gunakan tombol <strong>Download QRIS</strong> jika membayar lewat e-wallet di perangkat yang sama.</li>
                <li>Buka aplikasi e-wallet / mobile banking lalu selesaikan pembayaran sebelum batas waktu berakhir.</li>
              </ol>
            ` : ''}
          </div>
        </div>
        <div class="sticky-cta">
          <div>
            <div style="font-size:11px;color:var(--muted);font-weight:600">Grand Total</div>
            <strong style="font-size:16px;color:var(--purple)">${rp(ord.total)}</strong>
          </div>
          <button type="button" class="btn-primary" id="payNowBtn">PAY WITH ${esc(ord.nama_metode)}</button>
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
    if (!isPrem) {
      const { json } = await apiGet(`api/orders.php?kode_pesan=${encodeURIComponent(kodeOrPrem)}`);
      if (json.success && json.order) currentId = json.order.id_metode;
    }

    const groups = Object.keys(state.groupedMethods);
    view.innerHTML = `
      <div class="sub-topbar">
        <button type="button" class="icon-btn" id="pmBack">←</button>
        <h1>Payment Method</h1>
        <div class="spacer-38"></div>
      </div>
      <div class="detail-body">
        ${groups.map((grp) => `
          <div class="card-box">
            <h3>${esc(grp)}</h3>
            ${state.groupedMethods[grp].map((m) => `
              <div class="method-item ${m.id_metode === currentId ? 'selected' : ''}" data-mid="${m.id_metode}" data-mname="${esc(m.nama_metode)}">
                <strong>${esc(m.nama_metode)}</strong>
                <span>${m.id_metode === currentId ? '●' : '○'}</span>
              </div>
            `).join('')}
          </div>
        `).join('')}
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
          showToast('Metode diganti ke ' + mname);
          navigate('#payment/' + kodeOrPrem);
        } else {
          showToast(json.message || 'Gagal mengganti metode', 'err');
        }
      };
    });
  }

  /* ==================== VIEW 8: QRIS CODE / CONFIRM ==================== */
  async function renderQris(kodeOrPrem) {
    setNavVisible(false);
    clearTimers();
    const isPrem = kodeOrPrem === 'premium';

    if (isPrem) {
      const prem = state.pendingPremiumOrder || { idMetode: 1, methodName: 'QRIS', price: 500000 };
      const qrText = `ARTHUB-PREMIUM-${boot.userId}-${prem.methodName}-500000`;
      view.innerHTML = `
        <div class="sub-topbar">
          <button type="button" class="icon-btn" id="qrBack">←</button>
          <h1>QRIS Code</h1>
          <div class="spacer-38"></div>
        </div>
        <div class="detail-body">
          <div class="qr-card">
            <div class="countdown-pill" id="qrTimer">Sisa Waktu Pelunasan 01:59:59</div>
            <h3 style="margin:12px 0 4px">Premium Member Of ArtHub (2 Months)</h3>
            <div style="font-size:22px;font-weight:800;color:var(--purple)">${rp(500000)}</div>
            <div class="qr-frame">${window.ArtHubQR.renderQrSvg(qrText, 210)}</div>
            <div style="font-size:12px;color:var(--muted);margin-bottom:14px">Metode: <strong>${esc(prem.methodName)}</strong></div>
            <button type="button" class="btn-outline btn-block" id="dlQrBtn">DOWNLOAD QRIS</button>
            <button type="button" class="btn-primary btn-block" style="margin-top:10px" id="confirmPremBtn">KONFIRMASI PEMBAYARAN</button>
          </div>
        </div>
      `;
      document.getElementById('qrBack').onclick = () => navigate('#premium');
      document.getElementById('dlQrBtn').onclick = () => {
        window.ArtHubQR.downloadQrPng(qrText, 'arthub-premium-qris.png');
        showToast('DOWNLOAD SUCCESS: QRIS tersimpan');
      };
      document.getElementById('confirmPremBtn').onclick = async () => {
        const { json } = await apiPost('api/extras.php', { action: 'upgrade_premium', method: prem.methodName });
        if (json.success) {
          state.isPremium = true;
          openModal(`
            <div style="text-align:center;padding:8px 0">
              <div style="font-size:44px">🎉</div>
              <h3>Pembayaran Berhasil</h3>
              <p class="desc-text" style="margin-bottom:16px">Thank You for Joining the ArtHub Members!</p>
              <button type="button" class="btn-primary btn-block" id="goHomeAfterPrem">Mulai Jelajahi Bookmark</button>
            </div>
          `);
          document.getElementById('goHomeAfterPrem').onclick = () => { closeModal(); navigate('#bookmark'); };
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
      <div class="sub-topbar">
        <button type="button" class="icon-btn" id="qrBack">←</button>
        <h1>QRIS Code (${esc(ord.nama_metode)})</h1>
        <div class="spacer-38"></div>
      </div>
      <div class="detail-body">
        <div class="qr-card">
          <div class="countdown-pill" id="qrTimer">Sisa Waktu Pelunasan --:--:--</div>
          <h3 style="margin:12px 0 4px">${esc(ord.nama_event)}</h3>
          <div class="ev-sub">${esc(ord.nama_venue)} • ${esc(ord.kode_pesan)}</div>
          <div style="font-size:22px;font-weight:800;color:var(--purple);margin-top:8px">${rp(ord.total)}</div>
          <div class="qr-frame">${window.ArtHubQR.renderQrSvg(qrPayload, 210)}</div>
          <div style="display:flex;flex-direction:column;gap:10px;margin-top:8px">
            <button type="button" class="btn-outline btn-block" id="dlQrBtn">DOWNLOAD QRIS</button>
            <button type="button" class="btn-primary btn-block" id="simPayBtn">KONFIRMASI PEMBAYARAN (SIMULASI BAYAR)</button>
            <button type="button" class="btn-danger-outline btn-block" id="cancelPayBtn">Batalkan Pesanan</button>
          </div>
        </div>
      </div>
    `;

    const deadline = new Date(ord.batas_bayar.replace(' ', 'T')).getTime();
    function updateCountdown() {
      const diff = Math.max(0, Math.floor((deadline - Date.now()) / 1000));
      const h = String(Math.floor(diff / 3600)).padStart(2, '0');
      const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
      const s = String(diff % 60).padStart(2, '0');
      const el = document.getElementById('qrTimer');
      if (el) el.textContent = diff > 0 ? `Sisa Waktu Pelunasan ${h}:${m}:${s}` : 'Waktu Habis (Kadaluarsa)';
    }
    updateCountdown();
    state.activeTimers.push(setInterval(updateCountdown, 1000));

    document.getElementById('qrBack').onclick = () => navigate('#payment/' + kodeOrPrem);
    document.getElementById('dlQrBtn').onclick = () => {
      window.ArtHubQR.downloadQrPng(qrPayload, `QRIS-${ord.kode_pesan}.png`);
      showToast('DOWNLOAD SUCCESS: QRIS tersimpan');
    };
    document.getElementById('simPayBtn').onclick = async () => {
      const { json: res } = await apiPost('api/payment.php', { action: 'confirm', kode_pesan: kodeOrPrem });
      if (!res.success) { showToast(res.message || 'Gagal konfirmasi', 'err'); return; }
      openModal(`
        <div style="text-align:center;padding:8px 0">
          <div style="font-size:44px">✅</div>
          <h3>Pembayaran Berhasil</h3>
          <p class="desc-text" style="margin-bottom:16px">See Your Ticket On My Ticket Page</p>
          <button type="button" class="btn-primary btn-block" id="goMyTicketBtn">Lihat E-Tiket Saya</button>
        </div>
      `);
      document.getElementById('goMyTicketBtn').onclick = () => { closeModal(); navigate('#my-ticket'); };
    };
    document.getElementById('cancelPayBtn').onclick = async () => {
      const { json: res } = await apiPost('api/payment.php', { action: 'cancel', kode_pesan: kodeOrPrem });
      if (res.success) {
        showToast(res.message);
        navigate('#my-ticket');
      } else {
        showToast(res.message || 'Gagal membatalkan', 'err');
      }
    };
  }

  /* ==================== VIEW 9: MY TICKET & E-TICKET ==================== */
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

      view.innerHTML = `
        <header class="purple-header">
          <div class="hdr-row">
            <div class="hdr-title-group">
              <h2>Ticket</h2>
              <h1>${esc(t('my_ticket'))}</h1>
            </div>
          </div>
        </header>

        ${waiting.length ? `
          <section class="sec">
            <div class="sec-head">
              <h3>${esc(t('waiting_pay'))} (${waiting.length})</h3>
            </div>
            <div class="event-list">
              ${waiting.map((w) => `
                <div class="card-box" style="border-left:4px solid var(--warn)">
                  <div style="display:flex;justify-content:space-between;align-items:center">
                    <span class="badge badge-warn">${esc(w.kode_pesan)}</span>
                    <strong style="color:var(--purple)">${rp(w.total)}</strong>
                  </div>
                  <h4 style="margin:8px 0 3px">${esc(w.nama_event)}</h4>
                  <div class="ev-sub">${esc(w.nama_venue)} • ${esc(fmtDate(w.tgl_event))} • ${esc(w.nama_tiket)} (${w.quantity}x)</div>
                  <div style="display:flex;gap:8px;margin-top:10px">
                    <button type="button" class="btn-primary" style="flex:1;height:40px;font-size:13px" data-pay-kode="${esc(w.kode_pesan)}">Bayar Sekarang</button>
                  </div>
                </div>
              `).join('')}
            </div>
          </section>
        ` : ''}

        <section class="sec">
          <div class="chip-row" id="tkCatChips">
            <button type="button" class="chip ${state.ticketCat === 'all' ? 'active' : ''}" data-tc="all">All</button>
            <button type="button" class="chip ${state.ticketCat === 'theater' ? 'active' : ''}" data-tc="theater">Theater</button>
            <button type="button" class="chip ${state.ticketCat === 'music' ? 'active' : ''}" data-tc="music">Music</button>
            <button type="button" class="chip ${state.ticketCat === 'art' ? 'active' : ''}" data-tc="art">Art</button>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px">
            <button type="button" class="chip ${state.ticketTab === 'active' ? 'active' : ''}" data-tt="active">${esc(t('active'))}</button>
            <button type="button" class="chip ${state.ticketTab === 'past' ? 'active' : ''}" data-tt="past">${esc(t('past'))}</button>
          </div>
        </section>

        <section class="sec" style="padding-bottom:20px">
          <div class="event-list">
            ${list.map((o) => {
              const stBadge = o.status === 'lunas'
                ? `<span class="badge badge-ok">LUNAS</span>`
                : `<span class="badge badge-danger">${esc(o.status.toUpperCase())}</span>`;
              return `
                <article class="ev-card" data-ord-kode="${esc(o.kode_pesan)}">
                  <img class="ev-thumb" src="${esc(o.poster_src)}" alt="${esc(o.nama_event)}">
                  <div class="ev-body">
                    <div>
                      <div class="ev-badges">
                        <span class="badge badge-purple">${esc(o.kode_pesan)}</span>
                        ${stBadge}
                      </div>
                      <h4 class="ev-title">${esc(o.nama_event)}</h4>
                      <div class="ev-sub">${esc(o.nama_venue)}</div>
                      <div class="ev-sub">${esc(fmtDate(o.tgl_event))} • ${esc(o.nama_tiket)} (${o.quantity}x)</div>
                    </div>
                    <div class="ev-foot">
                      <span class="ev-price">${rp(o.total)}</span>
                      <span class="sold-pill">Detail →</span>
                    </div>
                  </div>
                </article>
              `;
            }).join('') || `<div class="empty-box">Belum ada tiket pada tab ${esc(state.ticketTab)}.</div>`}
          </div>
        </section>
      `;

      document.querySelectorAll('[data-pay-kode]').forEach((b) => {
        b.onclick = () => navigate('#qris/' + b.dataset.payKode);
      });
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

    view.innerHTML = `
      <div class="sub-topbar">
        <button type="button" class="icon-btn" id="tdBack">←</button>
        <h1>Ticket Details</h1>
        <div class="spacer-38"></div>
      </div>
      <div class="detail-body">
        <div class="ticket-pass">
          <div class="ticket-pass-head">
            <div style="font-size:11.5px;opacity:.85">Confirmation Number</div>
            <strong style="font-size:18px;letter-spacing:.6px">${esc(o.kode_pesan)}</strong>
            <h3 style="margin:10px 0 4px;font-size:17px">${esc(o.nama_event)}</h3>
            <div style="font-size:12.5px;opacity:.9">${esc(o.nama_venue)}, ${esc(o.kota)}</div>
            <div style="font-size:12.5px;opacity:.9">${esc(fmtDateLong(o.tgl_event))} • ${esc(fmtTime(o.jam_mulai, o.jam_selesai))}</div>
          </div>
          <div class="ticket-pass-body">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span class="badge badge-purple">${esc(o.nama_tiket)} (${o.quantity}x)</span>
              <span class="badge ${o.status === 'lunas' ? 'badge-ok' : 'badge-warn'}">${esc(o.status.toUpperCase())}</span>
            </div>

            <div class="ticket-divider"></div>

            <h3 style="margin:0 0 8px;font-size:14.5px">Pemegang Tiket</h3>
            ${o.tickets.map((tk, i) => `
              <div style="padding:10px;border:1px solid var(--border);border-radius:12px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center">
                <div>
                  <strong style="font-size:13.5px">Person ${i + 1}: ${esc(tk.nama_pemegang)}</strong>
                  <div class="ev-sub">${esc(tk.kode_tiket)} • ID-${esc(tk.nik)}</div>
                </div>
                <span class="badge ${tk.status === 'digunakan' ? 'badge-ok' : 'badge-purple'}">${esc(tk.status)}</span>
              </div>
            `).join('')}

            <div class="ticket-divider"></div>

            <h3 style="margin:0 0 6px;font-size:14.5px">Price Details</h3>
            <div class="price-line"><span>Tiket × ${o.quantity}</span><strong>${rp(o.subtotal)}</strong></div>
            <div class="price-line"><span>Local Tax</span><strong>${rp(o.pajak_lokal)}</strong></div>
            <div class="price-line"><span>Service Fee</span><strong>${rp(o.biaya_layanan)}</strong></div>
            <div class="price-line"><span>Ticket Purchase Protection</span><strong>${rp(o.proteksi)}</strong></div>
            <div class="price-line total"><span>Grand Total</span><span>${rp(o.total)}</span></div>
          </div>
        </div>

        <p class="desc-text" style="font-size:12px;text-align:center">
          E-Ticket passes are available once tickets have been paid in full.
        </p>

        ${o.status === 'lunas'
          ? `<button type="button" class="btn-primary btn-block" id="viewEticketBtn">PRINT / VIEW E-TICKET</button>`
          : `<button type="button" class="btn-primary btn-block" id="payWaitingBtn">BAYAR SEKARANG</button>`}
      </div>
    `;
    document.getElementById('tdBack').onclick = () => navigate('#my-ticket');
    const ve = document.getElementById('viewEticketBtn');
    if (ve) ve.onclick = () => navigate('#eticket/' + kodePesan);
    const pw = document.getElementById('payWaitingBtn');
    if (pw) pw.onclick = () => navigate('#qris/' + kodePesan);
  }

  async function renderETicket(kodePesan) {
    setNavVisible(false);
    const { json } = await apiGet(`api/orders.php?kode_pesan=${encodeURIComponent(kodePesan)}`);
    if (!json.success || json.order.status !== 'lunas') { navigate('#my-ticket'); return; }
    const o = json.order;

    view.innerHTML = `
      <div class="sub-topbar no-print">
        <button type="button" class="icon-btn" id="etBack">←</button>
        <h1>E-TICKET</h1>
        <button type="button" class="icon-btn" id="etPrint" title="Print">🖨</button>
      </div>
      <div class="detail-body">
        ${o.tickets.map((tk, i) => `
          <div class="ticket-pass">
            <div class="ticket-pass-head">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <span style="font-size:11.5px;opacity:.85">E-TICKET PASS #${i + 1}</span>
                <span class="badge" style="background:rgba(255,255,255,.2);color:#fff">${esc(o.nama_tiket)}</span>
              </div>
              <h3 style="margin:8px 0 4px">${esc(o.nama_event)}</h3>
              <div style="font-size:12px;opacity:.9">${esc(o.nama_venue)} • ${esc(fmtDateLong(o.tgl_event))}</div>
              <div style="font-size:12px;opacity:.9">${esc(fmtTime(o.jam_mulai, o.jam_selesai))}</div>
            </div>
            <div class="ticket-pass-body" style="text-align:center">
              <div style="display:grid;grid-template-columns:1fr 1fr;text-align:left;gap:8px;font-size:12.5px">
                <div><span style="color:var(--muted);display:block;font-size:11px">Pemegang</span><strong>${esc(tk.nama_pemegang)}</strong></div>
                <div><span style="color:var(--muted);display:block;font-size:11px">NIK</span><strong>${esc(tk.nik)}</strong></div>
                <div><span style="color:var(--muted);display:block;font-size:11px">Confirmation</span><strong>${esc(o.kode_pesan)}</strong></div>
                <div><span style="color:var(--muted);display:block;font-size:11px">Status</span><strong style="color:${tk.status === 'digunakan' ? 'var(--ok)' : 'var(--purple)'}">${esc(tk.status.toUpperCase())}</strong></div>
              </div>
              <div class="ticket-divider"></div>
              <div class="qr-frame">${window.ArtHubQR.renderQrSvg(tk.kode_tiket, 190)}</div>
              <div style="font-weight:800;font-size:15px;letter-spacing:.8px">${esc(tk.kode_tiket)}</div>
              <div style="font-size:12px;color:var(--muted);margin-top:4px">Scan This Code At The Gate</div>
            </div>
          </div>
        `).join('')}

        <button type="button" class="btn-primary btn-block no-print" id="etPrintBtn">Cetak / Simpan PDF E-Ticket</button>
      </div>
    `;
    document.getElementById('etBack').onclick = () => navigate('#ticket-detail/' + kodePesan);
    document.getElementById('etPrint').onclick = () => window.print();
    document.getElementById('etPrintBtn').onclick = () => window.print();
  }

  /* ==================== VIEW 10: BOOKMARK & PREMIUM ==================== */
  async function renderBookmark() {
    setNavVisible(true, 'bookmark');
    await ensureProfileLoaded();

    if (!state.isPremium) {
      view.innerHTML = `
        <header class="purple-header">
          <div class="hdr-row"><div class="hdr-title-group"><h2>Member Exclusive</h2><h1>${esc(t('bookmark'))}</h1></div></div>
        </header>
        <div class="detail-body">
          <div class="card-box" style="text-align:center;padding:28px 18px">
            <div style="font-size:48px;margin-bottom:8px">🔖</div>
            <h3 style="font-size:18px;margin-bottom:8px">Let's upgrade to premium immediately, to enjoy this feature</h3>
            <p class="desc-text" style="margin-bottom:18px">Simpan event favoritmu, dapatkan diskon event tertentu, dan akses spesial dengan ArtHub Premium Member.</p>
            <button type="button" class="btn-primary btn-block" id="goUpgradeBtn">Upgrade Premium</button>
          </div>
        </div>
      `;
      document.getElementById('goUpgradeBtn').onclick = () => navigate('#premium');
      return;
    }

    const { json } = await apiGet('api/events.php?bookmarked=1');
    const items = json.events || [];
    view.innerHTML = `
      <header class="purple-header">
        <div class="hdr-row"><div class="hdr-title-group"><h2>Saved Events</h2><h1>${esc(t('bookmark'))} <span class="prem-badge">★ Premium</span></h1></div></div>
      </header>
      <section class="sec" style="padding-bottom:20px">
        <div class="event-list" id="bmList">
          ${items.map(eventCardHtml).join('') || `<div class="empty-box">Belum ada event di Bookmark. Tap ikon bookmark pada event manapun di Home untuk menyimpannya di sini.</div>`}
        </div>
      </section>
    `;
    bindEventCardClicks(document.getElementById('bmList'), renderBookmark);
  }

  async function renderPremiumPackages() {
    setNavVisible(false);
    await ensurePaymentMethodsLoaded();
    view.innerHTML = `
      <div class="sub-topbar">
        <button type="button" class="icon-btn" id="premBack">←</button>
        <h1>Packages Available</h1>
        <div class="spacer-38"></div>
      </div>
      <div class="detail-body">
        <div class="ticket-pass">
          <div class="ticket-pass-head">
            <span class="prem-badge">Best Value</span>
            <h2 style="margin:10px 0 4px;font-size:22px">Premium Member</h2>
            <div style="font-size:26px;font-weight:800">Rp500.000 <span style="font-size:13px;font-weight:400">/ 2 months</span></div>
          </div>
          <div class="ticket-pass-body">
            <h3 style="margin:0 0 10px;font-size:15px">Benefit</h3>
            <ul style="margin:0;padding-left:18px;line-height:1.9;font-size:14px;color:#393e52">
              <li>1 Standard Account</li>
              <li>Get the Bookmark Feature</li>
              <li>Getting Discounts During Specific Events</li>
              <li>Gain Special Access to Certain Events</li>
            </ul>
            <button type="button" class="btn-primary btn-block" style="margin-top:18px" id="joinPremBtn">JOIN PREMIUM MEMBER</button>
          </div>
        </div>
      </div>
    `;
    document.getElementById('premBack').onclick = () => navigate('#bookmark');
    document.getElementById('joinPremBtn').onclick = () => navigate('#payment-method/premium');
  }

  /* ==================== VIEW 11: SETTINGS ==================== */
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
        <header class="purple-header">
          <div class="hdr-row">
            <div class="hdr-title-group">
              <h2>${esc(u.email || '')}</h2>
              <h1>${esc(t('settings'))} ${state.isPremium ? '<span class="prem-badge">★ Premium</span>' : ''}</h1>
            </div>
          </div>
        </header>
        <div class="detail-body">
          <div class="menu-item" data-sub="account"><div><strong>Account Details</strong><small>Profil, ubah password, notifikasi</small></div><span>›</span></div>
          <div class="menu-item" data-sub="history"><div><strong>Transaction History</strong><small>Riwayat semua pemesanan tiket</small></div><span>›</span></div>
          <div class="menu-item" data-sub="language"><div><strong>Language</strong><small>${esc(state.lang)}</small></div><span>›</span></div>
          <div class="menu-item" data-sub="feedback"><div><strong>Send Feedback</strong><small>Kirim masukan ke tim ArtHub</small></div><span>›</span></div>
          <div class="menu-item" data-sub="help"><div><strong>Help</strong><small>Panduan pemesanan & e-tiket</small></div><span>›</span></div>
          <a class="menu-item" href="api/logout.php" style="color:var(--danger);border-color:#fecaca"><div><strong>Logout</strong><small>Keluar dari sesi saat ini</small></div><span>↪</span></a>
        </div>
      `;
      document.querySelectorAll('[data-sub]').forEach((el) => {
        el.onclick = () => navigate('#settings/' + el.dataset.sub);
      });
      return;
    }

    setNavVisible(false);
    if (sub === 'account') {
      view.innerHTML = `
        <div class="sub-topbar">
          <button type="button" class="icon-btn" id="stBack">←</button>
          <h1>Account Details</h1>
          <div class="spacer-38"></div>
        </div>
        <div class="detail-body">
          <div class="card-box">
            <div class="price-line"><span>Full Name</span><strong>${esc(u.nama_lengkap)}</strong></div>
            <div class="price-line"><span>Gender</span><strong>${esc(u.jenis_kelamin || '-')}</strong></div>
            <div class="price-line"><span>Birth Date</span><strong>${esc(fmtDate(u.tgl_lahir))}</strong></div>
            <div class="price-line"><span>Phone Number</span><strong>${esc(u.no_hp)}</strong></div>
            <div class="price-line"><span>Email</span><strong>${esc(u.email)}</strong></div>
            <button type="button" class="btn-outline btn-block" style="margin-top:12px" id="goEditAcc">EDIT ACCOUNT</button>
          </div>
          <div class="menu-item" id="goChPass"><div><strong>Password</strong><small>Change Your Password</small></div><span>›</span></div>
          <div class="card-box" style="display:flex;justify-content:space-between;align-items:center">
            <div><strong>Notifications</strong><div class="ev-sub">Turn On Notifications</div></div>
            <input type="checkbox" id="notifSwitch" ${state.notifications ? 'checked' : ''} style="width:20px;height:20px;accent-color:var(--purple)">
          </div>
        </div>
      `;
      document.getElementById('stBack').onclick = () => navigate('#settings');
      document.getElementById('goEditAcc').onclick = () => navigate('#settings/edit-account');
      document.getElementById('goChPass').onclick = () => navigate('#settings/change-password');
      document.getElementById('notifSwitch').onchange = async (e) => {
        state.notifications = e.target.checked;
        await apiPost('api/profile.php', { action: 'save_prefs', notifications: state.notifications });
        showToast('Pengaturan notifikasi disimpan');
      };
      return;
    }

    if (sub === 'edit-account') {
      view.innerHTML = `
        <div class="sub-topbar">
          <button type="button" class="icon-btn" id="eaBack">←</button>
          <h1>Edit Account</h1>
          <div class="spacer-38"></div>
        </div>
        <div class="detail-body">
          <form class="card-box" id="editAccForm">
            <div class="form-group"><label>Full Name</label><input class="input-ctrl" id="eaNama" required value="${esc(u.nama_lengkap)}"></div>
            <div class="form-group"><label>Birth Date</label><input class="input-ctrl" id="eaTgl" type="date" required value="${esc(u.tgl_lahir)}"></div>
            <div class="form-group"><label>Gender</label>
              <select class="input-ctrl" id="eaJk">
                <option value="">-</option>
                <option value="Laki-laki" ${u.jenis_kelamin === 'Laki-laki' ? 'selected' : ''}>Laki-laki</option>
                <option value="Perempuan" ${u.jenis_kelamin === 'Perempuan' ? 'selected' : ''}>Perempuan</option>
              </select>
            </div>
            <div class="form-group"><label>Email</label><input class="input-ctrl" id="eaEmail" type="email" required value="${esc(u.email)}"></div>
            <div class="form-group"><label>Phone Number</label><input class="input-ctrl" id="eaHp" required value="${esc(u.no_hp)}"></div>
            <button type="submit" class="btn-primary btn-block">SAVE</button>
          </form>
        </div>
      `;
      document.getElementById('eaBack').onclick = () => navigate('#settings/account');
      document.getElementById('editAccForm').onsubmit = async (e) => {
        e.preventDefault();
        const { json } = await apiPost('api/profile.php', {
          action: 'update_profile',
          nama_lengkap: document.getElementById('eaNama').value.trim(),
          tgl_lahir: document.getElementById('eaTgl').value,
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
        <div class="sub-topbar">
          <button type="button" class="icon-btn" id="cpBack">←</button>
          <h1>Change Password</h1>
          <div class="spacer-38"></div>
        </div>
        <div class="detail-body">
          <form class="card-box" id="cpForm">
            <div class="form-group"><label>Current Password (opsional jika baru)</label><input class="input-ctrl" id="cpCur" type="password"></div>
            <div class="form-group"><label>Enter your new password</label><input class="input-ctrl" id="cpNew" type="password" required minlength="8"></div>
            <div class="form-group"><label>Confirm your new password</label><input class="input-ctrl" id="cpConf" type="password" required minlength="8"></div>
            <p class="desc-text" style="font-size:12px;margin-bottom:12px">*To keep your account secure, create a password that's hard to guess — mix letters, numbers, and symbols!</p>
            <button type="submit" class="btn-primary btn-block">SAVE PASSWORD</button>
          </form>
        </div>
      `;
      document.getElementById('cpBack').onclick = () => navigate('#settings/account');
      document.getElementById('cpForm').onsubmit = async (e) => {
        e.preventDefault();
        const { json } = await apiPost('api/profile.php', {
          action: 'change_password',
          current_password: document.getElementById('cpCur').value,
          new_password: document.getElementById('cpNew').value,
          confirm_password: document.getElementById('cpConf').value,
        });
        if (!json.success) { showToast(json.message, 'err'); return; }
        showToast('Your password has been successfully changed');
        navigate('#settings/account');
      };
      return;
    }

    if (sub === 'history') {
      const { json } = await apiGet('api/orders.php');
      const orders = json.orders || [];
      view.innerHTML = `
        <div class="sub-topbar">
          <button type="button" class="icon-btn" id="thBack">←</button>
          <h1>Transaction History</h1>
          <div class="spacer-38"></div>
        </div>
        <div class="detail-body">
          ${orders.map((o) => `
            <div class="card-box" data-h-kode="${esc(o.kode_pesan)}" style="cursor:pointer">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <span class="ev-sub">${esc(fmtDate(o.tgl_pesan))}</span>
                <span class="badge ${o.status === 'lunas' ? 'badge-ok' : (o.status === 'menunggu_pembayaran' ? 'badge-warn' : 'badge-danger')}">${esc(o.status.toUpperCase())}</span>
              </div>
              <div style="font-size:12px;color:var(--muted);margin-top:4px">Confirmation Number: <strong>${esc(o.kode_pesan)}</strong></div>
              <h4 style="margin:6px 0 3px">${esc(o.nama_event)}</h4>
              <div class="ev-sub">${esc(o.nama_venue)}</div>
              <div style="display:flex;justify-content:space-between;margin-top:8px">
                <span class="ev-sub">${esc(fmtDate(o.tgl_event))}</span>
                <strong style="color:var(--purple)">${rp(o.total)}</strong>
              </div>
            </div>
          `).join('') || `<div class="empty-box">Belum ada riwayat transaksi.</div>`}
        </div>
      `;
      document.getElementById('thBack').onclick = () => navigate('#settings');
      document.querySelectorAll('[data-h-kode]').forEach((el) => {
        el.onclick = () => navigate('#ticket-detail/' + el.dataset.hKode);
      });
      return;
    }

    if (sub === 'language') {
      const langs = ['Bahasa Indonesia', 'English', 'Nederlands', 'Deutsch', 'Italiano', 'Korea'];
      let picked = state.lang;
      view.innerHTML = `
        <div class="sub-topbar">
          <button type="button" class="icon-btn" id="lgBack">←</button>
          <h1>Language</h1>
          <div class="spacer-38"></div>
        </div>
        <div class="detail-body">
          <div class="card-box">
            <h3>Application Language</h3>
            ${langs.map((l) => `
              <div class="method-item ${l === picked ? 'selected' : ''}" data-lg="${esc(l)}">
                <strong>${esc(l)}</strong>
                <span>${l === picked ? '●' : '○'}</span>
              </div>
            `).join('')}
          </div>
          <button type="button" class="btn-primary btn-block" id="saveLangBtn">SAVE CHANGED</button>
        </div>
      `;
      document.getElementById('lgBack').onclick = () => navigate('#settings');
      document.querySelectorAll('[data-lg]').forEach((el) => {
        el.onclick = () => {
          picked = el.dataset.lg;
          document.querySelectorAll('[data-lg]').forEach((x) => {
            const on = x.dataset.lg === picked;
            x.classList.toggle('selected', on);
            x.querySelector('span').textContent = on ? '●' : '○';
          });
        };
      });
      document.getElementById('saveLangBtn').onclick = async () => {
        state.lang = picked;
        await apiPost('api/profile.php', { action: 'save_prefs', language: picked });
        applyNavLabels();
        showToast('Bahasa diubah ke ' + picked);
        navigate('#settings');
      };
      return;
    }

    if (sub === 'feedback') {
      view.innerHTML = `
        <div class="sub-topbar">
          <button type="button" class="icon-btn" id="fbBack">←</button>
          <h1>Send Feedback</h1>
          <div class="spacer-38"></div>
        </div>
        <div class="detail-body">
          <form class="card-box" id="fbForm">
            <h3>Bantu Kami Meningkatkan ArtHub</h3>
            <p class="desc-text" style="margin-bottom:12px">Masukan Anda akan muncul di panel Admin ArtHub.</p>
            <div class="form-group">
              <textarea class="input-ctrl" id="fbText" rows="5" required placeholder="Tulis saran, kendala, atau pengalaman Anda..."></textarea>
            </div>
            <button type="submit" class="btn-primary btn-block">KIRIM FEEDBACK</button>
          </form>
        </div>
      `;
      document.getElementById('fbBack').onclick = () => navigate('#settings');
      document.getElementById('fbForm').onsubmit = async (e) => {
        e.preventDefault();
        const { json } = await apiPost('api/profile.php', { action: 'feedback', message: document.getElementById('fbText').value.trim() });
        if (json.success) { showToast(json.message); navigate('#settings'); }
        else showToast(json.message || 'Gagal mengirim', 'err');
      };
      return;
    }

    if (sub === 'help') {
      view.innerHTML = `
        <div class="sub-topbar">
          <button type="button" class="icon-btn" id="hpBack">←</button>
          <h1>Help</h1>
          <div class="spacer-38"></div>
        </div>
        <div class="detail-body">
          <div class="card-box">
            <h3>Cara Memesan Tiket</h3>
            <p class="desc-text">1. Pilih event di Home atau Category.<br>2. Pilih jadwal & kategori tiket.<br>3. Lengkapi data diri penonton (NIK 16 digit) lalu klik BOOKING.<br>4. Selesaikan pembayaran lewat QRIS/E-Wallet/VA sebelum batas waktu berakhir.</p>
          </div>
          <div class="card-box">
            <h3>Cara Check-in E-Ticket</h3>
            <p class="desc-text">Buka menu <strong>My Ticket → Active → Ticket Details → Print/View E-Ticket</strong> lalu tunjukkan QR Code ke petugas gate.</p>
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
      view.innerHTML = `<div class="empty-box">Terjadi kesalahan memuat halaman.<br><br><button class="btn-primary" onclick="location.hash='#home'">Kembali ke Home</button></div>`;
    }
  }

  window.addEventListener('hashchange', router);
  applyNavLabels();
  router();
})();
