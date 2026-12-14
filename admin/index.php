<?php
require_once __DIR__ . '/../config/auth.php';
require_admin_page();

$adminName = htmlspecialchars($_SESSION['user_name'] ?? 'Admin ArtHub', ENT_QUOTES, 'UTF-8');
?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>ArtHub Admin — Dashboard</title>
  <link rel="stylesheet" href="../assets/css/admin.css">
</head>
<body>
<a class="skip-link" href="#adminView">Skip to main content</a>

<div class="admin-layout">
  <div class="sidebar-scrim" id="sidebarScrim" hidden></div>

  <aside class="sidebar" id="sidebar" aria-label="Navigasi Administrator">
    <div>
      <div class="side-brand">
        <a href="#dashboard" class="brand-wordmark" id="brandHome" aria-label="ArtHub Dashboard">
          <span class="brand-logo" aria-hidden="true">
            <svg class="brand-a" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20L12 4l8 16"/></svg>
            <span class="brand-rt">rt</span><span class="brand-hub">Hub</span>
          </span>
          <span class="brand-sub">Igniting Passion, Inspiring Expression.</span>
        </a>
      </div>

      <nav class="side-nav" id="sideNav" aria-label="Menu utama admin">
        <button type="button" class="side-link active" data-sec="dashboard" aria-current="page">
          <span class="nav-ico" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/></svg>
          </span>
          <span>Dashboard</span>
        </button>

        <button type="button" class="side-link" data-sec="event">
          <span class="nav-ico" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3.2V6.5M16 3.2V6.5M3.5 9.8h17"/><path d="M12 13l.9 1.8 2 .3-1.45 1.4.35 2-1.8-.95-1.8.95.35-2L9.1 15.1l2-.3L12 13z"/></svg>
          </span>
          <span>Event</span>
        </button>

        <button type="button" class="side-link" data-sec="stock">
          <span class="nav-ico" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 9a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v1.6a1.9 1.9 0 0 0 0 3.8V16a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-1.6a1.9 1.9 0 0 0 0-3.8V9z"/><path d="M14.5 7v2.2M14.5 11.4v1.2M14.5 14.8V17"/></svg>
          </span>
          <span>Ticket Stock</span>
        </button>

        <button type="button" class="side-link" data-sec="orders">
          <span class="nav-ico" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 7.5A2.5 2.5 0 0 1 6 5h3.6a2 2 0 0 1 1.5.7l1.1 1.3a2 2 0 0 0 1.5.7H18a2.5 2.5 0 0 1 2.5 2.5v7.3A2.5 2.5 0 0 1 18 20H6a2.5 2.5 0 0 1-2.5-2.5v-10z"/></svg>
          </span>
          <span>Orders</span>
        </button>

        <button type="button" class="side-link" data-sec="users">
          <span class="nav-ico" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="9.5" cy="8.5" r="3.2"/><path d="M4 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="16.5" cy="9.5" r="2.3"/><path d="M16.8 14.2c1.8.4 3.1 1.7 3.7 4.2"/></svg>
          </span>
          <span>User</span>
        </button>

        <button type="button" class="side-link" data-sec="premium">
          <span class="nav-ico" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17.5L5.8 8.2l4.4 3.7L12 6.5l1.8 5.4 4.4-3.7 1.8 9.3H4z"/><path d="M5.5 20h13"/></svg>
          </span>
          <span>Premium Member</span>
        </button>

        <button type="button" class="side-link" data-sec="checkin">
          <span class="nav-ico" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M4 12h16"/></svg>
          </span>
          <span>Check-in E Ticket</span>
        </button>

        <button type="button" class="side-link" data-sec="report">
          <span class="nav-ico" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="M9 8.5h6M9 12.5h6M9 16.5h4"/></svg>
          </span>
          <span>Report</span>
        </button>

        <button type="button" class="side-link" data-sec="settings">
          <span class="nav-ico" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
          </span>
          <span>Settings</span>
        </button>
      </nav>
    </div>

    <div class="side-foot">
      <button type="button" class="support-pill" id="supportBtn">
        <span class="nav-ico" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13v-1a8 8 0 0 1 16 0v1"/><rect x="3" y="13" width="3.5" height="6" rx="1.5"/><rect x="17.5" y="13" width="3.5" height="6" rx="1.5"/><path d="M18 19a3 3 0 0 1-3 2h-2"/></svg>
        </span>
        <span>Contact Support</span>
      </button>

      <a href="../api/logout.php" class="logout-link">
        <span class="nav-ico" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 17l5-5-5-5"/><path d="M15 12H4"/><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/></svg>
        </span>
        <span>Logout</span>
      </a>
    </div>
  </aside>

  <div class="main-wrap">
    <header class="topbar">
      <div class="topbar-left">
        <button type="button" class="menu-toggle" id="menuToggle" aria-label="Toggle navigation menu" aria-expanded="false">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
        </button>
        <h1 id="pageTitle">Dashboard</h1>
      </div>

      <div class="topbar-right">
        <button type="button" class="top-icon-btn" id="notifBtn" aria-label="Notifikasi & refresh data" title="Notifikasi & Refresh">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5a6.5 6.5 0 0 0-6.5 6.5v3.1c0 .7-.25 1.38-.7 1.92l-1.12 1.35A1 1 0 0 0 4.45 17h15.1a1 1 0 0 0 .77-1.63l-1.12-1.35a3 3 0 0 1-.7-1.92V9A6.5 6.5 0 0 0 12 2.5z"/><path d="M9.75 18.5a2.25 2.25 0 0 0 4.5 0h-4.5z"/></svg>
          <span class="notif-dot" id="notifDot" hidden></span>
        </button>

        <div class="profile-menu-wrap">
          <button type="button" class="avatar-btn" id="profileBtn" aria-label="Menu profil <?= $adminName ?>" aria-haspopup="menu" aria-expanded="false">
            <img src="../assets/img/avatar-admin.jpg" alt="<?= $adminName ?>">
          </button>
          <div class="profile-dropdown" id="profileDropdown" role="menu" hidden>
            <div class="pd-head">
              <strong><?= $adminName ?></strong>
              <span>Administrator</span>
            </div>
            <button type="button" class="pd-item" id="refreshBtn" role="menuitem">Refresh Data</button>
            <a href="../home.php" class="pd-item" role="menuitem">View User App</a>
            <button type="button" class="pd-item" id="goSettingsBtn" role="menuitem">Admin Settings</button>
            <a href="../api/logout.php" class="pd-item danger" role="menuitem">Logout</a>
          </div>
        </div>
      </div>
    </header>

    <div class="breadcrumb-bar" aria-label="Breadcrumb">
      <button type="button" class="bc-home" id="bcHome" aria-label="Kembali ke Dashboard">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M11.3 3.3a1 1 0 0 1 1.4 0l8 7.6a1 1 0 0 1-.7 1.7H18v7a1 1 0 0 1-1 1h-3.5v-5.5h-3V20.6H7a1 1 0 0 1-1-1v-7H4a1 1 0 0 1-.7-1.7l8-7.6z"/></svg>
      </button>
      <span class="bc-sep" id="bcSep" hidden>/</span>
      <span class="bc-cur" id="bcCur" hidden></span>
    </div>

    <main class="content-area" id="adminView" tabindex="-1">
      <div class="panel">Memuat data dashboard...</div>
    </main>
  </div>
</div>

<!-- Modal -->
<div class="modal-backdrop" id="adminModalBackdrop" hidden>
  <div class="modal-box" id="adminModalBody" role="dialog" aria-modal="true" aria-labelledby="modalTitle"></div>
</div>

<div class="toast" id="adminToast" role="status" aria-live="polite" hidden></div>

<script src="../assets/js/admin.js"></script>
</body>
</html>
