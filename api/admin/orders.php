<?php
require_once __DIR__ . '/../../config/auth.php';
require_once __DIR__ . '/../../config/db.php';

require_admin_api();
expire_pending_orders($conn);

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $status = trim((string) ($_GET['status'] ?? ''));
    $search = strtolower(trim((string) ($_GET['search'] ?? '')));

    $sql = "
    SELECT p.kode_pesan, p.id_pengguna, p.tgl_pesan, p.batas_bayar, p.subtotal, p.pajak_lokal,
           p.biaya_layanan, p.proteksi, p.total, p.status,
           pg.nama_lengkap, pg.email AS user_email, pg.no_hp AS user_hp,
           d.quantity, d.harga_satuan, kt.nama_kategori AS nama_tiket,
           j.tgl_event, vn.nama_venue, vn.kota, e.nama_event,
           pay.status AS status_bayar, pay.tgl_bayar, mp.nama_metode
    FROM pemesanan p
    JOIN pengguna pg ON pg.id_pengguna = p.id_pengguna
    JOIN detail_pemesanan d ON d.kode_pesan = p.kode_pesan
    JOIN kategori_tiket kt ON kt.id_kategori_tiket = d.id_kategori_tiket
    JOIN jadwal_event j ON j.id_jadwal = kt.id_jadwal
    JOIN venue vn ON vn.id_venue = j.id_venue
    JOIN event e ON e.id_event = j.id_event
    LEFT JOIN pembayaran pay ON pay.kode_pesan = p.kode_pesan
    LEFT JOIN metode_pembayaran mp ON mp.id_metode = pay.id_metode
    ORDER BY p.tgl_pesan DESC";
    $res = $conn->query($sql);
    $orders = [];
    if ($res) {
        while ($row = $res->fetch_assoc()) {
            if ($status !== '' && $status !== 'all' && $row['status'] !== $status) {
                continue;
            }
            if ($search !== '') {
                $hay = strtolower($row['kode_pesan'] . ' ' . $row['nama_lengkap'] . ' ' . $row['user_email'] . ' ' . $row['nama_event']);
                if (strpos($hay, $search) === false) continue;
            }

            $kode = $row['kode_pesan'];
            $ts = $conn->prepare(
                "SELECT et.kode_tiket, et.nama_pemegang, et.nik, et.status, et.waktu_checkin
                 FROM e_tiket et JOIN detail_pemesanan dp ON dp.id_detail = et.id_detail
                 WHERE dp.kode_pesan = ?"
            );
            $ts->bind_param('s', $kode);
            $ts->execute();
            $tRes = $ts->get_result();
            $tickets = [];
            while ($t = $tRes->fetch_assoc()) $tickets[] = $t;
            $ts->close();

            $row['total'] = (float) $row['total'];
            $row['subtotal'] = (float) $row['subtotal'];
            $row['pajak_lokal'] = (float) $row['pajak_lokal'];
            $row['proteksi'] = (float) $row['proteksi'];
            $row['quantity'] = (int) $row['quantity'];
            $row['tickets'] = $tickets;
            $orders[] = $row;
        }
        $res->free();
    }
    json_response(200, ['success' => true, 'orders' => $orders]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(405, ['success' => false, 'message' => 'Method tidak diizinkan']);
}

$input = read_request_data();
$action = trim((string) ($input['action'] ?? ''));
$kode = trim((string) ($input['kode_pesan'] ?? ''));

if ($kode === '') json_response(422, ['success' => false, 'message' => 'Kode pesanan wajib diisi']);

$chk = $conn->prepare("SELECT status FROM pemesanan WHERE kode_pesan = ? LIMIT 1");
$chk->bind_param('s', $kode);
$chk->execute();
$ord = $chk->get_result()->fetch_assoc();
$chk->close();
if (!$ord) json_response(404, ['success' => false, 'message' => 'Pesanan tidak ditemukan']);

if ($action === 'confirm') {
    if ($ord['status'] !== 'menunggu_pembayaran') {
        json_response(422, ['success' => false, 'message' => 'Hanya pesanan menunggu pembayaran yang bisa dikonfirmasi']);
    }
    $conn->begin_transaction();
    try {
        $u1 = $conn->prepare("UPDATE pemesanan SET status = 'lunas' WHERE kode_pesan = ?");
        $u1->bind_param('s', $kode); $u1->execute(); $u1->close();
        $u2 = $conn->prepare("UPDATE pembayaran SET status = 'lunas', tgl_bayar = NOW() WHERE kode_pesan = ?");
        $u2->bind_param('s', $kode); $u2->execute(); $u2->close();
        $conn->commit();
        json_response(200, ['success' => true, 'message' => "Pesanan $kode ditandai LUNAS"]);
    } catch (Throwable $e) {
        $conn->rollback();
        json_response(500, ['success' => false, 'message' => 'Gagal mengonfirmasi pesanan']);
    }
}

if ($action === 'cancel') {
    if (!in_array($ord['status'], ['menunggu_pembayaran', 'lunas'], true)) {
        json_response(422, ['success' => false, 'message' => 'Pesanan sudah berstatus ' . $ord['status']]);
    }
    $conn->begin_transaction();
    try {
        $det = $conn->prepare("SELECT id_kategori_tiket, quantity FROM detail_pemesanan WHERE kode_pesan = ?");
        $det->bind_param('s', $kode);
        $det->execute();
        $dr = $det->get_result();
        while ($d = $dr->fetch_assoc()) {
            $q = (int) $d['quantity']; $kt = (int) $d['id_kategori_tiket'];
            $us = $conn->prepare("UPDATE kategori_tiket SET stok = stok + ? WHERE id_kategori_tiket = ?");
            $us->bind_param('ii', $q, $kt); $us->execute(); $us->close();
        }
        $det->close();

        $u1 = $conn->prepare("UPDATE pemesanan SET status = 'dibatalkan' WHERE kode_pesan = ?");
        $u1->bind_param('s', $kode); $u1->execute(); $u1->close();
        $u2 = $conn->prepare("UPDATE pembayaran SET status = 'gagal' WHERE kode_pesan = ?");
        $u2->bind_param('s', $kode); $u2->execute(); $u2->close();
        $u3 = $conn->prepare("UPDATE e_tiket e JOIN detail_pemesanan d ON d.id_detail = e.id_detail SET e.status = 'dibatalkan' WHERE d.kode_pesan = ?");
        $u3->bind_param('s', $kode); $u3->execute(); $u3->close();
        $conn->commit();
        json_response(200, ['success' => true, 'message' => "Pesanan $kode dibatalkan & stok dikembalikan"]);
    } catch (Throwable $e) {
        $conn->rollback();
        json_response(500, ['success' => false, 'message' => 'Gagal membatalkan pesanan']);
    }
}

json_response(400, ['success' => false, 'message' => 'Aksi tidak dikenal']);
