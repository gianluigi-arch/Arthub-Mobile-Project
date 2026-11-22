<?php
header('Content-Type: application/json');

function respond(int $code, bool $success, string $message): void {
    http_response_code($code);
    echo json_encode(['success' => $success, 'message' => $message]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(405, false, 'Method tidak diizinkan');
}

$nama  = trim($_POST['nama_lengkap'] ?? '');
$tgl   = trim($_POST['tgl_lahir'] ?? '');          // format YYYY-MM-DD
$email = strtolower(trim($_POST['email'] ?? ''));
$pass  = $_POST['password'] ?? '';
$hp    = preg_replace('/[\s\-]/', '', trim($_POST['no_hp'] ?? ''));

// ---------- Validasi (dilakukan sebelum menyentuh database) ----------
if ($nama === '' || $tgl === '' || $email === '' || $pass === '' || $hp === '') {
    respond(422, false, 'Semua kolom wajib diisi');
}
if (mb_strlen($nama) < 2 || mb_strlen($nama) > 100) {
    respond(422, false, 'Nama lengkap 2-100 karakter');
}

$d = DateTime::createFromFormat('!Y-m-d', $tgl);
if (!$d || $d->format('Y-m-d') !== $tgl || (int)$d->format('Y') < 1900 || $d > new DateTime('today')) {
    respond(422, false, 'Tanggal lahir tidak valid');
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 100) {
    respond(422, false, 'Format email tidak valid');
}
if (strlen($pass) < 8) {
    respond(422, false, 'Password minimal 8 karakter');
}
if (strlen($pass) > 72) {
    respond(422, false, 'Password maksimal 72 karakter');
}
if (!preg_match('/^(?:\+?62|0)[0-9]{8,14}$/', $hp)) {
    respond(422, false, 'Nomor HP tidak valid (contoh: 081392321565)');
}
$hp = ltrim($hp, '+');

// ---------- Simpan ke database ----------
require_once __DIR__ . '/../config/db.php';

$cek = $conn->prepare('SELECT id_pengguna FROM pengguna WHERE email = ? LIMIT 1');
$cek->bind_param('s', $email);
$cek->execute();
$ada = $cek->get_result()->fetch_assoc();
$cek->close();
if ($ada) {
    respond(409, false, 'Email sudah terdaftar');
}

$hash = password_hash($pass, PASSWORD_BCRYPT);
$role = 'user'; // akun lewat register selalu 'user'; admin dibuat manual

$stmt = $conn->prepare(
    'INSERT INTO pengguna (nama_lengkap, tgl_lahir, email, password_hash, no_hp, role) VALUES (?, ?, ?, ?, ?, ?)'
);
$stmt->bind_param('ssssss', $nama, $tgl, $email, $hash, $hp, $role);

if (!$stmt->execute()) {
    if ($stmt->errno === 1062) {          // duplikat email (balapan request)
        respond(409, false, 'Email sudah terdaftar');
    }
    error_log('register gagal: ' . $stmt->error);
    respond(500, false, 'Gagal menyimpan data, coba lagi');
}
$stmt->close();

respond(201, true, 'Akun berhasil dibuat. Silakan login.');
