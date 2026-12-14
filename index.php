<?php
require_once __DIR__ . '/config/auth.php';
if (isset($_SESSION['user_id'])) {
    header('Location: ' . (($_SESSION['role'] ?? 'user') === 'admin' ? 'admin/index.php' : 'home.php'));
    exit;
}
?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#7869d1">
  <title>ArtHub - Find Your Favourite Events</title>
  <link rel="stylesheet" href="assets/css/app.css">
</head>
<body class="onboarding-body">
<div class="phone-shell onboarding-shell" id="onboardApp">
  <!-- Step 1: Splash -->
  <section class="splash-screen" id="splashScreen">
    <div class="brand-lockup">
      <div class="brand-mark">A</div>
      <div class="brand-name"><span>Art</span>Hub</div>
    </div>
    <p class="brand-tagline">Igniting Passion, Inspiring Expression.</p>
  </section>

  <!-- Step 2: Hero Onboarding -->
  <section class="onboard-hero" id="heroScreen" hidden>
    <img src="assets/img/onboarding.jpg" alt="ArtHub Stage" class="onboard-bg">
    <div class="onboard-overlay"></div>

    <div class="onboard-top">
      <div class="brand-lockup white sm">
        <div class="brand-mark">A</div>
        <div class="brand-name"><span>Art</span>Hub</div>
      </div>
      <button type="button" class="skip-pill" id="skipBtn">Skip</button>
    </div>

    <div class="onboard-content">
      <div class="step-dots">
        <span class="dot active" id="dot1"></span>
        <span class="dot" id="dot2"></span>
      </div>
      <h1 id="onboardHeading">Find your favourite<br>events here.</h1>
      <p id="onboardDesc">Discover live music concerts, classic theater performances, and curated art exhibitions across cities.</p>

      <div id="nextGroup">
        <button type="button" class="btn-primary btn-block" id="nextBtn">Next</button>
      </div>

      <div id="authGroup" hidden>
        <a href="login.html#signin" class="btn-primary btn-block">Sign In</a>
        <a href="login.html#login" class="btn-ghost-white btn-block">Login</a>
      </div>
    </div>
  </section>
</div>

<script>
(function () {
  const splash = document.getElementById('splashScreen');
  const hero = document.getElementById('heroScreen');
  const nextGroup = document.getElementById('nextGroup');
  const authGroup = document.getElementById('authGroup');
  const dot1 = document.getElementById('dot1');
  const dot2 = document.getElementById('dot2');

  function showHero() {
    splash.classList.add('fade-out');
    setTimeout(() => {
      splash.hidden = true;
      hero.hidden = false;
    }, 260);
  }

  function showAuthChoices() {
    dot1.classList.remove('active');
    dot2.classList.add('active');
    nextGroup.hidden = true;
    authGroup.hidden = false;
  }

  const timer = setTimeout(showHero, 1200);
  splash.addEventListener('click', () => { clearTimeout(timer); showHero(); });
  document.getElementById('nextBtn').addEventListener('click', showAuthChoices);
  document.getElementById('skipBtn').addEventListener('click', () => {
    window.location.href = 'login.html#login';
  });
})();
</script>
</body>
</html>
