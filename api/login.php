<?php
session_start();
header('Content-Type: application/json');
require_once __DIR__ . '/../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method tidak diizinkan']);
    exit;
}

$email    = trim($_POST['email'] ?? '');
$password = $_POST['password'] ?? '';

// Validasi input
if ($email === '' || $password === '') {
    http_response_code(422);
    echo json_encode(['success' => false, 'message' => 'Email dan password wajib diisi']);
    exit;
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(422);
    echo json_encode(['success' => false, 'message' => 'Format email tidak valid']);
    exit;
}

// Cari pengguna (prepared statement -> aman dari SQL injection)
$stmt = $conn->prepare('SELECT id_pengguna, nama_lengkap, email, password_hash, role FROM pengguna WHERE email = ? LIMIT 1');
$stmt->bind_param('s', $email);
$stmt->execute();
$user = $stmt->get_result()->fetch_assoc();
$stmt->close();

if (!$user || !password_verify($password, $user['password_hash'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Email atau password salah']);
    exit;
}

session_regenerate_id(true);
$_SESSION['user_id']   = $user['id_pengguna'];
$_SESSION['user_name'] = $user['nama_lengkap'];
$_SESSION['role']      = $user['role']; // 'user' atau 'admin'

$redirect = ($user['role'] === 'admin') ? 'admin/index.php' : 'home.php';

echo json_encode([
    'success'  => true,
    'message'  => 'Login berhasil',
    'role'     => $user['role'],
    'redirect' => $redirect,
]);
