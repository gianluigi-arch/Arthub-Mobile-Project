/* ArtHub Admin Dashboard */
(function () {
  'use strict';

  const view = document.getElementById('adminView');
  const pageTitle = document.getElementById('pageTitle');
  const modalBackdrop = document.getElementById('adminModalBackdrop');
  const modalBody = document.getElementById('adminModalBody');
  const toastEl = document.getElementById('adminToast');
  const sidebar = document.getElementById('sidebar');

  let currentSec = 'dashboard';
  let toastTimer = null;

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function rp(v) {
    return 'Rp' + Math.round(Number(v) || 0).toLocaleString('id-ID');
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

  document.getElementById('menuToggle').onclick = () => sidebar.classList.toggle('open');
  document.getElementById('refreshBtn').onclick = () => loadSection(currentSec);
  document.querySelectorAll('#sideNav .side-link').forEach((btn) => {
    btn.onclick = () => {
      sidebar.classList.remove('open');
      loadSection(btn.dataset.sec);
    };
  });

  const TITLES = {
    dashboard: 'Dashboard',
    event: 'Event Management',
    stock: 'Ticket Stock',
    orders: 'Orders Management',
    users: 'User Directory',
    premium: 'Premium Member',
    checkin: 'Check-in E-Ticket',
    report: 'Sales & Analytics Report',
    settings: 'Admin Settings & Feedback',
  };

  async function loadSection(sec) {
    currentSec = sec;
    pageTitle.textContent = TITLES[sec] || 'Dashboard';
    document.querySelectorAll('#sideNav .side-link').forEach((b) => b.classList.toggle('active', b.dataset.sec === sec));
    view.innerHTML = `<div class="panel">Memuat ${esc(TITLES[sec] || sec)}...</div>`;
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
      view.innerHTML = `<div class="panel">Gagal memuat data. Pastikan MySQL & session aktif.</div>`;
    }
  }

  /* ==================== 1. DASHBOARD ==================== */
  function buildDonutSvg(cats) {
    const total = cats.reduce((s, c) => s + c.qty, 0);
    if (!total) {
      return `<svg width="150" height="150" viewBox="0 0 42 42"><circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#eceff7" stroke-width="6"/></svg>`;
    }
    const colors = ['#6e5ed6', '#a899ff', '#38bdf8', '#f59e0b', '#10b981'];
    let offset = 25;
    const arcs = cats.filter((c) => c.qty > 0).map((c, i) => {
      const pct = (c.qty / total) * 100;
      const seg = `<circle cx="21" cy="21" r="15.915" fill="transparent" stroke="${colors[i % colors.length]}" stroke-width="6" stroke-dasharray="${pct.toFixed(2)} ${(100 - pct).toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}"/>`;
      offset -= pct;
      return seg;
    }).join('');
    return `<svg width="150" height="150" viewBox="0 0 42 42">${arcs}</svg>`;
  }

  async function renderDashboard() {
    const data = await apiGet('../api/admin/dashboard.php');
    const m = data.metrics;
    const cats = data.category_breakdown || [];
    const series = data.sales_series || [];
    const recent = data.recent_orders || [];
    const maxSale = Math.max(1, ...series.map((s) => s.sales));
    const colors = ['#6e5ed6', '#a899ff', '#38bdf8', '#f59e0b', '#10b981'];

    view.innerHTML = `
      <div class="kpi-grid">
        <div class="panel kpi-card">
          <div class="kpi-top"><span>Sales & Volume</span><span class="kpi-icon">💰</span></div>
          <div class="kpi-split">
            <div><div class="kpi-sub">Total Sales</div><div class="kpi-val">${rp(m.sales)}</div></div>
            <div style="text-align:right"><div class="kpi-sub">Volume</div><div class="kpi-val">${m.volume}</div></div>
          </div>
        </div>
        <div class="panel kpi-card">
          <div class="kpi-top"><span>Customers & Premium</span><span class="kpi-icon">👥</span></div>
          <div class="kpi-split">
            <div><div class="kpi-sub">Customers (${m.active_customers} active)</div><div class="kpi-val">${m.customers}</div></div>
            <div style="text-align:right"><div class="kpi-sub">Premium</div><div class="kpi-val">${m.premium_count}</div></div>
          </div>
        </div>
        <div class="panel kpi-card">
          <div class="kpi-top"><span>All Event & Low Stock</span><span class="kpi-icon">🎫</span></div>
          <div class="kpi-split">
            <div><div class="kpi-sub">All Event (${m.active_events} aktif)</div><div class="kpi-val">${m.all_events}</div></div>
            <div style="text-align:right"><div class="kpi-sub">Low Stock</div><div class="kpi-val" style="color:${m.low_stock_count ? 'var(--danger)' : 'var(--ok)'}">${m.low_stock_count}</div></div>
          </div>
        </div>
        <div class="panel kpi-card">
          <div class="kpi-top"><span>Orders Overview</span><span class="kpi-icon">🧾</span></div>
          <div class="kpi-split">
            <div><div class="kpi-sub">All Orders</div><div class="kpi-val">${m.all_orders}</div></div>
            <div><div class="kpi-sub">Pending</div><div class="kpi-val" style="color:var(--warn)">${m.pending_orders}</div></div>
            <div style="text-align:right"><div class="kpi-sub">Completed</div><div class="kpi-val" style="color:var(--ok)">${m.completed_orders}</div></div>
          </div>
        </div>
      </div>

      <div class="mid-grid">
        <div class="panel">
          <div class="panel-head"><h3>Marketing (Category Share)</h3></div>
          <div style="display:flex;align-items:center;gap:20px;flex-wrap:wrap">
            ${buildDonutSvg(cats)}
            <div style="flex:1;min-width:160px;display:flex;flex-direction:column;gap:8px">
              ${cats.map((c, i) => `
                <div style="display:flex;justify-content:space-between;align-items:center;font-size:13px">
                  <span style="display:flex;align-items:center;gap:8px">
                    <span style="width:10px;height:10px;border-radius:3px;background:${colors[i % colors.length]}"></span>
                    ${esc(c.nama_kategori)}
                  </span>
                  <strong>${c.qty} tiket</strong>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <div class="panel">
          <div class="panel-head"><h3>Summary Sales</h3><span class="badge badge-purple">Recent Active Dates</span></div>
          <div class="bar-chart">
            ${series.length ? series.map((s) => {
              const hPct = Math.max(8, Math.round((s.sales / maxSale) * 140));
              return `
                <div class="bar-col">
                  <div class="bar-val">${s.sales >= 1000000 ? (s.sales / 1000000).toFixed(1) + 'M' : Math.round(s.sales / 1000) + 'k'}</div>
                  <div class="bar-fill" style="height:${hPct}px" title="${rp(s.sales)} (${s.orders} order)"></div>
                  <div class="bar-lbl">${esc(s.date.slice(5))}</div>
                </div>
              `;
            }).join('') : `<p style="color:var(--muted)">Belum ada data penjualan.</p>`}
          </div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head">
          <h3>Recent Orders</h3>
          <button type="button" class="btn-soft btn-sm" id="dashSeeOrders">Kelola Semua Order →</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Kode Pesan</th><th>Customer</th><th>Event</th><th>Tiket</th><th>Total</th><th>Status</th><th>Tanggal</th></tr></thead>
            <tbody>
              ${recent.map((r) => `
                <tr>
                  <td><strong>${esc(r.kode_pesan)}</strong></td>
                  <td>${esc(r.nama_lengkap)}</td>
                  <td>${esc(r.nama_event)}</td>
                  <td>${esc(r.nama_tiket)} (${r.quantity}x)</td>
                  <td><strong>${rp(r.total)}</strong></td>
                  <td><span class="badge ${r.status === 'lunas' ? 'badge-ok' : (r.status === 'menunggu_pembayaran' ? 'badge-warn' : 'badge-danger')}">${esc(r.status)}</span></td>
                  <td>${esc(r.tgl_pesan)}</td>
                </tr>
              `).join('') || `<tr><td colspan="7" style="text-align:center;color:var(--muted)">No Orders Yet</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
    document.getElementById('dashSeeOrders').onclick = () => loadSection('orders');
  }

  /* ==================== 2. EVENT MANAGEMENT ==================== */
  async function renderEvents() {
    const data = await apiGet('../api/admin/events.php');
    const events = data.events || [];
    const cats = data.categories || [];
    const venues = data.venues || [];

    function openCreateModal() {
      openModal(`
        <div class="panel-head"><h3>Tambah Event Baru</h3><button class="btn-soft btn-sm" id="clsMod">✕</button></div>
        <form id="createEvForm" enctype="multipart/form-data">
          <div class="field-blk"><label>Nama Event</label><input class="input" name="nama_event" required></div>
          <div class="form-grid">
            <div class="field-blk"><label>Kategori</label>
              <select class="input" name="id_kategori">${cats.map((c) => `<option value="${c.id_kategori}">${esc(c.nama_kategori)}</option>`).join('')}</select>
            </div>
            <div class="field-blk"><label>Tipe Event</label>
              <select class="input" name="tipe_event">
                <option value="tour">tour</option><option value="non_tour">non_tour</option>
                <option value="theater">theater</option><option value="art_exhibition">art_exhibition</option>
              </select>
            </div>
          </div>
          <div class="form-grid">
            <div class="field-blk"><label>Status</label>
              <select class="input" name="status"><option value="aktif">aktif</option><option value="draft">draft</option><option value="selesai">selesai</option></select>
            </div>
            <div class="field-blk"><label>Nama File Poster / Upload</label><input class="input" name="poster_url" value="default-poster.jpg"></div>
          </div>
          <div class="field-blk"><label>Upload Poster Baru (Opsional)</label><input type="file" class="input" name="poster" accept="image/*" style="padding-top:8px"></div>
          <div class="field-blk"><label>Deskripsi</label><textarea class="input" name="deskripsi" rows="3"></textarea></div>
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
        const fd = new FormData(e.target);
        const res = await apiPost('../api/admin/events.php', fd, true);
        if (res.success) { showToast(res.message); closeModal(); renderEvents(); }
        else showToast(res.message || 'Gagal menyimpan', 'err');
      };
    }

    function openEditModal(ev) {
      openModal(`
        <div class="panel-head"><h3>Edit Event</h3><button class="btn-soft btn-sm" id="clsEd">✕</button></div>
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
                ${['tour', 'non_tour', 'theater', 'art_exhibition'].map((tp) => `<option value="${tp}" ${tp === ev.tipe_event ? 'selected' : ''}>${tp}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-grid">
            <div class="field-blk"><label>Status</label>
              <select class="input" name="status">
                ${['aktif', 'draft', 'selesai'].map((st) => `<option value="${st}" ${st === ev.status ? 'selected' : ''}>${st}</option>`).join('')}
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
        <div class="panel-head"><h3>Jadwal & Tiket: ${esc(ev.nama_event)}</h3><button class="btn-soft btn-sm" id="clsSch">✕</button></div>
        <div style="margin-bottom:14px">
          ${ev.schedules.map((s) => `
            <div style="border:1px solid var(--border);border-radius:12px;padding:10px;margin-bottom:8px">
              <strong>${esc(s.nama_venue)}, ${esc(s.kota)}</strong> — ${esc(s.tgl_event)} (${esc(s.jam_mulai.slice(0, 5))})
              <div style="font-size:12px;color:var(--muted);margin-top:4px">
                ${s.tickets.map((t) => `${esc(t.nama_kategori)}: ${rp(t.harga_satuan)} (stok ${t.stok})`).join(' • ') || 'Belum ada tier tiket'}
              </div>
              <form class="addTierInline" data-jid="${s.id_jadwal}" style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">
                <input class="input input-sm" name="nama_kategori" placeholder="Tier (VIP)" required style="width:120px">
                <input class="input input-sm" name="harga_satuan" type="number" placeholder="Harga" required style="width:110px">
                <input class="input input-sm" name="stok" type="number" placeholder="Stok" required style="width:75px">
                <button type="submit" class="btn-soft btn-sm">+ Tier</button>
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
          <button type="submit" class="btn-primary btn-sm">+ Tambah Jadwal</button>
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
          <button type="button" class="btn-primary" id="newEvBtn">+ Tambah Event</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Poster</th><th>Nama Event</th><th>Kategori</th><th>Tipe</th><th>Status</th><th>Jadwal</th><th>Terjual</th><th>Aksi</th></tr></thead>
            <tbody>
              ${events.map((ev) => `
                <tr>
                  <td><img class="thumb-sm" src="${esc(ev.poster_src)}" alt=""></td>
                  <td><strong>${esc(ev.nama_event)}</strong></td>
                  <td>${esc(ev.nama_kategori)}</td>
                  <td><span class="badge badge-purple">${esc(ev.tipe_event)}</span></td>
                  <td><span class="badge ${ev.status === 'aktif' ? 'badge-ok' : (ev.status === 'draft' ? 'badge-warn' : 'badge-danger')}">${esc(ev.status)}</span></td>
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
        if (!confirm('Hapus event ini? (Jika sudah ada pesanan, status menjadi selesai)')) return;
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
                  <td>${esc(it.tgl_event)}<br><small style="color:var(--muted)">${esc(it.nama_venue)}</small></td>
                  <td><span class="badge badge-purple">${esc(it.nama_kategori)}</span></td>
                  <td><input class="input input-sm" type="number" data-f="harga" value="${it.harga_satuan}" style="width:115px"></td>
                  <td><input class="input input-sm" type="number" data-f="stok" value="${it.stok}" style="width:76px"></td>
                  <td><input class="input input-sm" type="number" data-f="min" value="${it.stok_min}" style="width:70px"></td>
                  <td>${it.is_low ? `<span class="badge badge-danger">Low Stock</span>` : `<span class="badge badge-ok">Aman</span>`}</td>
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
    view.innerHTML = `
      <div class="panel">
        <div class="panel-head">
          <h3>Daftar Pemesanan (${orders.length})</h3>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            ${['all', 'menunggu_pembayaran', 'lunas', 'kadaluarsa', 'dibatalkan'].map((st) => `
              <button type="button" class="btn-sm ${st === filterStatus ? 'btn-primary' : 'btn-soft'}" data-ost="${st}">${st}</button>
            `).join('')}
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Kode</th><th>Customer</th><th>Event & Tier</th><th>Metode</th><th>Total</th><th>Status</th><th>Aksi</th></tr></thead>
            <tbody>
              ${orders.map((o) => `
                <tr>
                  <td><strong>${esc(o.kode_pesan)}</strong><br><small style="color:var(--muted)">${esc(o.tgl_pesan)}</small></td>
                  <td>${esc(o.nama_lengkap)}<br><small style="color:var(--muted)">${esc(o.user_email)}</small></td>
                  <td>${esc(o.nama_event)}<br><small style="color:var(--muted)">${esc(o.nama_tiket)} (${o.quantity}x)</small></td>
                  <td>${esc(o.nama_metode || '-')}</td>
                  <td><strong>${rp(o.total)}</strong></td>
                  <td><span class="badge ${o.status === 'lunas' ? 'badge-ok' : (o.status === 'menunggu_pembayaran' ? 'badge-warn' : 'badge-danger')}">${esc(o.status)}</span></td>
                  <td style="white-space:nowrap">
                    <button type="button" class="btn-soft btn-sm" data-det-ord="${esc(o.kode_pesan)}">Detail</button>
                    ${o.status === 'menunggu_pembayaran' ? `<button type="button" class="btn-ok btn-sm" data-acc-ord="${esc(o.kode_pesan)}">Lunas</button>` : ''}
                    ${['menunggu_pembayaran', 'lunas'].includes(o.status) ? `<button type="button" class="btn-danger btn-sm" data-can-ord="${esc(o.kode_pesan)}">Batal</button>` : ''}
                  </td>
                </tr>
              `).join('') || `<tr><td colspan="7" style="text-align:center;color:var(--muted)">Tidak ada pesanan.</td></tr>`}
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
          <div class="panel-head"><h3>Detail Order ${esc(o.kode_pesan)}</h3><button class="btn-soft btn-sm" id="clsOrd">✕</button></div>
          <p><strong>${esc(o.nama_event)}</strong> (${esc(o.nama_tiket)} × ${o.quantity})</p>
          <p style="font-size:13px;color:var(--muted)">Customer: ${esc(o.nama_lengkap)} (${esc(o.user_hp)})</p>
          <p style="font-size:13px">Subtotal ${rp(o.subtotal)} + Pajak ${rp(o.pajak_lokal)} + Proteksi ${rp(o.proteksi)} = <strong>${rp(o.total)}</strong></p>
          <hr style="border:0;border-top:1px solid var(--border);margin:12px 0">
          <strong>E-Tiket (${o.tickets.length})</strong>
          ${o.tickets.map((tk) => `
            <div style="padding:8px;border:1px solid var(--border);border-radius:10px;margin-top:6px;display:flex;justify-content:space-between">
              <span><strong>${esc(tk.kode_tiket)}</strong> — ${esc(tk.nama_pemegang)} (${esc(tk.nik)})</span>
              <span class="badge badge-purple">${esc(tk.status)}</span>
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
            <thead><tr><th>ID</th><th>Nama</th><th>Email / HP</th><th>Role</th><th>Order</th><th>Total Belanja</th><th>Premium</th><th>Aksi</th></tr></thead>
            <tbody>
              ${users.map((u) => `
                <tr>
                  <td>#${u.id_pengguna}</td>
                  <td><strong>${esc(u.nama_lengkap)}</strong></td>
                  <td>${esc(u.email)}<br><small style="color:var(--muted)">${esc(u.no_hp)}</small></td>
                  <td><span class="badge ${u.role === 'admin' ? 'badge-purple' : 'badge-ok'}">${esc(u.role)}</span></td>
                  <td>${u.order_count}</td>
                  <td>${rp(u.total_spent)}</td>
                  <td>${u.is_premium ? `<span class="badge badge-warn">★ Premium</span>` : `<span style="color:var(--muted)">Standard</span>`}</td>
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
      <div class="kpi-grid" style="grid-template-columns:repeat(3,1fr)">
        <div class="panel kpi-card"><div class="kpi-top"><span>Active Premium</span><span>⭐</span></div><div class="kpi-val">${prems.length}</div></div>
        <div class="panel kpi-card"><div class="kpi-top"><span>Standard Accounts</span><span>👤</span></div><div class="kpi-val">${users.length - prems.length}</div></div>
        <div class="panel kpi-card"><div class="kpi-top"><span>Paket Rate</span><span>💳</span></div><div class="kpi-val">Rp500.000 / 2 bln</div></div>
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
              `).join('') || `<tr><td colspan="7" style="text-align:center;color:var(--muted)">Belum ada member premium aktif. Aktifkan dari halaman User atau melalui User App.</td></tr>`}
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
      <div class="kpi-grid" style="grid-template-columns:repeat(3,1fr)">
        <div class="panel kpi-card"><div class="kpi-top"><span>Total E-Tiket</span><span>🎟</span></div><div class="kpi-val">${st.total_tickets}</div></div>
        <div class="panel kpi-card"><div class="kpi-top"><span>Sudah Check-in</span><span>✅</span></div><div class="kpi-val" style="color:var(--ok)">${st.checked_in}</div></div>
        <div class="panel kpi-card"><div class="kpi-top"><span>Aktif (Belum Check-in)</span><span>⏳</span></div><div class="kpi-val" style="color:var(--purple)">${st.remaining_active}</div></div>
      </div>

      <div class="panel">
        <div class="panel-head"><h3>Verifikasi & Check-in Gate</h3></div>
        <form id="chkForm" style="display:flex;gap:10px;flex-wrap:wrap">
          <input class="input" id="chkInput" placeholder="Masukkan atau scan kode tiket (contoh: TKT-OAS-0001)" value="${esc(lookupCode)}" style="flex:1;min-width:240px" required>
          <button type="submit" class="btn-soft">Cek Tiket</button>
          <button type="button" class="btn-primary" id="chkDoBtn">Confirm Check-In</button>
        </form>
        ${lookupCode && !found ? `<div class="badge badge-danger" style="margin-top:12px;padding:8px 14px">Tiket "${esc(lookupCode)}" tidak ditemukan.</div>` : ''}
        ${found ? `
          <div style="margin-top:14px;padding:14px;border:1.5px solid var(--border);border-radius:14px;background:#fafbfe">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <strong style="font-size:16px">${esc(found.kode_tiket)} — ${esc(found.nama_pemegang)}</strong>
              <span class="badge ${found.ticket_status === 'aktif' ? 'badge-ok' : 'badge-warn'}">${esc(found.ticket_status.toUpperCase())}</span>
            </div>
            <div style="font-size:13px;color:var(--muted);margin-top:4px">${esc(found.nama_event)} • ${esc(found.nama_tiket)} • ${esc(found.nama_venue)}</div>
            <div style="font-size:13px;margin-top:4px">NIK: ${esc(found.nik)} • Order: ${esc(found.kode_pesan)} (${esc(found.order_status)})</div>
            ${found.waktu_checkin ? `<div style="color:var(--ok);font-weight:700;margin-top:6px">Waktu Check-in: ${esc(found.waktu_checkin)}</div>` : ''}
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
                  <td><span class="badge ${tk.status === 'digunakan' ? 'badge-ok' : (tk.status === 'aktif' ? 'badge-purple' : 'badge-danger')}">${esc(tk.status)}</span></td>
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
          <a href="../api/admin/report.php?export=csv" class="btn-primary">⬇ Export CSV</a>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Event</th><th>Kategori</th><th>Tiket Terjual</th><th>Ticket Revenue</th><th>Gross Revenue (incl. Tax/Prot)</th></tr></thead>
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
          <p style="font-size:13.5px"><strong>${esc(u.nama_lengkap)}</strong> (${esc(u.email)})</p>
          <form id="admPassForm" style="margin-top:12px">
            <div class="field-blk"><label>Password Saat Ini</label><input class="input" type="password" id="apCur" required></div>
            <div class="field-blk"><label>Password Baru</label><input class="input" type="password" id="apNew" required minlength="8"></div>
            <div class="field-blk"><label>Konfirmasi Password Baru</label><input class="input" type="password" id="apConf" required minlength="8"></div>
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
