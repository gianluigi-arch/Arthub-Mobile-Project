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
<div class="admin-layout">
  <aside class="sidebar" id="sidebar">
    <div class="side-brand">
      <div class="brand-lockup">
        <div class="brand-mark">A</div>
        <div>
          <div class="brand-title"><span>Art</span>Hub</div>
          <div class="brand-sub">Igniting Passion, Inspiring Expression.</div>
        </div>
      </div>
    </div>

    <nav class="side-nav" id="sideNav">
      <button type="button" class="side-link active" data-sec="dashboard">📊 Dashboard</button>
      <button type="button" class="side-link" data-sec="event">🎫 Event</button>
      <button type="button" class="side-link" data-sec="stock">📦 Ticket Stock</button>
      <button type="button" class="side-link" data-sec="orders">🧾 Orders</button>
      <button type="button" class="side-link" data-sec="users">👥 User</button>
      <button type="button" class="side-link" data-sec="premium">⭐ Premium Member</button>
      <button type="button" class="side-link" data-sec="checkin">📷 Check-in E Ticket</button>
      <button type="button" class="side-link" data-sec="report">📈 Report</button>
      <button type="button" class="side-link" data-sec="settings">⚙️ Settings</button>
    </nav>

    <div class="side-foot">
      <a href="../home.php" class="side-link">📱 View User App</a>
      <a href="../api/logout.php" class="side-link danger">↪ Logout</a>
    </div>
  </aside>

  <div class="main-wrap">
    <header class="topbar">
      <div class="topbar-left">
        <button type="button" class="menu-toggle" id="menuToggle">☰</button>
        <h1 id="pageTitle">Dashboard</h1>
      </div>
      <div class="topbar-right">
        <button type="button" class="btn-soft" id="refreshBtn">↻ Refresh</button>
        <div class="admin-pill">
          <span class="avatar"><?= strtoupper(substr($adminName, 0, 1)) ?></span>
          <span><?= $adminName ?></span>
        </div>
      </div>
    </header>

    <main class="content-area" id="adminView">
      <div class="panel">Memuat data dashboard...</div>
    </main>
  </div>
</div>

<!-- Modal -->
<div class="modal-backdrop" id="adminModalBackdrop" hidden>
  <div class="modal-box" id="adminModalBody" role="dialog" aria-modal="true"></div>
</div>

<div class="toast" id="adminToast" hidden></div>

<script src="../assets/js/admin.js"></script>
</body>
</html>
