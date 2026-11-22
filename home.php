<?php
session_start();
// Halaman ini hanya bisa dibuka kalau sudah login
if (!isset($_SESSION['user_id'])) {
    header('Location: login.html');
    exit;
}
$name = htmlspecialchars($_SESSION['user_name'], ENT_QUOTES, 'UTF-8');
$role = htmlspecialchars($_SESSION['role'] ?? 'user', ENT_QUOTES, 'UTF-8');
?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>ArtHub - Home</title>
  <link rel="stylesheet" href="assets/css/style.css">
</head>
<body>
  <main class="phone">
    <h1 class="title">Halo, <?= $name ?> 👋</h1>
    <p class="subtitle">Login berhasil sebagai <strong><?= $role ?></strong>. Ini placeholder halaman Home (Trending &amp; Recommendation) — ganti dengan desain Figma kalian.</p>
    <a class="btn" href="api/logout.php">Logout</a>
  </main>
</body>
</html>
