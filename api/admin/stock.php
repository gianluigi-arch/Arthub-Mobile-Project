<?php
require_once __DIR__ . '/../../config/auth.php';
require_once __DIR__ . '/../../config/db.php';

require_admin_api();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $sql = "
    SELECT kt.id_kategori_tiket, kt.id_jadwal, kt.nama_kategori, kt.harga_satuan, kt.stok, kt.stok_min,
           j.tgl_event, j.jam_mulai, vn.nama_venue, vn.kota, e.id_event, e.nama_event, e.status AS event_status
    FROM kategori_tiket kt
    JOIN jadwal_event j ON j.id_jadwal = kt.id_jadwal
    JOIN venue vn ON vn.id_venue = j.id_venue
    JOIN event e ON e.id_event = j.id_event
    ORDER BY (kt.stok <= kt.stok_min) DESC, kt.stok ASC, e.nama_event ASC";
    $res = $conn->query($sql);
    $items = [];
    if ($res) {
        while ($r = $res->fetch_assoc()) {
            $stok = (int) $r['stok'];
            $min = (int) $r['stok_min'];
            $r['id_kategori_tiket'] = (int) $r['id_kategori_tiket'];
            $r['id_jadwal'] = (int) $r['id_jadwal'];
            $r['id_event'] = (int) $r['id_event'];
            $r['harga_satuan'] = (float) $r['harga_satuan'];
            $r['stok'] = $stok;
            $r['stok_min'] = $min;
            $r['is_low'] = $stok <= $min;
            $items[] = $r;
        }
        $res->free();
    }
    json_response(200, ['success' => true, 'items' => $items]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(405, ['success' => false, 'message' => 'Method tidak diizinkan']);
}

$input = read_request_data();
$id = (int) ($input['id_kategori_tiket'] ?? 0);
$stok = isset($input['stok']) ? (int) $input['stok'] : -1;
$min = isset($input['stok_min']) ? (int) $input['stok_min'] : -1;
$harga = isset($input['harga_satuan']) ? (float) $input['harga_satuan'] : -1.0;

if ($id <= 0 || $stok < 0 || $min < 0 || $harga <= 0) {
    json_response(422, ['success' => false, 'message' => 'Stok, batas minimal, dan harga harus bernilai valid']);
}

$st = $conn->prepare("UPDATE kategori_tiket SET stok = ?, stok_min = ?, harga_satuan = ? WHERE id_kategori_tiket = ?");
$st->bind_param('iidi', $stok, $min, $harga, $id);
$st->execute();
$st->close();

json_response(200, ['success' => true, 'message' => 'Stok & harga tiket berhasil diperbarui']);
