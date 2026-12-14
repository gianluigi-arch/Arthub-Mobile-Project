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
      <div class="spinner" aria-hidden="true"></div>
      <p>Memuat ArtHub...</p>
    </div>
  </main>

  <!-- Bottom Navigation (Figma exact: outline inactive, filled purple active) -->
  <nav class="bottom-nav" id="bottomNav" aria-label="Menu utama">
    <button type="button" class="nav-btn active" data-route="home">
      <svg class="ico-outline" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5.2v-6H9.2v6H4a1 1 0 0 1-1-1v-9.5z"/></svg>
      <svg class="ico-filled" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M11.35 2.75a1 1 0 0 1 1.3 0l8.5 7.2a1 1 0 0 1 .35.76V20a1.5 1.5 0 0 1-1.5 1.5h-5.25a.75.75 0 0 1-.75-.75V15.5h-4v5.25a.75.75 0 0 1-.75.75H4A1.5 1.5 0 0 1 2.5 20v-9.29a1 1 0 0 1 .35-.76l8.5-7.2z"/></svg>
      <span data-i18n="nav_home">Home</span>
    </button>

    <button type="button" class="nav-btn" data-route="my-ticket">
      <svg class="ico-outline" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v1.7a1.8 1.8 0 0 0 0 3.6v1.7a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-1.7a1.8 1.8 0 0 0 0-3.6V8.5z"/><path d="M13 6.5v2M13 11v2M13 15.5v2"/></svg>
      <svg class="ico-filled" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5.5 6A2.5 2.5 0 0 0 3 8.5v1.6a.6.6 0 0 0 .52.6 1.3 1.3 0 0 1 0 2.6.6.6 0 0 0-.52.6v1.6A2.5 2.5 0 0 0 5.5 18h13a2.5 2.5 0 0 0 2.5-2.5v-1.6a.6.6 0 0 0-.52-.6 1.3 1.3 0 0 1 0-2.6.6.6 0 0 0 .52-.6V8.5A2.5 2.5 0 0 0 18.5 6h-13zm7.25 2.5a.75.75 0 0 1 1.5 0v1.25a.75.75 0 0 1-1.5 0V8.5zm0 3a.75.75 0 0 1 1.5 0v1.25a.75.75 0 0 1-1.5 0V11.5zm0 3a.75.75 0 0 1 1.5 0v1a.75.75 0 0 1-1.5 0v-1z"/></svg>
      <span data-i18n="nav_ticket">My Ticket</span>
    </button>

    <button type="button" class="nav-btn" data-route="bookmark">
      <svg class="ico-outline" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-3.8L6 21V4.5z"/></svg>
      <svg class="ico-filled" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7.5 3A1.5 1.5 0 0 0 6 4.5V21l6-3.8L18 21V4.5A1.5 1.5 0 0 0 16.5 3h-9z"/></svg>
      <span data-i18n="nav_bookmark">Bookmark</span>
    </button>

    <button type="button" class="nav-btn" data-route="settings">
      <svg class="ico-outline" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
      <svg class="ico-filled" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" clip-rule="evenodd" d="M10.5 2.5a1.5 1.5 0 0 1 3 0v.45a1.2 1.2 0 0 0 1.84.99l.38-.23a1.5 1.5 0 1 1 2.12 2.12l-.23.38a1.2 1.2 0 0 0 .99 1.84h.45a1.5 1.5 0 0 1 0 3h-.45a1.2 1.2 0 0 0-.99 1.84l.23.38a1.5 1.5 0 1 1-2.12 2.12l-.38-.23a1.2 1.2 0 0 0-1.84.99v.45a1.5 1.5 0 0 1-3 0v-.45a1.2 1.2 0 0 0-1.84-.99l-.38.23a1.5 1.5 0 1 1-2.12-2.12l.23-.38a1.2 1.2 0 0 0-.99-1.84H2.5a1.5 1.5 0 0 1 0-3h.45a1.2 1.2 0 0 0 .99-1.84l-.23-.38a1.5 1.5 0 1 1 2.12-2.12l.38.23a1.2 1.2 0 0 0 1.84-.99V2.5zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/></svg>
      <span data-i18n="nav_settings">Settings</span>
    </button>
  </nav>

  <!-- Bottom Sheet / Modal Container -->
  <div class="sheet-backdrop" id="modalBackdrop" hidden>
    <div class="sheet-modal" id="modalBody" role="dialog" aria-modal="true"></div>
  </div>

  <!-- Top Banner Toast (Exact Figma green/error pill) -->
  <div class="top-banner" id="toast" role="status" aria-live="polite" hidden></div>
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
