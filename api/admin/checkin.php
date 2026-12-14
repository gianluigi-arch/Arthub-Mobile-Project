<?php
require_once __DIR__ . '/../../config/auth.php';
require_once __DIR__ . '/../../config/db.php';

require_admin_api();

function lookup_ticket(mysqli $conn, string $kode): ?array {
    $st = $conn->prepare(
        "SELECT et.id_tiket, et.kode_tiket, et.nama_pemegang, et.email, et.no_hp, et.nik, et.status AS ticket_status, et.waktu_checkin,
                p.kode_pesan, p.status AS order_status, p.total,
                kt.nama_kategori AS nama_tiket,
                j.tgl_event, j.jam_mulai, j.jam_selesai,
                vn.nama_venue, vn.kota,
                e.nama_event
         FROM e_tiket et
         JOIN detail_pemesanan d ON d.id_detail = et.id_detail
         JOIN pemesanan p ON p.kode_pesan = d.kode_pesan
         JOIN kategori_tiket kt ON kt.id_kategori_tiket = d.id_kategori_tiket
         JOIN jadwal_event j ON j.id_jadwal = kt.id_jadwal
         JOIN venue vn ON vn.id_venue = j.id_venue
         JOIN event e ON e.id_event = j.id_event
         WHERE et.kode_tiket = ? LIMIT 1"
    );
    $st->bind_param('s', $kode);
    $st->execute();
    $row = $st->get_result()->fetch_assoc();
    $st->close();
    return $row ?: null;
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $kode = trim((string) ($_GET['kode_tiket'] ?? ''));
    $found = null;
    if ($kode !== '') {
        $found = lookup_ticket($conn, $kode);
    }

    $stats = ['total_tickets' => 0, 'checked_in' => 0, 'remaining_active' => 0];
    $sr = $conn->query(
        "SELECT COUNT(*) AS tot,
                SUM(CASE WHEN status='digunakan' THEN 1 ELSE 0 END) AS used,
                SUM(CASE WHEN status='aktif' THEN 1 ELSE 0 END) AS act
         FROM e_tiket"
    );
    if ($sr && ($r = $sr->fetch_assoc())) {
        $stats = [
            'total_tickets'    => (int) $r['tot'],
            'checked_in'       => (int) $r['used'],
            'remaining_active' => (int) $r['act'],
        ];
    }

    $recent = [];
    $rr = $conn->query(
        "SELECT et.kode_tiket, et.nama_pemegang, et.nik, et.status, et.waktu_checkin,
                e.nama_event, kt.nama_kategori AS nama_tiket, p.kode_pesan
         FROM e_tiket et
         JOIN detail_pemesanan d ON d.id_detail = et.id_detail
         JOIN pemesanan p ON p.kode_pesan = d.kode_pesan
         JOIN kategori_tiket kt ON kt.id_kategori_tiket = d.id_kategori_tiket
         JOIN jadwal_event j ON j.id_jadwal = kt.id_jadwal
         JOIN event e ON e.id_event = j.id_event
         ORDER BY (et.waktu_checkin IS NOT NULL) DESC, et.waktu_checkin DESC, et.id_tiket DESC
         LIMIT 25"
    );
    if ($rr) {
        while ($row = $rr->fetch_assoc()) $recent[] = $row;
        $rr->free();
    }

    json_response(200, [
        'success' => true,
        'ticket'  => $found,
        'stats'   => $stats,
        'tickets' => $recent,
    ]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(405, ['success' => false, 'message' => 'Method tidak diizinkan']);
}

$input = read_request_data();
$kode = trim((string) ($input['kode_tiket'] ?? ''));
if ($kode === '') json_response(422, ['success' => false, 'message' => 'Masukkan kode E-Tiket']);

$tik = lookup_ticket($conn, $kode);
if (!$tik) {
    json_response(404, ['success' => false, 'message' => "Kode tiket '$kode' tidak ditemukan"]);
}
if ($tik['order_status'] !== 'lunas') {
    json_response(422, ['success' => false, 'message' => "Check-in ditolak: pesanan {$tik['kode_pesan']} belum lunas ({$tik['order_status']})"]);
}
if ($tik['ticket_status'] === 'digunakan') {
    json_response(409, ['success' => false, 'message' => "Tiket sudah digunakan check-in pada {$tik['waktu_checkin']}"]);
}
if ($tik['ticket_status'] !== 'aktif') {
    json_response(422, ['success' => false, 'message' => "Tiket tidak valid (status: {$tik['ticket_status']})"]);
}

$u = $conn->prepare("UPDATE e_tiket SET status = 'digunakan', waktu_checkin = NOW() WHERE kode_tiket = ?");
$u->bind_param('s', $kode);
$u->execute();
$u->close();

$updated = lookup_ticket($conn, $kode);
json_response(200, [
    'success' => true,
    'message' => "Check-in berhasil untuk {$updated['nama_pemegang']} ({$updated['kode_tiket']})",
    'ticket'  => $updated,
]);
