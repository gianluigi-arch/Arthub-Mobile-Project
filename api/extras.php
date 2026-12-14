<?php
require_once __DIR__ . '/../config/auth.php';
require_once __DIR__ . '/../config/extras.php';

$uid = require_login_api();
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(405, ['success' => false, 'message' => 'Method tidak diizinkan']);
}

$input = read_request_data();
$action = trim((string) ($input['action'] ?? ''));

if ($action === 'toggle_bookmark') {
    $eventId = (int) ($input['id_event'] ?? 0);
    if ($eventId <= 0) {
        json_response(422, ['success' => false, 'message' => 'ID event tidak valid']);
    }
    $user = extras_get_user($uid);
    if (!$user['is_premium']) {
        json_response(403, [
            'success'         => false,
            'require_premium' => true,
            'message'         => 'Fitur Bookmark khusus Premium Member. Upgrade sekarang untuk menikmati fitur ini!',
        ]);
    }
    $res = extras_toggle_bookmark($uid, $eventId);
    json_response(200, [
        'success'   => true,
        'added'     => $res['added'],
        'bookmarks' => $res['bookmarks'],
        'message'   => $res['added'] ? 'Event ditambahkan ke Bookmark' : 'Event dihapus dari Bookmark',
    ]);
}

if ($action === 'upgrade_premium') {
    $method = trim((string) ($input['method'] ?? 'QRIS'));
    $updated = extras_set_premium($uid, true, $method);
    json_response(200, [
        'success'    => true,
        'message'    => 'Selamat! Akun Anda kini berstatus Premium Member selama 2 bulan.',
        'is_premium' => $updated['is_premium'],
        'premium'    => $updated['premium'],
    ]);
}

json_response(400, ['success' => false, 'message' => 'Aksi tidak dikenal']);
