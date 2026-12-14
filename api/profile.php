<?php
require_once __DIR__ . '/../config/auth.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/extras.php';

$uid = require_login_api();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $conn->prepare(
        "SELECT id_pengguna, nama_lengkap, tgl_lahir, jenis_kelamin, email, no_hp, role, created_at
         FROM pengguna WHERE id_pengguna = ? LIMIT 1"
    );
    $stmt->bind_param('i', $uid);
    $stmt->execute();
    $user = $stmt->get_result()->fetch_assoc();
    $stmt->close();

    if (!$user) {
        json_response(404, ['success' => false, 'message' => 'Pengguna tidak ditemukan']);
    }
    $user['id_pengguna'] = (int) $user['id_pengguna'];

    $extras = extras_get_user($uid);
    json_response(200, [
        'success' => true,
        'user'    => $user,
        'extras'  => $extras,
    ]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(405, ['success' => false, 'message' => 'Method tidak diizinkan']);
}

$input = read_request_data();
$action = trim((string) ($input['action'] ?? ''));

if ($action === 'update_profile') {
    $nama = trim((string) ($input['nama_lengkap'] ?? ''));
    $tgl = trim((string) ($input['tgl_lahir'] ?? ''));
    $jk = trim((string) ($input['jenis_kelamin'] ?? ''));
    $email = strtolower(trim((string) ($input['email'] ?? '')));
    $hp = preg_replace('/[\s\-]/', '', trim((string) ($input['no_hp'] ?? '')));

    if (mb_strlen($nama) < 2 || mb_strlen($nama) > 100) {
        json_response(422, ['success' => false, 'message' => 'Nama lengkap harus 2-100 karakter']);
    }
    $d = DateTime::createFromFormat('!Y-m-d', $tgl);
    if (!$d || $d->format('Y-m-d') !== $tgl || (int) $d->format('Y') < 1900 || $d > new DateTime('today')) {
        json_response(422, ['success' => false, 'message' => 'Tanggal lahir tidak valid']);
    }
    if (!in_array($jk, ['', 'Laki-laki', 'Perempuan'], true)) {
        json_response(422, ['success' => false, 'message' => 'Jenis kelamin tidak valid']);
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 100) {
        json_response(422, ['success' => false, 'message' => 'Format email tidak valid']);
    }
    if (!preg_match('/^(?:\+?62|0)[0-9]{8,14}$/', $hp)) {
        json_response(422, ['success' => false, 'message' => 'Nomor HP tidak valid']);
    }
    $hp = ltrim($hp, '+');

    $dup = $conn->prepare("SELECT id_pengguna FROM pengguna WHERE email = ? AND id_pengguna <> ? LIMIT 1");
    $dup->bind_param('si', $email, $uid);
    $dup->execute();
    $hasDup = $dup->get_result()->fetch_assoc();
    $dup->close();
    if ($hasDup) {
        json_response(409, ['success' => false, 'message' => 'Email sudah dipakai akun lain']);
    }

    $jkVal = $jk === '' ? null : $jk;
    $upd = $conn->prepare(
        "UPDATE pengguna SET nama_lengkap = ?, tgl_lahir = ?, jenis_kelamin = ?, email = ?, no_hp = ? WHERE id_pengguna = ?"
    );
    $upd->bind_param('sssssi', $nama, $tgl, $jkVal, $email, $hp, $uid);
    if (!$upd->execute()) {
        $upd->close();
        json_response(500, ['success' => false, 'message' => 'Gagal menyimpan profil']);
    }
    $upd->close();

    $_SESSION['user_name'] = $nama;
    json_response(200, ['success' => true, 'message' => 'Akun berhasil diperbarui']);
}

if ($action === 'change_password') {
    $current = (string) ($input['current_password'] ?? '');
    $newPass = (string) ($input['new_password'] ?? '');
    $confirm = (string) ($input['confirm_password'] ?? '');

    if (strlen($newPass) < 8 || strlen($newPass) > 72) {
        json_response(422, ['success' => false, 'message' => 'Password baru minimal 8 dan maksimal 72 karakter']);
    }
    if ($newPass !== $confirm) {
        json_response(422, ['success' => false, 'message' => 'Konfirmasi password tidak cocok']);
    }

    if ($current !== '') {
        $st = $conn->prepare("SELECT password_hash FROM pengguna WHERE id_pengguna = ? LIMIT 1");
        $st->bind_param('i', $uid);
        $st->execute();
        $row = $st->get_result()->fetch_assoc();
        $st->close();
        if (!$row || !password_verify($current, $row['password_hash'])) {
            json_response(401, ['success' => false, 'message' => 'Password saat ini salah']);
        }
    }

    $hash = password_hash($newPass, PASSWORD_BCRYPT);
    $upd = $conn->prepare("UPDATE pengguna SET password_hash = ? WHERE id_pengguna = ?");
    $upd->bind_param('si', $hash, $uid);
    $upd->execute();
    $upd->close();

    json_response(200, ['success' => true, 'message' => 'Password berhasil diubah']);
}

if ($action === 'save_prefs') {
    $prefs = [];
    if (array_key_exists('notifications', $input)) {
        $prefs['notifications'] = (bool) $input['notifications'];
    }
    if (!empty($input['language'])) {
        $prefs['language'] = trim((string) $input['language']);
    }
    $saved = extras_set_prefs($uid, $prefs);
    json_response(200, ['success' => true, 'message' => 'Preferensi disimpan', 'prefs' => $saved]);
}

if ($action === 'feedback') {
    $msg = trim((string) ($input['message'] ?? ''));
    if (mb_strlen($msg) < 3) {
        json_response(422, ['success' => false, 'message' => 'Pesan feedback minimal 3 karakter']);
    }
    $nama = (string) ($_SESSION['user_name'] ?? 'User');
    $entry = extras_add_feedback($uid, $nama, $msg);
    json_response(201, ['success' => true, 'message' => 'Terima kasih! Feedback Anda telah dikirim.', 'feedback' => $entry]);
}

json_response(400, ['success' => false, 'message' => 'Aksi tidak dikenal']);
