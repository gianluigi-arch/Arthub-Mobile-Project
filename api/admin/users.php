<?php
require_once __DIR__ . '/../../config/auth.php';
require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../config/extras.php';

$adminId = require_admin_api();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $sql = "
    SELECT pg.id_pengguna, pg.nama_lengkap, pg.tgl_lahir, pg.jenis_kelamin, pg.email, pg.no_hp, pg.role, pg.created_at,
           COUNT(p.kode_pesan) AS order_count,
           COALESCE(SUM(CASE WHEN p.status='lunas' THEN p.total ELSE 0 END), 0) AS total_spent
    FROM pengguna pg
    LEFT JOIN pemesanan p ON p.id_pengguna = pg.id_pengguna
    GROUP BY pg.id_pengguna
    ORDER BY pg.id_pengguna ASC";
    $res = $conn->query($sql);
    $users = [];
    if ($res) {
        while ($r = $res->fetch_assoc()) {
            $uid = (int) $r['id_pengguna'];
            $ex = extras_get_user($uid);
            $users[] = [
                'id_pengguna'    => $uid,
                'nama_lengkap'   => $r['nama_lengkap'],
                'tgl_lahir'      => $r['tgl_lahir'],
                'jenis_kelamin'  => $r['jenis_kelamin'],
                'email'          => $r['email'],
                'no_hp'          => $r['no_hp'],
                'role'           => $r['role'],
                'created_at'     => $r['created_at'],
                'order_count'    => (int) $r['order_count'],
                'total_spent'    => (float) $r['total_spent'],
                'is_premium'     => $ex['is_premium'],
                'premium'        => $ex['premium'],
                'bookmark_count' => count($ex['bookmarks']),
            ];
        }
        $res->free();
    }
    json_response(200, ['success' => true, 'users' => $users]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(405, ['success' => false, 'message' => 'Method tidak diizinkan']);
}

$input = read_request_data();
$action = trim((string) ($input['action'] ?? ''));
$targetId = (int) ($input['id_pengguna'] ?? 0);
if ($targetId <= 0) json_response(422, ['success' => false, 'message' => 'ID pengguna tidak valid']);

if ($action === 'toggle_premium') {
    $active = !empty($input['active']);
    $ex = extras_set_premium($targetId, $active, 'Admin Grant');
    json_response(200, [
        'success'    => true,
        'message'    => $active ? 'Premium Member diaktifkan' : 'Premium Member dinonaktifkan',
        'is_premium' => $ex['is_premium'],
    ]);
}

if ($action === 'update_role') {
    $role = trim((string) ($input['role'] ?? ''));
    if (!in_array($role, ['user', 'admin'], true)) {
        json_response(422, ['success' => false, 'message' => 'Role tidak valid']);
    }
    if ($targetId === $adminId && $role !== 'admin') {
        json_response(422, ['success' => false, 'message' => 'Tidak bisa menurunkan role akun sendiri']);
    }
    $st = $conn->prepare("UPDATE pengguna SET role = ? WHERE id_pengguna = ?");
    $st->bind_param('si', $role, $targetId);
    $st->execute();
    $st->close();
    json_response(200, ['success' => true, 'message' => "Role pengguna diperbarui ke $role"]);
}

json_response(400, ['success' => false, 'message' => 'Aksi tidak dikenal']);
