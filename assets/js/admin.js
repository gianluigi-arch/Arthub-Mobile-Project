/* ArtHub Admin Dashboard — Figma-Fidelity & WCAG AA */
(function () {
  'use strict';

  const view = document.getElementById('adminView');
  const pageTitle = document.getElementById('pageTitle');
  const bcSep = document.getElementById('bcSep');
  const bcCur = document.getElementById('bcCur');
  const modalBackdrop = document.getElementById('adminModalBackdrop');
  const modalBody = document.getElementById('adminModalBody');
  const toastEl = document.getElementById('adminToast');
  const sidebar = document.getElementById('sidebar');
  const sidebarScrim = document.getElementById('sidebarScrim');
  const menuToggle = document.getElementById('menuToggle');
  const profileBtn = document.getElementById('profileBtn');
  const profileDropdown = document.getElementById('profileDropdown');
  const notifDot = document.getElementById('notifDot');

  let currentSec = 'dashboard';
  let summaryMode = 'sales';
  let toastTimer = null;

  const ICONS = {
    pie: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12A9 9 0 1 1 12 3v9h9z"/><path d="M15.5 3.7A9 9 0 0 1 20.3 8.5H15.5V3.7z"/></svg>`,
    users: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9.5" cy="8.5" r="3"/><path d="M4 19c.6-3.1 2.7-4.8 5.5-4.8s4.9 1.7 5.5 4.8"/><circle cx="16.5" cy="9.5" r="2.2"/><path d="M16.8 14.3c1.7.4 3 1.6 3.5 3.9"/></svg>`,
    bag: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8h12l1 12H5L6 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>`,
    folder: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 7.5A2.5 2.5 0 0 1 6 5h3.5a2 2 0 0 1 1.5.7l1.1 1.3a2 2 0 0 0 1.5.7H18a2.5 2.5 0 0 1 2.5 2.5v7.3A2.5 2.5 0 0 1 18 20H6a2.5 2.5 0 0 1-2.5-2.5v-10z"/></svg>`,
    cart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9.5" cy="19.5" r="1.4"/><circle cx="17.5" cy="19.5" r="1.4"/><path d="M3 4h2.6l2.1 10.6a1.5 1.5 0 0 0 1.5 1.2h8.5a1.5 1.5 0 0 0 1.4-1.1L20.8 8H6.5"/></svg>`,
    chevDown: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>`,
    crown: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17.5L5.8 8.2l4.4 3.7L12 6.5l1.8 5.4 4.4-3.7 1.8 9.3H4z"/><path d="M5.5 20h13"/></svg>`,
    ticket: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 9a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v1.6a1.9 1.9 0 0 0 0 3.8V16a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-1.6a1.9 1.9 0 0 0 0-3.8V9z"/></svg>`,
    checkCircle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.3 2.3 4.7-5"/></svg>`,
    clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/></svg>`,
    card: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18"/></svg>`,
    download: `<svg class="btn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11m0 0l-4-4m4 4l4-4"/><path d="M4 19h16"/></svg>`,
    plus: `<svg class="btn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>`,
    bagEmpty: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 7V6a4 4 0 0 0-8 0v1H4.5a1 1 0 0 0-1 .9l-1 11A2.2 2.2 0 0 0 4.7 21h14.6a2.2 2.2 0 0 0 2.2-2.1l-1-11a1 1 0 0 0-1-.9H16zm-6-1a2 2 0 1 1 4 0v1h-4V6z"/></svg>`,
  };

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function rp(v) {
    return 'Rp' + Math.round(Number(v) || 0).toLocaleString('id-ID');
  }

  function fmtShortDate(dStr) {
    if (!dStr) return '-';
    const d = new Date(String(dStr).replace(' ', 'T'));
    if (isNaN(d)) return dStr;
    return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
  }

  function fmtFullDate(dStr) {
    if (!dStr) return '-';
    const d = new Date(String(dStr).replace(' ', 'T'));
    if (isNaN(d)) return dStr;
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function statusLabel(st) {
    const map = {
      lunas: 'Completed',
      menunggu_pembayaran: 'Pending',
      kadaluarsa: 'Expired',
      dibatalkan: 'Cancelled',
      aktif: 'Active',
      draft: 'Draft',
      selesai: 'Ended',
      digunakan: 'Checked In',
      batal: 'Cancelled',
      tour: 'Tour',
      non_tour: 'Non-Tour',
      theater: 'Theater',
      art_exhibition: 'Art Exhibition',
    };
    return map[st] || String(st || '-').replace(/_/g, ' ');
  }

  function statusClass(st) {
    if (st === 'lunas' || st === 'aktif' || st === 'digunakan') return 'badge-ok';
    if (st === 'menunggu_pembayaran' || st === 'draft') return 'badge-warn';
    if (st === 'kadaluarsa' || st === 'dibatalkan' || st === 'batal' || st === 'selesai') return 'badge-danger';
    return 'badge-purple';
  }

  function showToast(msg, type = 'ok') {
    clearTimeout(toastTimer);
    toastEl.textContent = msg;
    toastEl.className = 'toast ' + type;
    toastEl.hidden = false;
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 3200);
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
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!modalBackdrop.hidden) closeModal();
      if (!profileDropdown.hidden) setDropdown(false);
    }
  });

  function setSidebarOpen(open) {
    sidebar.classList.toggle('open', open);
    sidebarScrim.hidden = !open;
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  menuToggle.onclick = () => setSidebarOpen(!sidebar.classList.contains('open'));
  sidebarScrim.onclick = () => setSidebarOpen(false);

  function setDropdown(open) {
    profileDropdown.hidden = !open;
    profileBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  profileBtn.onclick = (e) => {
    e.stopPropagation();
    setDropdown(profileDropdown.hidden);
  };
  document.addEventListener('click', (e) => {
    if (!profileDropdown.hidden && !e.target.closest('.profile-menu-wrap')) setDropdown(false);
  });

  document.getElementById('refreshBtn').onclick = () => {
    setDropdown(false);
    loadSection(currentSec);
    showToast('Data diperbarui');
  };
  document.getElementById('notifBtn').onclick = () => {
    loadSection(currentSec);
    showToast('Dashboard disinkronkan dengan database');
  };
  document.getElementById('goSettingsBtn').onclick = () => {
    setDropdown(false);
    loadSection('settings');
  };
  document.getElementById('bcHome').onclick = () => loadSection('dashboard');
  document.getElementById('brandHome').onclick = (e) => {
    e.preventDefault();
    loadSection('dashboard');
  };
  document.getElementById('supportBtn').onclick = () => {
    openModal(`
      <div class="panel-head"><h3 id="modalTitle">Contact Support</h3><button type="button" class="btn-soft btn-sm" id="clsSup">Close</button></div>
      <p style="font-size:13.5px;color:var(--muted);line-height:1.6;margin-top:0">
        Butuh bantuan teknis pengelolaan event, stok tiket, atau verifikasi gate ArtHub? Hubungi tim support internal atau buka pratinjau aplikasi customer di bawah.
      </p>
      <div style="display:flex;flex-direction:column;gap:8px;padding:12px;border:1px solid var(--border);border-radius:12px;background:#FAFBFD;font-size:13px;margin-bottom:16px">
        <div><strong>Email Support:</strong> support@arthub.id</div>
        <div><strong>Operational Hours:</strong> Mon–Sun, 08:00–22:00 WIB</div>
      </div>
      <div style="display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap">
        <a href="../home.php" class="btn-soft">Open User App</a>
        <button type="button" class="btn-primary" id="goFbFromSup">View User Feedback</button>
      </div>
    `);
    document.getElementById('clsSup').onclick = closeModal;
    document.getElementById('goFbFromSup').onclick = () => { closeModal(); loadSection('settings'); };
  };

  async function apiGet(url) {
    const res = await fetch(url, { credentials: 'same-origin' });
    const json = await res.json();
    if (res.status === 401 || res.status === 403) { window.location.href = '../login.html#login'; throw new Error('Auth'); }
    return json;
  }

  async function apiPost(url, payload, isFormData = false) {
    const opts = { method: 'POST', credentials: 'same-origin' };
    if (isFormData) {
      opts.body = payload;
    } else {
      opts.headers = { 'Content-Type': 'application/json' };
      opts.body = JSON.stringify(payload);
    }
    const res = await fetch(url, opts);
    return await res.json();
  }

  document.querySelectorAll('#sideNav .side-link').forEach((btn) => {
    btn.onclick = () => {
      setSidebarOpen(false);
      loadSection(btn.dataset.sec);
    };
  });

  const TITLES = {
    dashboard: 'Dashboard',
    event: 'Event',
    stock: 'Ticket Stock',
    orders: 'Orders',
    users: 'User',
    premium: 'Premium Member',
    checkin: 'Check-in E Ticket',
    report: 'Report',
    settings: 'Settings',
  };

  async function loadSection(sec) {
    currentSec = sec;
    const title = TITLES[sec] || 'Dashboard';
    pageTitle.textContent = title;
    bcSep.hidden = sec === 'dashboard';
    bcCur.hidden = sec === 'dashboard';
    bcCur.textContent = title;

    document.querySelectorAll('#sideNav .side-link').forEach((b) => {
      const active = b.dataset.sec === sec;
      b.classList.toggle('active', active);
      if (active) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    });

    view.innerHTML = `<div class="panel" style="color:var(--muted)">Memuat ${esc(title)}...</div>`;
    try {
      if (sec === 'dashboard') await renderDashboard();
      else if (sec === 'event') await renderEvents();
      else if (sec === 'stock') await renderStock();
      else if (sec === 'orders') await renderOrders();
      else if (sec === 'users') await renderUsers();
      else if (sec === 'premium') await renderPremium();
      else if (sec === 'checkin') await renderCheckin();
      else if (sec === 'report') await renderReport();
      else if (sec === 'settings') await renderSettings();
    } catch (e) {
      view.innerHTML = `<div class="panel">Gagal memuat data. Pastikan layanan MySQL & sesi login masih aktif.</div>`;
    }
  }

  /* ==================== 1. DASHBOARD (EXACT FIGMA BENTO) ==================== */
  function buildMarketingDonut(cats) {
    // Map categories into Music / Theater / Exhibition matching Figma
    let music = 0, theater = 0, exhibition = 0;
    cats.forEach((c) => {
      const n = String(c.nama_kategori || '').toLowerCase();
      if (n.includes('music') || n.includes('orchestra')) music += c.qty;
      else if (n.includes('theater')) theater += c.qty;
      else exhibition += c.qty;
    });
    const buckets = [
      { label: 'Music', qty: music, color: '#5570F1' },
      { label: 'Theater', qty: theater, color: '#97A5EB' },
      { label: 'Exhibition', qty: exhibition, color: '#FFCC91' },
    ];
    const total = music + theater + exhibition;
    if (!total) {
      return {
        buckets,
        total,
        svg: `
          <svg width="176" height="176" viewBox="0 0 42 42" role="img" aria-label="No category sales yet">
            <circle cx="21" cy="21" r="14.5" fill="transparent" stroke="#EEF0FA" stroke-width="6.5"/>
          </svg>
        `,
      };
    }
    const circ = 2 * Math.PI * 14.5;
    let offset = 0;
    const arcs = buckets.filter((b) => b.qty > 0).map((b) => {
      const len = (b.qty / total) * circ;
      const seg = `<circle cx="21" cy="21" r="14.5" fill="transparent" stroke="${b.color}" stroke-width="6.5" stroke-dasharray="${len.toFixed(2)} ${(circ - len).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 21 21)"><title>${esc(b.label)}: ${b.qty} tiket</title></circle>`;
      offset += len;
      return seg;
    }).join('');
    return {
      buckets,
      total,
      svg: `
        <svg width="176" height="176" viewBox="0 0 42 42" role="img" aria-label="Category breakdown donut chart">
          <circle cx="21" cy="21" r="14.5" fill="transparent" stroke="#EEF0FA" stroke-width="6.5"/>
          ${arcs}
        </svg>
      `,
    };
  }

  function formatAxisValue(v, isOrders) {
    if (isOrders) return String(Math.round(v));
    if (v >= 1000000) return (v / 1000000).toFixed(1).replace('.0', '') + 'M';
    if (v >= 1000) return Math.round(v / 1000) + 'k';
    return String(Math.round(v));
  }

  function buildSevenSlots(series) {
    const slots = series.slice(-7);
    if (slots.length >= 7) return slots;
    const padded = [...slots];
    const baseDate = slots.length ? new Date(slots[0].date + 'T00:00:00') : new Date();
    let step = 1;
    while (padded.length < 7) {
      const prev = new Date(baseDate);
      prev.setDate(prev.getDate() - step);
      step++;
      const y = prev.getFullYear();
      const m = String(prev.getMonth() + 1).padStart(2, '0');
      const d = String(prev.getDate()).padStart(2, '0');
      padded.unshift({ date: `${y}-${m}-${d}`, sales: 0, orders: 0 });
    }
    return padded;
  }

  async function renderDashboard() {
    const data = await apiGet('../api/admin/dashboard.php');
    const m = data.metrics || {};
    const cats = data.category_breakdown || [];
    const series = buildSevenSlots(data.sales_series || []);
    const recent = data.recent_orders || [];

    notifDot.hidden = !(m.pending_orders > 0);

    const donut = buildMarketingDonut(cats);
    const totalTiers = m.total_tiers || 0;
    const lowStockPct = totalTiers > 0 ? Math.round((m.low_stock_count / totalTiers) * 100) : 0;

    const isOrdersMode = summaryMode === 'orders';
    const values = series.map((s) => (isOrdersMode ? s.orders : s.sales));
    const rawMax = Math.max(...values, isOrdersMode ? 5 : 100000);
    const niceMax = isOrdersMode
      ? Math.ceil(rawMax / 5) * 5
      : Math.ceil(rawMax / 200000) * 200000;
    const ticks = [1, 0.8, 0.6, 0.4, 0.2].map((f) => formatAxisValue(niceMax * f, isOrdersMode));

    const completedPct = m.all_orders > 0 ? Math.round((m.completed_orders / m.all_orders) * 100) : 0;
    const activeCustPct = m.customers > 0 ? Math.round((m.active_customers / m.customers) * 100) : 0;
    const activeEvPct = m.all_events > 0 ? Math.round((m.active_events / m.all_events) * 100) : 0;

    view.innerHTML = `
      <!-- Row 1: 3 KPI Cards (Figma) -->
      <section class="bento-top" aria-label="Ringkasan utama">
        <article class="stat-card">
          <div class="stat-card-top">
            <span class="ico-badge lavender" aria-hidden="true">${ICONS.pie}</span>
            <span class="period-select">This Week ${ICONS.chevDown}</span>
          </div>
          <div class="stat-cols">
            <div>
              <div class="stat-lbl">Sales</div>
              <div class="stat-num-row">
                <span class="stat-val">${rp(m.sales)}</span>
              </div>
            </div>
            <div>
              <div class="stat-lbl">Volume</div>
              <div class="stat-num-row">
                <span class="stat-val">${m.volume || 0}</span>
              </div>
            </div>
          </div>
        </article>

        <article class="stat-card">
          <div class="stat-card-top">
            <span class="ico-badge peach" aria-hidden="true">${ICONS.users}</span>
            <span class="period-select">This Week ${ICONS.chevDown}</span>
          </div>
          <div class="stat-cols">
            <div>
              <div class="stat-lbl">Customers</div>
              <div class="stat-num-row">
                <span class="stat-val">${m.customers || 0}</span>
                <span class="stat-delta">+${activeCustPct}%</span>
              </div>
            </div>
            <div>
              <div class="stat-lbl">Active</div>
              <div class="stat-num-row">
                <span class="stat-val">${m.active_customers || 0}</span>
                <span class="stat-delta">${m.premium_count || 0} prem</span>
              </div>
            </div>
          </div>
        </article>

        <article class="stat-card">
          <div class="stat-card-top">
            <span class="ico-badge peach" aria-hidden="true">${ICONS.bag}</span>
            <span class="period-select">This Week ${ICONS.chevDown}</span>
          </div>
          <div class="stat-cols cols-3">
            <div>
              <div class="stat-lbl">All Orders</div>
              <div class="stat-num-row"><span class="stat-val">${m.all_orders || 0}</span></div>
            </div>
            <div>
              <div class="stat-lbl">Pending</div>
              <div class="stat-num-row"><span class="stat-val">${m.pending_orders || 0}</span></div>
            </div>
            <div>
              <div class="stat-lbl">Completed</div>
              <div class="stat-num-row">
                <span class="stat-val">${m.completed_orders || 0}</span>
                <span class="stat-delta">${completedPct}%</span>
              </div>
            </div>
          </div>
        </article>
      </section>

      <!-- Row 2: Bento 2fr Left + 1fr Right Recent Orders -->
      <section class="bento-main" aria-label="Analitik dan pesanan terbaru">
        <div class="bento-left">
          <div class="bento-mid-row">
            <!-- Marketing Donut -->
            <article class="panel marketing-card">
              <div>
                <div class="panel-head" style="margin-bottom:10px">
                  <h3>Marketing</h3>
                  <span class="period-select">This Week ${ICONS.chevDown}</span>
                </div>
                <div class="legend-row">
                  ${donut.buckets.map((b) => `
                    <span class="legend-item">
                      <span class="legend-dot" style="background:${b.color}"></span>
                      <span>${esc(b.label)}${donut.total ? ` (${b.qty})` : ''}</span>
                    </span>
                  `).join('')}
                </div>
              </div>
              <div class="donut-stage">
                ${donut.svg}
                ${donut.total ? `<div class="donut-center-meta"><strong>${donut.total}</strong><span>Tickets</span></div>` : ''}
              </div>
            </article>

            <!-- Stacked Hero Purple + Low Stock Card -->
            <div class="bento-stack">
              <article class="stat-card purple-hero" style="cursor:pointer" id="heroEventsCard">
                <div class="stat-card-top">
                  <span class="ico-badge glass" aria-hidden="true">${ICONS.folder}</span>
                </div>
                <div class="stat-cols">
                  <div>
                    <div class="stat-lbl">All Event</div>
                    <div class="stat-num-row">
                      <span class="stat-val">${m.all_events || 0}</span>
                      <span class="stat-delta">+${activeEvPct}%</span>
                    </div>
                  </div>
                  <div>
                    <div class="stat-lbl">Active</div>
                    <div class="stat-num-row">
                      <span class="stat-val">${m.active_events || 0}</span>
                      <span class="stat-delta">Live</span>
                    </div>
                  </div>
                </div>
              </article>

              <article class="stat-card" style="cursor:pointer" id="lowStockCard">
                <div class="stat-card-top">
                  <span class="ico-badge peach" aria-hidden="true">${ICONS.cart}</span>
                  <span class="period-select">This Week ${ICONS.chevDown}</span>
                </div>
                <div class="stat-cols">
                  <div>
                    <div class="stat-lbl danger">Low Stock</div>
                    <div class="stat-num-row">
                      <span class="stat-val">${lowStockPct}%</span>
                      <span class="stat-delta" style="color:${m.low_stock_count ? 'var(--danger)' : '#519C66'}">${m.low_stock_count || 0} tier</span>
                    </div>
                  </div>
                  <div>
                    <div class="stat-lbl">Customers</div>
                    <div class="stat-num-row">
                      <span class="stat-val">${m.customers || 0}</span>
                    </div>
                  </div>
                </div>
              </article>
            </div>
          </div>

          <!-- Summary Vertical Track Bar Chart -->
          <article class="panel">
            <div class="panel-head" style="margin-bottom:10px">
              <div class="summary-head-left">
                <h3>Summary</h3>
                <button type="button" class="pill-filter" id="toggleSummaryMode" aria-label="Ganti metrik grafik Summary">
                  <span>${isOrdersMode ? 'Orders' : 'Sales'}</span>
                  ${ICONS.chevDown}
                </button>
              </div>
              <span class="period-select" style="color:var(--text-strong)">Last 7 Days ${ICONS.chevDown}</span>
            </div>

            <div class="summary-chart-wrap">
              <div class="y-axis" aria-hidden="true">
                ${ticks.map((tk) => `<span>${esc(tk)}</span>`).join('')}
              </div>
              <div class="track-bars">
                ${series.map((s) => {
                  const val = isOrdersMode ? s.orders : s.sales;
                  const pct = val > 0 ? Math.max(6, Math.min(100, Math.round((val / niceMax) * 100))) : 0;
                  const tip = isOrdersMode ? `${s.orders} order (${s.date})` : `${rp(s.sales)} (${s.date})`;
                  return `
                    <div class="track-col" title="${esc(tip)}">
                      <div class="track-rail">
                        <div class="track-fill" style="height:${pct}%"></div>
                      </div>
                      <span class="track-lbl">${esc(fmtShortDate(s.date))}</span>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          </article>
        </div>

        <!-- Right Column: Recent Orders Full-Height -->
        <aside class="panel recent-panel" aria-label="Recent Orders">
          <div class="panel-head">
            <h3>Recent Orders</h3>
            ${recent.length ? `<button type="button" class="btn-link" id="dashSeeOrders">See All</button>` : ''}
          </div>
          ${recent.length ? `
            <div class="recent-list">
              ${recent.slice(0, 7).map((r) => `
                <div class="recent-item" data-rec-ord="${esc(r.kode_pesan)}" tabindex="0" role="button">
                  <img class="recent-thumb" src="${esc(r.poster_src || '../assets/img/default-poster.jpg')}" alt="">
                  <div class="recent-info">
                    <div class="recent-title">${esc(r.nama_event)}</div>
                    <div class="recent-sub">${esc(r.nama_lengkap)} • ${esc(r.nama_tiket)} ×${r.quantity}</div>
                    <div class="recent-price">${rp(r.total)}</div>
                  </div>
                  <div class="recent-right">
                    <span class="recent-date">${esc(fmtFullDate(r.tgl_pesan))}</span>
                    <span class="badge ${statusClass(r.status)}">${esc(statusLabel(r.status))}</span>
                  </div>
                </div>
              `).join('')}
            </div>
          ` : `
            <div class="recent-empty">
              <div class="empty-circle" aria-hidden="true">${ICONS.bagEmpty}</div>
              <h4>No Orders Yet?</h4>
              <p>Add products to your store and start selling to see orders here.</p>
            </div>
          `}
        </aside>
      </section>
    `;

    document.getElementById('heroEventsCard').onclick = () => loadSection('event');
    document.getElementById('lowStockCard').onclick = () => loadSection('stock');
    document.getElementById('toggleSummaryMode').onclick = () => {
      summaryMode = summaryMode === 'sales' ? 'orders' : 'sales';
      renderDashboard();
    };
    const seeAll = document.getElementById('dashSeeOrders');
    if (seeAll) seeAll.onclick = () => loadSection('orders');
    document.querySelectorAll('[data-rec-ord]').forEach((row) => {
      row.onclick = () => loadSection('orders');
      row.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); loadSection('orders'); } };
    });
  }

  /* ==================== 2. EVENT MANAGEMENT ==================== */
  async function renderEvents() {
    const data = await apiGet('../api/admin/events.php');
    const events = data.events || [];
    const cats = data.categories || [];
    const venues = data.venues || [];

    function openCreateModal() {
      openModal(`
        <div class="panel-head"><h3 id="modalTitle">Tambah Event Baru</h3><button type="button" class="btn-soft btn-sm" id="clsMod">Close</button></div>
        <form id="createEvForm" enctype="multipart/form-data">
          <div class="field-blk"><label for="ceName">Nama Event</label><input id="ceName" class="input" name="nama_event" required></div>
          <div class="form-grid">
            <div class="field-blk"><label for="ceCat">Kategori</label>
              <select id="ceCat" class="input" name="id_kategori">${cats.map((c) => `<option value="${c.id_kategori}">${esc(c.nama_kategori)}</option>`).join('')}</select>
            </div>
            <div class="field-blk"><label for="ceType">Tipe Event</label>
              <select id="ceType" class="input" name="tipe_event">
                <option value="tour">Tour</option><option value="non_tour">Non-Tour</option>
                <option value="theater">Theater</option><option value="art_exhibition">Art Exhibition</option>
              </select>
            </div>
          </div>
          <div class="form-grid">
            <div class="field-blk"><label for="ceStatus">Status</label>
              <select id="ceStatus" class="input" name="status"><option value="aktif">Active</option><option value="draft">Draft</option><option value="selesai">Ended</option></select>
            </div>
            <div class="field-blk"><label for="cePosterUrl">Nama File Poster</label><input id="cePosterUrl" class="input" name="poster_url" value="default-poster.jpg"></div>
          </div>
          <div class="field-blk"><label for="cePosterFile">Upload Poster Baru (Opsional)</label><input id="cePosterFile" type="file" class="input" name="poster" accept="image/*" style="padding-top:8px"></div>
          <div class="field-blk"><label for="ceDesc">Deskripsi</label><textarea id="ceDesc" class="input" name="deskripsi" rows="3"></textarea></div>
          <hr style="border:0;border-top:1px solid var(--border);margin:12px 0">
          <strong style="font-size:13px">Jadwal & Tiket Awal</strong>
          <div class="form-grid" style="margin-top:8px">
            <div class="field-blk"><label>Venue</label>
              <select class="input" name="id_venue">${venues.map((v) => `<option value="${v.id_venue}">${esc(v.nama_venue)} (${esc(v.kota)})</option>`).join('')}</select>
            </div>
            <div class="field-blk"><label>Tanggal Event</label><input class="input" type="date" name="tgl_event" required value="2026-10-15"></div>
          </div>
          <div class="form-grid">
            <div class="field-blk"><label>Jam Mulai</label><input class="input" type="time" name="jam_mulai" value="19:00"></div>
            <div class="field-blk"><label>Jam Selesai</label><input class="input" type="time" name="jam_selesai" value="22:00"></div>
          </div>
          <div class="form-grid">
            <div class="field-blk"><label>Nama Kategori Tiket</label><input class="input" name="tier_name" value="Reguler" required></div>
            <div class="field-blk"><label>Harga (Rp)</label><input class="input" type="number" name="tier_price" value="350000" required></div>
          </div>
          <div class="form-grid">
            <div class="field-blk"><label>Stok Awal</label><input class="input" type="number" name="tier_stock" value="50" required></div>
            <div class="field-blk"><label>Batas Low Stock</label><input class="input" type="number" name="tier_min" value="5" required></div>
          </div>
          <input type="hidden" name="action" value="create_event">
          <button type="submit" class="btn-primary" style="width:100%;justify-content:center">Simpan Event</button>
        </form>
      `);
      document.getElementById('clsMod').onclick = closeModal;
      document.getElementById('createEvForm').onsubmit = async (e) => {
        e.preventDefault();
        const res = await apiPost('../api/admin/events.php', new FormData(e.target), true);
        if (res.success) { showToast(res.message); closeModal(); renderEvents(); }
        else showToast(res.message || 'Gagal menyimpan', 'err');
      };
    }

    function openEditModal(ev) {
      openModal(`
        <div class="panel-head"><h3 id="modalTitle">Edit Event</h3><button type="button" class="btn-soft btn-sm" id="clsEd">Close</button></div>
        <form id="editEvForm" enctype="multipart/form-data">
          <input type="hidden" name="action" value="update_event">
          <input type="hidden" name="id_event" value="${ev.id_event}">
          <div class="field-blk"><label>Nama Event</label><input class="input" name="nama_event" value="${esc(ev.nama_event)}" required></div>
          <div class="form-grid">
            <div class="field-blk"><label>Kategori</label>
              <select class="input" name="id_kategori">${cats.map((c) => `<option value="${c.id_kategori}" ${c.id_kategori === ev.id_kategori ? 'selected' : ''}>${esc(c.nama_kategori)}</option>`).join('')}</select>
            </div>
            <div class="field-blk"><label>Tipe</label>
              <select class="input" name="tipe_event">
                ${['tour', 'non_tour', 'theater', 'art_exhibition'].map((tp) => `<option value="${tp}" ${tp === ev.tipe_event ? 'selected' : ''}>${esc(statusLabel(tp))}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-grid">
            <div class="field-blk"><label>Status</label>
              <select class="input" name="status">
                ${['aktif', 'draft', 'selesai'].map((st) => `<option value="${st}" ${st === ev.status ? 'selected' : ''}>${esc(statusLabel(st))}</option>`).join('')}
              </select>
            </div>
            <div class="field-blk"><label>Poster URL</label><input class="input" name="poster_url" value="${esc(ev.poster_url || '')}"></div>
          </div>
          <div class="field-blk"><label>Deskripsi</label><textarea class="input" name="deskripsi" rows="3">${esc(ev.deskripsi || '')}</textarea></div>
          <button type="submit" class="btn-primary" style="width:100%;justify-content:center">Simpan Perubahan</button>
        </form>
      `);
      document.getElementById('clsEd').onclick = closeModal;
      document.getElementById('editEvForm').onsubmit = async (e) => {
        e.preventDefault();
        const res = await apiPost('../api/admin/events.php', new FormData(e.target), true);
        if (res.success) { showToast(res.message); closeModal(); renderEvents(); }
        else showToast(res.message || 'Gagal update', 'err');
      };
    }

    function openScheduleModal(ev) {
      openModal(`
        <div class="panel-head"><h3 id="modalTitle">Jadwal & Tiket: ${esc(ev.nama_event)}</h3><button type="button" class="btn-soft btn-sm" id="clsSch">Close</button></div>
        <div style="margin-bottom:14px">
          ${ev.schedules.map((s) => `
            <div style="border:1px solid var(--border);border-radius:12px;padding:12px;margin-bottom:8px">
              <strong>${esc(s.nama_venue)}, ${esc(s.kota)}</strong> — ${esc(s.tgl_event)} (${esc(s.jam_mulai.slice(0, 5))})
              <div style="font-size:12px;color:var(--muted);margin-top:4px">
                ${s.tickets.map((t) => `${esc(t.nama_kategori)}: ${rp(t.harga_satuan)} (stok ${t.stok})`).join(' • ') || 'Belum ada tier tiket'}
              </div>
              <form class="addTierInline" data-jid="${s.id_jadwal}" style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">
                <input class="input input-sm" name="nama_kategori" placeholder="Tier (VIP)" required style="width:120px">
                <input class="input input-sm" name="harga_satuan" type="number" placeholder="Harga" required style="width:110px">
                <input class="input input-sm" name="stok" type="number" placeholder="Stok" required style="width:75px">
                <button type="submit" class="btn-soft btn-sm">Add Tier</button>
              </form>
            </div>
          `).join('') || '<p style="color:var(--muted)">Belum ada jadwal.</p>'}
        </div>
        <form id="addSchForm" style="border-top:1px solid var(--border);padding-top:12px">
          <strong style="font-size:13px">Tambah Jadwal Baru</strong>
          <div class="form-grid" style="margin-top:8px">
            <div class="field-blk"><label>Venue</label>
              <select class="input" name="id_venue">${venues.map((v) => `<option value="${v.id_venue}">${esc(v.nama_venue)} (${esc(v.kota)})</option>`).join('')}</select>
            </div>
            <div class="field-blk"><label>Tanggal</label><input class="input" type="date" name="tgl_event" required></div>
          </div>
          <div class="form-grid">
            <div class="field-blk"><label>Mulai</label><input class="input" type="time" name="jam_mulai" value="19:00"></div>
            <div class="field-blk"><label>Selesai</label><input class="input" type="time" name="jam_selesai" value="22:00"></div>
          </div>
          <button type="submit" class="btn-primary btn-sm">Tambah Jadwal</button>
        </form>
      `);
      document.getElementById('clsSch').onclick = closeModal;
      document.getElementById('addSchForm').onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const res = await apiPost('../api/admin/events.php', {
          action: 'add_schedule',
          id_event: ev.id_event,
          id_venue: Number(fd.get('id_venue')),
          tgl_event: fd.get('tgl_event'),
          jam_mulai: fd.get('jam_mulai'),
          jam_selesai: fd.get('jam_selesai'),
        });
        if (res.success) { showToast(res.message); closeModal(); renderEvents(); }
        else showToast(res.message, 'err');
      };
      document.querySelectorAll('.addTierInline').forEach((f) => {
        f.onsubmit = async (e) => {
          e.preventDefault();
          const fd = new FormData(f);
          const res = await apiPost('../api/admin/events.php', {
            action: 'add_ticket_category',
            id_jadwal: Number(f.dataset.jid),
            nama_kategori: fd.get('nama_kategori'),
            harga_satuan: Number(fd.get('harga_satuan')),
            stok: Number(fd.get('stok')),
            stok_min: 5,
          });
          if (res.success) { showToast(res.message); closeModal(); renderEvents(); }
          else showToast(res.message, 'err');
        };
      });
    }

    view.innerHTML = `
      <div class="panel">
        <div class="panel-head">
          <h3>Daftar Event (${events.length})</h3>
          <button type="button" class="btn-primary" id="newEvBtn">${ICONS.plus} Tambah Event</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Poster</th><th>Nama Event</th><th>Kategori</th><th>Tipe</th><th>Status</th><th>Jadwal</th><th>Terjual</th><th>Aksi</th></tr></thead>
            <tbody>
              ${events.map((ev) => `
                <tr>
                  <td><img class="thumb-sm" src="${esc(ev.poster_src)}" alt="${esc(ev.nama_event)}"></td>
                  <td><strong>${esc(ev.nama_event)}</strong></td>
                  <td>${esc(ev.nama_kategori)}</td>
                  <td><span class="badge badge-purple">${esc(statusLabel(ev.tipe_event))}</span></td>
                  <td><span class="badge ${statusClass(ev.status)}">${esc(statusLabel(ev.status))}</span></td>
                  <td>${ev.schedules.length} jadwal</td>
                  <td>${ev.total_terjual}</td>
                  <td style="white-space:nowrap">
                    <button type="button" class="btn-soft btn-sm" data-sch-ev="${ev.id_event}">Jadwal</button>
                    <button type="button" class="btn-soft btn-sm" data-ed-ev="${ev.id_event}">Edit</button>
                    <button type="button" class="btn-danger btn-sm" data-del-ev="${ev.id_event}">Hapus</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
    document.getElementById('newEvBtn').onclick = openCreateModal;
    document.querySelectorAll('[data-ed-ev]').forEach((b) => {
      b.onclick = () => openEditModal(events.find((x) => x.id_event === Number(b.dataset.edEv)));
    });
    document.querySelectorAll('[data-sch-ev]').forEach((b) => {
      b.onclick = () => openScheduleModal(events.find((x) => x.id_event === Number(b.dataset.schEv)));
    });
    document.querySelectorAll('[data-del-ev]').forEach((b) => {
      b.onclick = async () => {
        if (!confirm('Hapus event ini? (Jika sudah ada pesanan, status menjadi Ended)')) return;
        const res = await apiPost('../api/admin/events.php', { action: 'delete_event', id_event: Number(b.dataset.delEv) });
        if (res.success) { showToast(res.message); renderEvents(); }
        else showToast(res.message, 'err');
      };
    });
  }

  /* ==================== 3. TICKET STOCK ==================== */
  async function renderStock() {
    const data = await apiGet('../api/admin/stock.php');
    const items = data.items || [];
    view.innerHTML = `
      <div class="panel">
        <div class="panel-head"><h3>Manajemen Stok Tiket (${items.length})</h3></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Event</th><th>Jadwal / Venue</th><th>Tier</th><th>Harga (Rp)</th><th>Stok</th><th>Min</th><th>Status</th><th>Simpan</th></tr></thead>
            <tbody>
              ${items.map((it) => `
                <tr data-kt-id="${it.id_kategori_tiket}">
                  <td><strong>${esc(it.nama_event)}</strong></td>
                  <td>${esc(fmtFullDate(it.tgl_event))}<br><small style="color:var(--muted)">${esc(it.nama_venue)}</small></td>
                  <td><span class="badge badge-purple">${esc(it.nama_kategori)}</span></td>
                  <td><input class="input input-sm" type="number" aria-label="Harga ${esc(it.nama_kategori)}" data-f="harga" value="${it.harga_satuan}" style="width:115px"></td>
                  <td><input class="input input-sm" type="number" aria-label="Stok ${esc(it.nama_kategori)}" data-f="stok" value="${it.stok}" style="width:76px"></td>
                  <td><input class="input input-sm" type="number" aria-label="Min stok ${esc(it.nama_kategori)}" data-f="min" value="${it.stok_min}" style="width:70px"></td>
                  <td>${it.is_low ? `<span class="badge badge-danger">Low Stock</span>` : `<span class="badge badge-ok">In Stock</span>`}</td>
                  <td><button type="button" class="btn-primary btn-sm" data-save-kt="${it.id_kategori_tiket}">Simpan</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
    document.querySelectorAll('[data-save-kt]').forEach((b) => {
      b.onclick = async () => {
        const row = b.closest('tr');
        const res = await apiPost('../api/admin/stock.php', {
          id_kategori_tiket: Number(b.dataset.saveKt),
          harga_satuan: Number(row.querySelector('[data-f="harga"]').value),
          stok: Number(row.querySelector('[data-f="stok"]').value),
          stok_min: Number(row.querySelector('[data-f="min"]').value),
        });
        if (res.success) { showToast(res.message); renderStock(); }
        else showToast(res.message, 'err');
      };
    });
  }

  /* ==================== 4. ORDERS ==================== */
  async function renderOrders(filterStatus = 'all') {
    const data = await apiGet(`../api/admin/orders.php?status=${encodeURIComponent(filterStatus)}`);
    const orders = data.orders || [];
    const filterTabs = [
      { key: 'all', label: 'All' },
      { key: 'menunggu_pembayaran', label: 'Pending' },
      { key: 'lunas', label: 'Completed' },
      { key: 'kadaluarsa', label: 'Expired' },
      { key: 'dibatalkan', label: 'Cancelled' },
    ];
    view.innerHTML = `
      <div class="panel">
        <div class="panel-head">
          <h3>Daftar Pemesanan (${orders.length})</h3>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            ${filterTabs.map((ft) => `
              <button type="button" class="btn-sm ${ft.key === filterStatus ? 'btn-primary' : 'btn-soft'}" data-ost="${ft.key}">${esc(ft.label)}</button>
            `).join('')}
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Kode</th><th>Customer</th><th>Event & Tier</th><th>Metode</th><th>Total</th><th>Status</th><th>Aksi</th></tr></thead>
            <tbody>
              ${orders.map((o) => `
                <tr>
                  <td><strong>${esc(o.kode_pesan)}</strong><br><small style="color:var(--muted)">${esc(fmtFullDate(o.tgl_pesan))}</small></td>
                  <td>${esc(o.nama_lengkap)}<br><small style="color:var(--muted)">${esc(o.user_email)}</small></td>
                  <td>${esc(o.nama_event)}<br><small style="color:var(--muted)">${esc(o.nama_tiket)} (${o.quantity}x)</small></td>
                  <td>${esc(o.nama_metode || '-')}</td>
                  <td><strong>${rp(o.total)}</strong></td>
                  <td><span class="badge ${statusClass(o.status)}">${esc(statusLabel(o.status))}</span></td>
                  <td style="white-space:nowrap">
                    <button type="button" class="btn-soft btn-sm" data-det-ord="${esc(o.kode_pesan)}">Detail</button>
                    ${o.status === 'menunggu_pembayaran' ? `<button type="button" class="btn-ok btn-sm" data-acc-ord="${esc(o.kode_pesan)}">Confirm</button>` : ''}
                    ${['menunggu_pembayaran', 'lunas'].includes(o.status) ? `<button type="button" class="btn-danger btn-sm" data-can-ord="${esc(o.kode_pesan)}">Cancel</button>` : ''}
                  </td>
                </tr>
              `).join('') || `<tr><td colspan="7" style="text-align:center;color:var(--muted);padding:24px">Tidak ada pesanan pada filter ini.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
    document.querySelectorAll('[data-ost]').forEach((b) => { b.onclick = () => renderOrders(b.dataset.ost); });
    document.querySelectorAll('[data-det-ord]').forEach((b) => {
      b.onclick = () => {
        const o = orders.find((x) => x.kode_pesan === b.dataset.detOrd);
        openModal(`
          <div class="panel-head"><h3 id="modalTitle">Detail Order ${esc(o.kode_pesan)}</h3><button type="button" class="btn-soft btn-sm" id="clsOrd">Close</button></div>
          <p style="margin-top:0"><strong>${esc(o.nama_event)}</strong> (${esc(o.nama_tiket)} × ${o.quantity})</p>
          <p style="font-size:13px;color:var(--muted)">Customer: ${esc(o.nama_lengkap)} (${esc(o.user_hp)})</p>
          <p style="font-size:13px">Subtotal ${rp(o.subtotal)} + Pajak ${rp(o.pajak_lokal)} + Proteksi ${rp(o.proteksi)} = <strong>${rp(o.total)}</strong></p>
          <hr style="border:0;border-top:1px solid var(--border);margin:12px 0">
          <strong>E-Tiket (${o.tickets.length})</strong>
          ${o.tickets.map((tk) => `
            <div style="padding:10px;border:1px solid var(--border);border-radius:10px;margin-top:6px;display:flex;justify-content:space-between;align-items:center;gap:8px">
              <span><strong>${esc(tk.kode_tiket)}</strong> — ${esc(tk.nama_pemegang)} (${esc(tk.nik)})</span>
              <span class="badge ${statusClass(tk.status)}">${esc(statusLabel(tk.status))}</span>
            </div>
          `).join('')}
        `);
        document.getElementById('clsOrd').onclick = closeModal;
      };
    });
    document.querySelectorAll('[data-acc-ord]').forEach((b) => {
      b.onclick = async () => {
        const res = await apiPost('../api/admin/orders.php', { action: 'confirm', kode_pesan: b.dataset.accOrd });
        if (res.success) { showToast(res.message); renderOrders(filterStatus); } else showToast(res.message, 'err');
      };
    });
    document.querySelectorAll('[data-can-ord]').forEach((b) => {
      b.onclick = async () => {
        if (!confirm('Batalkan pesanan ini dan kembalikan stok tiket?')) return;
        const res = await apiPost('../api/admin/orders.php', { action: 'cancel', kode_pesan: b.dataset.canOrd });
        if (res.success) { showToast(res.message); renderOrders(filterStatus); } else showToast(res.message, 'err');
      };
    });
  }

  /* ==================== 5. USERS & 6. PREMIUM ==================== */
  async function renderUsers() {
    const data = await apiGet('../api/admin/users.php');
    const users = data.users || [];
    view.innerHTML = `
      <div class="panel">
        <div class="panel-head"><h3>Pengguna Terdaftar (${users.length})</h3></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>ID</th><th>Nama</th><th>Email / HP</th><th>Role</th><th>Order</th><th>Total Belanja</th><th>Membership</th><th>Aksi</th></tr></thead>
            <tbody>
              ${users.map((u) => `
                <tr>
                  <td>#${u.id_pengguna}</td>
                  <td><strong>${esc(u.nama_lengkap)}</strong></td>
                  <td>${esc(u.email)}<br><small style="color:var(--muted)">${esc(u.no_hp)}</small></td>
                  <td><span class="badge ${u.role === 'admin' ? 'badge-purple' : 'badge-ok'}">${esc(u.role === 'admin' ? 'Admin' : 'Customer')}</span></td>
                  <td>${u.order_count}</td>
                  <td>${rp(u.total_spent)}</td>
                  <td>${u.is_premium ? `<span class="badge badge-warn">Premium</span>` : `<span style="color:var(--muted)">Standard</span>`}</td>
                  <td style="white-space:nowrap">
                    <button type="button" class="btn-soft btn-sm" data-prem-u="${u.id_pengguna}" data-prem-next="${u.is_premium ? 0 : 1}">
                      ${u.is_premium ? 'Cabut Premium' : 'Set Premium'}
                    </button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
    document.querySelectorAll('[data-prem-u]').forEach((b) => {
      b.onclick = async () => {
        const res = await apiPost('../api/admin/users.php', {
          action: 'toggle_premium',
          id_pengguna: Number(b.dataset.premU),
          active: b.dataset.premNext === '1',
        });
        if (res.success) { showToast(res.message); renderUsers(); } else showToast(res.message, 'err');
      };
    });
  }

  async function renderPremium() {
    const data = await apiGet('../api/admin/users.php');
    const users = data.users || [];
    const prems = users.filter((u) => u.is_premium);
    view.innerHTML = `
      <div class="kpi-grid">
        <article class="stat-card">
          <div class="stat-card-top"><span class="ico-badge lavender">${ICONS.crown}</span></div>
          <div><div class="stat-lbl">Active Premium</div><div class="stat-val">${prems.length}</div></div>
        </article>
        <article class="stat-card">
          <div class="stat-card-top"><span class="ico-badge peach">${ICONS.users}</span></div>
          <div><div class="stat-lbl">Standard Accounts</div><div class="stat-val">${users.length - prems.length}</div></div>
        </article>
        <article class="stat-card">
          <div class="stat-card-top"><span class="ico-badge peach">${ICONS.card}</span></div>
          <div><div class="stat-lbl">Membership Rate</div><div class="stat-val">Rp500.000 / 2 bln</div></div>
        </article>
      </div>
      <div class="panel">
        <div class="panel-head"><h3>Member Premium Aktif</h3></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Nama</th><th>Email</th><th>Paket</th><th>Mulai</th><th>Berakhir</th><th>Bookmark</th><th>Aksi</th></tr></thead>
            <tbody>
              ${prems.map((u) => `
                <tr>
                  <td><strong>${esc(u.nama_lengkap)}</strong></td>
                  <td>${esc(u.email)}</td>
                  <td>${esc(u.premium?.plan || 'Premium 2 Months')}</td>
                  <td>${esc(u.premium?.started_at || '-')}</td>
                  <td>${esc(u.premium?.expires_at || '-')}</td>
                  <td>${u.bookmark_count} event</td>
                  <td><button type="button" class="btn-danger btn-sm" data-rev-p="${u.id_pengguna}">Nonaktifkan</button></td>
                </tr>
              `).join('') || `<tr><td colspan="7" style="text-align:center;color:var(--muted);padding:24px">Belum ada member premium aktif.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
    document.querySelectorAll('[data-rev-p]').forEach((b) => {
      b.onclick = async () => {
        const res = await apiPost('../api/admin/users.php', { action: 'toggle_premium', id_pengguna: Number(b.dataset.revP), active: false });
        if (res.success) { showToast(res.message); renderPremium(); }
      };
    });
  }

  /* ==================== 7. CHECK-IN E-TICKET ==================== */
  async function renderCheckin(lookupCode = '') {
    const q = lookupCode ? `?kode_tiket=${encodeURIComponent(lookupCode)}` : '';
    const data = await apiGet('../api/admin/checkin.php' + q);
    const st = data.stats || { total_tickets: 0, checked_in: 0, remaining_active: 0 };
    const found = data.ticket;
    const list = data.tickets || [];

    view.innerHTML = `
      <div class="kpi-grid">
        <article class="stat-card">
          <div class="stat-card-top"><span class="ico-badge lavender">${ICONS.ticket}</span></div>
          <div><div class="stat-lbl">Total E-Tickets</div><div class="stat-val">${st.total_tickets}</div></div>
        </article>
        <article class="stat-card">
          <div class="stat-card-top"><span class="ico-badge peach">${ICONS.checkCircle}</span></div>
          <div><div class="stat-lbl">Checked In</div><div class="stat-val" style="color:var(--ok)">${st.checked_in}</div></div>
        </article>
        <article class="stat-card">
          <div class="stat-card-top"><span class="ico-badge peach">${ICONS.clock}</span></div>
          <div><div class="stat-lbl">Active (Unused)</div><div class="stat-val" style="color:var(--purple)">${st.remaining_active}</div></div>
        </article>
      </div>

      <div class="panel">
        <div class="panel-head"><h3>Verifikasi & Check-in Gate</h3></div>
        <form id="chkForm" style="display:flex;gap:10px;flex-wrap:wrap">
          <input class="input" id="chkInput" aria-label="Kode E-Tiket" placeholder="Masukkan atau scan kode tiket (contoh: TKT-OAS-0001)" value="${esc(lookupCode)}" style="flex:1;min-width:240px" required>
          <button type="submit" class="btn-soft">Cek Tiket</button>
          <button type="button" class="btn-primary" id="chkDoBtn">Confirm Check-In</button>
        </form>
        ${lookupCode && !found ? `<div class="badge badge-danger" style="margin-top:12px;padding:8px 14px">Tiket "${esc(lookupCode)}" tidak ditemukan.</div>` : ''}
        ${found ? `
          <div style="margin-top:14px;padding:14px;border:1px solid var(--border-strong);border-radius:12px;background:#FAFBFD">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
              <strong style="font-size:15.5px">${esc(found.kode_tiket)} — ${esc(found.nama_pemegang)}</strong>
              <span class="badge ${statusClass(found.ticket_status)}">${esc(statusLabel(found.ticket_status))}</span>
            </div>
            <div style="font-size:13px;color:var(--muted);margin-top:4px">${esc(found.nama_event)} • ${esc(found.nama_tiket)} • ${esc(found.nama_venue)}</div>
            <div style="font-size:13px;margin-top:4px">NIK: ${esc(found.nik)} • Order: ${esc(found.kode_pesan)} (${esc(statusLabel(found.order_status))})</div>
            ${found.waktu_checkin ? `<div style="color:var(--ok);font-weight:600;margin-top:6px">Waktu Check-in: ${esc(found.waktu_checkin)}</div>` : ''}
          </div>
        ` : ''}
      </div>

      <div class="panel">
        <div class="panel-head"><h3>Daftar E-Tiket Terbaru</h3></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Kode Tiket</th><th>Pemegang</th><th>NIK</th><th>Event</th><th>Tier</th><th>Status</th><th>Waktu Check-in</th><th>Aksi</th></tr></thead>
            <tbody>
              ${list.map((tk) => `
                <tr>
                  <td><strong>${esc(tk.kode_tiket)}</strong></td>
                  <td>${esc(tk.nama_pemegang)}</td>
                  <td>${esc(tk.nik)}</td>
                  <td>${esc(tk.nama_event)}</td>
                  <td>${esc(tk.nama_tiket)}</td>
                  <td><span class="badge ${statusClass(tk.status)}">${esc(statusLabel(tk.status))}</span></td>
                  <td>${esc(tk.waktu_checkin || '-')}</td>
                  <td>${tk.status === 'aktif' ? `<button type="button" class="btn-ok btn-sm" data-quick-chk="${esc(tk.kode_tiket)}">Check-in</button>` : '-'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
    document.getElementById('chkForm').onsubmit = (e) => {
      e.preventDefault();
      renderCheckin(document.getElementById('chkInput').value.trim());
    };
    document.getElementById('chkDoBtn').onclick = async () => {
      const code = document.getElementById('chkInput').value.trim();
      if (!code) { showToast('Masukkan kode tiket', 'err'); return; }
      const res = await apiPost('../api/admin/checkin.php', { kode_tiket: code });
      if (res.success) { showToast(res.message); renderCheckin(code); }
      else { showToast(res.message || 'Check-in gagal', 'err'); renderCheckin(code); }
    };
    document.querySelectorAll('[data-quick-chk]').forEach((b) => {
      b.onclick = async () => {
        const res = await apiPost('../api/admin/checkin.php', { kode_tiket: b.dataset.quickChk });
        if (res.success) { showToast(res.message); renderCheckin(b.dataset.quickChk); }
        else showToast(res.message || 'Gagal check-in', 'err');
      };
    });
  }

  /* ==================== 8. REPORT ==================== */
  async function renderReport() {
    const data = await apiGet('../api/admin/report.php');
    const byEvent = data.by_event || [];
    const byMethod = data.by_method || [];
    view.innerHTML = `
      <div class="panel">
        <div class="panel-head">
          <h3>Laporan Pendapatan per Event</h3>
          <a href="../api/admin/report.php?export=csv" class="btn-primary">${ICONS.download} Export CSV</a>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Event</th><th>Kategori</th><th>Tiket Terjual</th><th>Ticket Revenue</th><th>Gross Revenue</th></tr></thead>
            <tbody>
              ${byEvent.map((e) => `
                <tr>
                  <td><strong>${esc(e.nama_event)}</strong></td>
                  <td>${esc(e.nama_kategori)}</td>
                  <td>${e.tickets_sold}</td>
                  <td>${rp(e.ticket_revenue)}</td>
                  <td><strong>${rp(e.gross_revenue)}</strong></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head"><h3>Ringkasan per Metode Pembayaran</h3></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Metode</th><th>Grup</th><th>Jumlah Transaksi</th><th>Total Lunas</th></tr></thead>
            <tbody>
              ${byMethod.map((m) => `
                <tr>
                  <td><strong>${esc(m.nama_metode)}</strong></td>
                  <td>${esc(m.grup)}</td>
                  <td>${m.tx_count}</td>
                  <td><strong>${rp(m.total_amount)}</strong></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  /* ==================== 9. SETTINGS ==================== */
  async function renderSettings() {
    const [prof, rep] = await Promise.all([apiGet('../api/profile.php'), apiGet('../api/admin/report.php')]);
    const u = prof.user || {};
    const fbs = rep.feedback || [];

    view.innerHTML = `
      <div class="two-col">
        <div class="panel">
          <div class="panel-head"><h3>Profil & Keamanan Admin</h3></div>
          <p style="font-size:13.5px;margin-top:0"><strong>${esc(u.nama_lengkap)}</strong> (${esc(u.email)})</p>
          <form id="admPassForm" style="margin-top:12px">
            <div class="field-blk"><label for="apCur">Password Saat Ini</label><input class="input" type="password" id="apCur" required></div>
            <div class="field-blk"><label for="apNew">Password Baru</label><input class="input" type="password" id="apNew" required minlength="8"></div>
            <div class="field-blk"><label for="apConf">Konfirmasi Password Baru</label><input class="input" type="password" id="apConf" required minlength="8"></div>
            <button type="submit" class="btn-primary">Ubah Password</button>
          </form>
        </div>

        <div class="panel">
          <div class="panel-head"><h3>User Feedback Inbox (${fbs.length})</h3></div>
          ${fbs.length ? fbs.map((f) => `
            <div style="border-bottom:1px solid var(--border);padding:10px 0">
              <div style="display:flex;justify-content:space-between;font-size:12.5px">
                <strong>${esc(f.nama)}</strong>
                <span style="color:var(--muted)">${esc(f.created_at)}</span>
              </div>
              <div style="font-size:13.5px;margin-top:4px">${esc(f.message)}</div>
            </div>
          `).join('') : `<p style="color:var(--muted)">Belum ada feedback dari pengguna.</p>`}
        </div>
      </div>
    `;

    document.getElementById('admPassForm').onsubmit = async (e) => {
      e.preventDefault();
      const res = await apiPost('../api/profile.php', {
        action: 'change_password',
        current_password: document.getElementById('apCur').value,
        new_password: document.getElementById('apNew').value,
        confirm_password: document.getElementById('apConf').value,
      });
      if (res.success) { showToast(res.message); e.target.reset(); }
      else showToast(res.message || 'Gagal ubah password', 'err');
    };
  }

  loadSection('dashboard');
})();
