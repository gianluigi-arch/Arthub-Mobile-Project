<?php
require_once __DIR__ . '/config/auth.php';
require_once __DIR__ . '/config/extras.php';
require_login_page('login.html#login');

$userName = htmlspecialchars($_SESSION['user_name'] ?? 'User', ENT_QUOTES, 'UTF-8');
$userRole = $_SESSION['role'] ?? 'user';
$userId   = (int) $_SESSION['user_id'];
$extras   = extras_get_user($userId);
?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#7869d1">
  <title>ArtHub — Discover Events & E-Tickets</title>
  <link rel="stylesheet" href="assets/css/app.css">
</head>
<body>
<div class="phone-shell" id="appShell">
  <main class="screen-stage" id="appView" aria-live="polite">
    <div class="loading-box">
      <div class="spinner"></div>
      <p>Memuat ArtHub...</p>
    </div>
  </main>

  <!-- Bottom Navigation (hidden on detail/checkout sub-flows) -->
  <nav class="bottom-nav" id="bottomNav" aria-label="Menu utama">
    <button type="button" class="nav-btn active" data-route="home">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z"/></svg>
      <span data-i18n="nav_home">Home</span>
    </button>
    <button type="button" class="nav-btn" data-route="my-ticket">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V9z"/><path d="M13 7v2m0 4v2m0 4v0"/></svg>
      <span data-i18n="nav_ticket">My Ticket</span>
    </button>
    <button type="button" class="nav-btn" data-route="bookmark">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 4h12a1 1 0 0 1 1 1v16l-7-4-7 4V5a1 1 0 0 1 1-1z"/></svg>
      <span data-i18n="nav_bookmark">Bookmark</span>
    </button>
    <button type="button" class="nav-btn" data-route="settings">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
      <span data-i18n="nav_settings">Settings</span>
    </button>
  </nav>

  <!-- Reusable Bottom Sheet / Modal Container -->
  <div class="sheet-backdrop" id="modalBackdrop" hidden>
    <div class="sheet-modal" id="modalBody" role="dialog" aria-modal="true"></div>
  </div>

  <!-- Toast -->
  <div class="toast" id="toast" hidden></div>
</div>

<script>
window.ARTHUB_BOOT = {
  userId: <?= $userId ?>,
  userName: <?= json_encode($_SESSION['user_name'] ?? 'User') ?>,
  role: <?= json_encode($userRole) ?>,
  isPremium: <?= $extras['is_premium'] ? 'true' : 'false' ?>,
  language: <?= json_encode($extras['prefs']['language'] ?? 'English') ?>,
  notifications: <?= !empty($extras['prefs']['notifications']) ? 'true' : 'false' ?>
};
</script>
<script src="assets/js/qr.js"></script>
<script src="assets/js/app.js"></script>
</body>
</html>
