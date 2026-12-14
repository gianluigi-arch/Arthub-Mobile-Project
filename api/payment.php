<?php
require_once __DIR__ . '/../config/auth.php';
require_once __DIR__ . '/../config/db.php';

$uid = require_login_api();
expire_pending_orders($conn);

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $res = $conn->query("SELECT id_metode, nama_metode, grup FROM metode_pembayaran ORDER BY id_metode ASC");
    $methods = [];
    $grouped = [];
    if ($res) {
        while ($row = $res->fetch_assoc()) {
            $item = [
                'id_metode'   => (int) $row['id_metode'],
                'nama_metode' => $row['nama_metode'],
                'grup'        => $row['grup'],
            ];
            $methods[] = $item;
            $grouped[$row['grup']][] = $item;
        }
        $res->free();
    }
    json_response(200, [
        'success' => true,
        'methods' => $methods,
        'grouped' => $grouped,
    ]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(405, ['success' => false, 'message' => 'Method tidak diizinkan']);
}

$input = read_request_data();
$action = trim((string) ($input['action'] ?? ''));
$kodePesan = trim((string) ($input['kode_pesan'] ?? ''));

if ($kodePesan === '') {
    json_response(422, ['success' => false, 'message' => 'Kode pesanan wajib diisi']);
}

$chk = $conn->prepare("SELECT kode_pesan, id_pengguna, status FROM pemesanan WHERE kode_pesan = ? LIMIT 1");
$chk->bind_param('s', $kodePesan);
$chk->execute();
$order = $chk->get_result()->fetch_assoc();
$chk->close();

if (!$order || (int) $order['id_pengguna'] !== $uid) {
    json_response(404, ['success' => false, 'message' => 'Pesanan tidak ditemukan']);
}

if ($action === 'change_method') {
    if ($order['status'] !== 'menunggu_pembayaran') {
        json_response(422, ['success' => false, 'message' => 'Metode pembayaran hanya dapat diubah saat menunggu pembayaran']);
    }
    $idMetode = (int) ($input['id_metode'] ?? 0);
    if ($idMetode <= 0) {
        json_response(422, ['success' => false, 'message' => 'Metode pembayaran tidak valid']);
    }
    $mChk = $conn->prepare("SELECT id_metode, nama_metode, grup FROM metode_pembayaran WHERE id_metode = ? LIMIT 1");
    $mChk->bind_param('i', $idMetode);
    $mChk->execute();
    $mRow = $mChk->get_result()->fetch_assoc();
    $mChk->close();
    if (!$mRow) {
        json_response(404, ['success' => false, 'message' => 'Metode pembayaran tidak ditemukan']);
    }

    $u = $conn->prepare("UPDATE pembayaran SET id_metode = ? WHERE kode_pesan = ?");
    $u->bind_param('is', $idMetode, $kodePesan);
    $u->execute();
    $u->close();

    json_response(200, [
        'success' => true,
        'message' => 'Metode pembayaran diperbarui',
        'method'  => $mRow,
    ]);
}

if ($action === 'confirm') {
    if ($order['status'] === 'lunas') {
        json_response(200, ['success' => true, 'message' => 'Pembayaran sudah lunas']);
    }
    if ($order['status'] !== 'menunggu_pembayaran') {
        json_response(422, ['success' => false, 'message' => 'Pesanan sudah tidak aktif (' . $order['status'] . ')']);
    }

    $conn->begin_transaction();
    try {
        $u1 = $conn->prepare("UPDATE pemesanan SET status = 'lunas' WHERE kode_pesan = ?");
        $u1->bind_param('s', $kodePesan);
        $u1->execute();
        $u1->close();

        $u2 = $conn->prepare("UPDATE pembayaran SET status = 'lunas', tgl_bayar = NOW() WHERE kode_pesan = ?");
        $u2->bind_param('s', $kodePesan);
        $u2->execute();
        $u2->close();

        $conn->commit();
        json_response(200, [
            'success'    => true,
            'message'    => 'Pembayaran berhasil dikonfirmasi!',
            'kode_pesan' => $kodePesan,
        ]);
    } catch (Throwable $e) {
        $conn->rollback();
        json_response(500, ['success' => false, 'message' => 'Gagal mengonfirmasi pembayaran']);
    }
}

if ($action === 'cancel') {
    if ($order['status'] !== 'menunggu_pembayaran') {
        json_response(422, ['success' => false, 'message' => 'Hanya pesanan yang menunggu pembayaran yang bisa dibatalkan']);
    }

    $conn->begin_transaction();
    try {
        $det = $conn->prepare("SELECT id_kategori_tiket, quantity FROM detail_pemesanan WHERE kode_pesan = ?");
        $det->bind_param('s', $kodePesan);
        $det->execute();
        $dRes = $det->get_result();
        while ($dRow = $dRes->fetch_assoc()) {
            $qty = (int) $dRow['quantity'];
            $ktId = (int) $dRow['id_kategori_tiket'];
            $upd = $conn->prepare("UPDATE kategori_tiket SET stok = stok + ? WHERE id_kategori_tiket = ?");
            $upd->bind_param('ii', $qty, $ktId);
            $upd->execute();
            $upd->close();
        }
        $det->close();

        $u1 = $conn->prepare("UPDATE pemesanan SET status = 'dibatalkan' WHERE kode_pesan = ?");
        $u1->bind_param('s', $kodePesan);
        $u1->execute();
        $u1->close();

        $u2 = $conn->prepare("UPDATE pembayaran SET status = 'gagal' WHERE kode_pesan = ?");
        $u2->bind_param('s', $kodePesan);
        $u2->execute();
        $u2->close();

        $u3 = $conn->prepare(
            "UPDATE e_tiket e JOIN detail_pemesanan d ON d.id_detail = e.id_detail SET e.status = 'dibatalkan' WHERE d.kode_pesan = ?"
        );
        $u3->bind_param('s', $kodePesan);
        $u3->execute();
        $u3->close();

        $conn->commit();
        json_response(200, ['success' => true, 'message' => 'Pesanan berhasil dibatalkan dan stok dikembalikan']);
    } catch (Throwable $e) {
        $conn->rollback();
        json_response(500, ['success' => false, 'message' => 'Gagal membatalkan pesanan']);
    }
}

json_response(400, ['success' => false, 'message' => 'Aksi tidak dikenal']);
