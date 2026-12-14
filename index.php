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
  <meta name="theme-color" content="#7c6fd6">
  <title>ArtHub — Find Your Favourite Events</title>
  <link rel="stylesheet" href="assets/css/app.css">
</head>
<body class="onboarding-body">
<div class="phone-shell onboarding-shell" id="onboardApp">

  <!-- Step 0: Splash Screen (Pure white + ArtHub wordmark, exact Figma) -->
  <section class="splash-screen" id="splashScreen" aria-label="ArtHub Splash">
    <div class="arthub-wordmark lg">
      <span class="wm-logo">
        <svg class="wm-a" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20L12 4l8 16"/></svg>
        <span class="wm-rt">rt</span><span class="wm-hub">Hub</span>
      </span>
      <span class="wm-sub">Igniting Passion, Inspiring Expression.</span>
    </div>
  </section>

  <!-- Step 1: Saxophone Hero (Exact Figma) -->
  <section class="onboard-slide" id="slide1" hidden aria-label="Onboarding Step 1">
    <img src="assets/img/onboarding.jpg" alt="Musisi panggung ArtHub" class="onboard-photo">
    <div class="onboard-fade"></div>

    <div class="onboard-bottom">
      <h1 class="onboard-title">FIND YOUR FAVOURITE<br>EVENTS HERE.</h1>
      <p class="onboard-desc">Discover live music concerts, theatrical performances, and curated art exhibitions in one place.</p>

      <div class="onboard-dots" aria-hidden="true">
        <span class="dot active"></span>
        <span class="dot"></span>
      </div>

      <button type="button" class="btn-white-solid btn-block" id="nextBtn">Next</button>
    </div>
  </section>

  <!-- Step 2: Poster Collage + Sign In / Login (Exact Figma) -->
  <section class="onboard-slide slide-collage" id="slide2" hidden aria-label="Onboarding Step 2">
    <div class="collage-stage" aria-hidden="true">
      <img src="assets/img/sabrina.jpg" alt="" class="collage-card c-top">
      <img src="assets/img/collage-1975.jpg" alt="" class="collage-card c-right">
      <img src="assets/img/collage-coldplay.jpg" alt="" class="collage-card c-left">
    </div>

    <div class="onboard-bottom">
      <h1 class="onboard-title">FIND YOUR FAVOURITE<br><span class="tint">EVENTS</span> HERE.</h1>
      <p class="onboard-desc">Book verified e-tickets easily, explore trending tours, and never miss your favourite artists.</p>

      <div class="onboard-dots" aria-hidden="true">
        <span class="dot"></span>
        <span class="dot active"></span>
      </div>

      <div class="onboard-dual-cta">
        <a href="login.html#signin" class="btn-white-outline">Sign In</a>
        <a href="login.html#login" class="btn-white-solid">Login</a>
      </div>
    </div>
  </section>

</div>

<script>
(function () {
  const splash = document.getElementById('splashScreen');
  const slide1 = document.getElementById('slide1');
  const slide2 = document.getElementById('slide2');

  function showSlide1() {
    if (!slide1.hidden) return;
    splash.classList.add('fade-out');
    setTimeout(() => {
      splash.hidden = true;
      slide1.hidden = false;
    }, 240);
  }

  function showSlide2() {
    slide1.hidden = true;
    slide2.hidden = false;
  }

  const timer = setTimeout(showSlide1, 1100);
  splash.addEventListener('click', () => { clearTimeout(timer); showSlide1(); });
  document.getElementById('nextBtn').addEventListener('click', showSlide2);
})();
</script>
</body>
</html>
