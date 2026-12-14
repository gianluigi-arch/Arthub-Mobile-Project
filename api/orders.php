<?php
require_once __DIR__ . '/../config/auth.php';
require_once __DIR__ . '/../config/db.php';

$uid = require_login_api();
expire_pending_orders($conn);

function resolve_poster_url(?string $poster): string {
    $p = trim((string) $poster);
    if ($p === '') return 'assets/img/default-poster.jpg';
    if (preg_match('#^https?://#i', $p) || strpos($p, 'assets/') === 0) return $p;
    $path = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'assets' . DIRECTORY_SEPARATOR . 'img' . DIRECTORY_SEPARATOR . basename($p);
    return file_exists($path) ? 'assets/img/' . basename($p) : 'assets/img/default-poster.jpg';
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $singleCode = trim((string) ($_GET['kode_pesan'] ?? ''));

    $sql = "
    SELECT p.kode_pesan, p.id_pengguna, p.tgl_pesan, p.batas_bayar,
           p.subtotal, p.pajak_lokal, p.biaya_layanan, p.proteksi, p.total, p.status,
           d.id_detail, d.quantity, d.harga_satuan,
           kt.id_kategori_tiket, kt.nama_kategori AS nama_tiket,
           j.id_jadwal, j.tgl_event, j.jam_mulai, j.jam_selesai,
           vn.nama_venue, vn.kota, vn.negara,
           e.id_event, e.nama_event, e.poster_url, e.tipe_event,
           ke.nama_kategori AS kategori_event,
           pay.id_pembayaran, pay.id_metode, pay.status AS status_bayar, pay.tgl_bayar,
           mp.nama_metode, mp.grup AS grup_metode
    FROM pemesanan p
    JOIN detail_pemesanan d ON d.kode_pesan = p.kode_pesan
    JOIN kategori_tiket kt  ON kt.id_kategori_tiket = d.id_kategori_tiket
    JOIN jadwal_event j     ON j.id_jadwal = kt.id_jadwal
    JOIN venue vn           ON vn.id_venue = j.id_venue
    JOIN event e            ON e.id_event = j.id_event
    JOIN kategori_event ke  ON ke.id_kategori = e.id_kategori
    LEFT JOIN pembayaran pay       ON pay.kode_pesan = p.kode_pesan
    LEFT JOIN metode_pembayaran mp ON mp.id_metode = pay.id_metode
    WHERE p.id_pengguna = ?
    ";

    if ($singleCode !== '') {
        $stmt = $conn->prepare($sql . " AND p.kode_pesan = ? LIMIT 1");
        $stmt->bind_param('is', $uid, $singleCode);
    } else {
        $stmt = $conn->prepare($sql . " ORDER BY p.tgl_pesan DESC");
        $stmt->bind_param('i', $uid);
    }
    $stmt->execute();
    $res = $stmt->get_result();

    $orders = [];
    while ($row = $res->fetch_assoc()) {
        $kode = $row['kode_pesan'];
        $tStmt = $conn->prepare(
            "SELECT e.id_tiket, e.kode_tiket, e.nama_pemegang, e.email, e.no_hp, e.nik, e.status, e.waktu_checkin
             FROM e_tiket e
             JOIN detail_pemesanan d ON d.id_detail = e.id_detail
             WHERE d.kode_pesan = ?
             ORDER BY e.id_tiket ASC"
        );
        $tStmt->bind_param('s', $kode);
        $tStmt->execute();
        $tRes = $tStmt->get_result();
        $tickets = [];
        while ($t = $tRes->fetch_assoc()) {
            $t['id_tiket'] = (int) $t['id_tiket'];
            $tickets[] = $t;
        }
        $tStmt->close();

        $orders[] = [
            'kode_pesan'        => $row['kode_pesan'],
            'tgl_pesan'         => $row['tgl_pesan'],
            'batas_bayar'       => $row['batas_bayar'],
            'subtotal'          => (float) $row['subtotal'],
            'pajak_lokal'       => (float) $row['pajak_lokal'],
            'biaya_layanan'     => (float) $row['biaya_layanan'],
            'proteksi'          => (float) $row['proteksi'],
            'total'             => (float) $row['total'],
            'status'            => $row['status'],
            'quantity'          => (int) $row['quantity'],
            'harga_satuan'      => (float) $row['harga_satuan'],
            'id_kategori_tiket' => (int) $row['id_kategori_tiket'],
            'nama_tiket'        => $row['nama_tiket'],
            'id_jadwal'         => (int) $row['id_jadwal'],
            'tgl_event'         => $row['tgl_event'],
            'jam_mulai'         => $row['jam_mulai'],
            'jam_selesai'       => $row['jam_selesai'],
            'nama_venue'        => $row['nama_venue'],
            'kota'              => $row['kota'],
            'negara'            => $row['negara'],
            'id_event'          => (int) $row['id_event'],
            'nama_event'        => $row['nama_event'],
            'poster_src'        => resolve_poster_url($row['poster_url']),
            'tipe_event'        => $row['tipe_event'],
            'kategori_event'    => $row['kategori_event'],
            'id_metode'         => (int) ($row['id_metode'] ?? 1),
            'nama_metode'       => $row['nama_metode'] ?? 'QRIS',
            'grup_metode'       => $row['grup_metode'] ?? 'QRIS',
            'status_bayar'      => $row['status_bayar'] ?? 'menunggu',
            'tgl_bayar'         => $row['tgl_bayar'],
            'tickets'           => $tickets,
        ];
    }
    $stmt->close();

    if ($singleCode !== '') {
        if (empty($orders)) {
            json_response(404, ['success' => false, 'message' => 'Pesanan tidak ditemukan']);
        }
        json_response(200, ['success' => true, 'order' => $orders[0]]);
    }

    json_response(200, ['success' => true, 'orders' => $orders]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(405, ['success' => false, 'message' => 'Method tidak diizinkan']);
}

$input = read_request_data();
$ktId = (int) ($input['id_kategori_tiket'] ?? 0);
$qty = (int) ($input['quantity'] ?? 0);
$idMetode = (int) ($input['id_metode'] ?? 1);
$useProtection = !empty($input['use_protection']);
$penonton = $input['penonton'] ?? [];

if ($ktId <= 0 || $qty < 1 || $qty > 5) {
    json_response(422, ['success' => false, 'message' => 'Kategori tiket atau jumlah (1-5) tidak valid']);
}
if (!is_array($penonton) || count($penonton) !== $qty) {
    json_response(422, ['success' => false, 'message' => 'Data pemegang tiket harus diisi sesuai jumlah tiket']);
}

$cleanAttendees = [];
foreach ($penonton as $idx => $p) {
    $n = trim((string) ($p['nama_pemegang'] ?? ''));
    $em = strtolower(trim((string) ($p['email'] ?? '')));
    $hp = preg_replace('/[\s\-]/', '', trim((string) ($p['no_hp'] ?? '')));
    $nik = preg_replace('/\D/', '', trim((string) ($p['nik'] ?? '')));
    $num = $idx + 1;
    if (mb_strlen($n) < 2 || mb_strlen($n) > 100) {
        json_response(422, ['success' => false, 'message' => "Nama pemegang tiket #$num wajib 2-100 karakter"]);
    }
    if (!filter_var($em, FILTER_VALIDATE_EMAIL) || strlen($em) > 100) {
        json_response(422, ['success' => false, 'message' => "Email pemegang tiket #$num tidak valid"]);
    }
    if (!preg_match('/^(?:\+?62|0)[0-9]{8,14}$/', $hp)) {
        json_response(422, ['success' => false, 'message' => "Nomor HP pemegang tiket #$num tidak valid"]);
    }
    if (strlen($nik) !== 16) {
        json_response(422, ['success' => false, 'message' => "NIK pemegang tiket #$num wajib 16 digit angka"]);
    }
    $cleanAttendees[] = [
        'nama_pemegang' => $n,
        'email'         => $em,
        'no_hp'         => ltrim($hp, '+'),
        'nik'           => $nik,
    ];
}

if ($idMetode <= 0) {
    $idMetode = 1;
}

// Verify payment method exists
$mChk = $conn->prepare("SELECT id_metode FROM metode_pembayaran WHERE id_metode = ? LIMIT 1");
$mChk->bind_param('i', $idMetode);
$mChk->execute();
$mRow = $mChk->get_result()->fetch_assoc();
$mChk->close();
if (!$mRow) {
    $mFallback = $conn->query("SELECT id_metode FROM metode_pembayaran ORDER BY id_metode ASC LIMIT 1");
    $mf = $mFallback ? $mFallback->fetch_assoc() : null;
    if (!$mf) {
        json_response(500, ['success' => false, 'message' => 'Metode pembayaran belum tersedia di database']);
    }
    $idMetode = (int) $mf['id_metode'];
}

$conn->begin_transaction();
try {
    $stmt = $conn->prepare(
        "SELECT kt.id_kategori_tiket, kt.harga_satuan, kt.stok, e.nama_event, e.status AS event_status
         FROM kategori_tiket kt
         JOIN jadwal_event j ON j.id_jadwal = kt.id_jadwal
         JOIN event e ON e.id_event = j.id_event
         WHERE kt.id_kategori_tiket = ? FOR UPDATE"
    );
    $stmt->bind_param('i', $ktId);
    $stmt->execute();
    $tier = $stmt->get_result()->fetch_assoc();
    $stmt->close();

    if (!$tier || $tier['event_status'] !== 'aktif') {
        $conn->rollback();
        json_response(404, ['success' => false, 'message' => 'Tiket event tidak tersedia']);
    }
    if ((int) $tier['stok'] < $qty) {
        $conn->rollback();
        json_response(409, ['success' => false, 'message' => 'Stok tiket tidak mencukupi (tersisa ' . (int) $tier['stok'] . ')']);
    }

    $hargaSatuan = (float) $tier['harga_satuan'];
    $subtotal = round($hargaSatuan * $qty, 2);
    $pajakLokal = round($subtotal * 0.10, 2);
    $biayaLayanan = 0.00;
    $proteksi = $useProtection ? round(10000.00 * $qty, 2) : 0.00;
    $total = round($subtotal + $pajakLokal + $biayaLayanan + $proteksi, 2);

    // Generate unique kode_pesan <= 15 chars (e.g. ORD-2026-0006 or ORD-2612141234)
    $yr = date('Y');
    $seqRes = $conn->query("SELECT COUNT(*) AS cnt FROM pemesanan");
    $seq = ($seqRes ? (int) $seqRes->fetch_assoc()['cnt'] : 0) + 1;
    $kodePesan = sprintf('ORD-%s-%04d', $yr, $seq); // 13 chars
    $dupChk = $conn->prepare("SELECT 1 FROM pemesanan WHERE kode_pesan = ? LIMIT 1");
    $dupChk->bind_param('s', $kodePesan);
    $dupChk->execute();
    if ($dupChk->get_result()->fetch_row()) {
        $kodePesan = 'ORD-' . date('ymd') . str_pad((string) random_int(0, 9999), 4, '0', STR_PAD_LEFT); // 14 chars
    }
    $dupChk->close();

    $statusOrder = 'menunggu_pembayaran';
    $insOrd = $conn->prepare(
        "INSERT INTO pemesanan (kode_pesan, id_pengguna, tgl_pesan, batas_bayar, subtotal, pajak_lokal, biaya_layanan, proteksi, total, status)
         VALUES (?, ?, NOW(), DATE_ADD(NOW(), INTERVAL 2 HOUR), ?, ?, ?, ?, ?, ?)"
    );
    $insOrd->bind_param('siddddds', $kodePesan, $uid, $subtotal, $pajakLokal, $biayaLayanan, $proteksi, $total, $statusOrder);
    $insOrd->execute();
    $insOrd->close();

    $insDet = $conn->prepare(
        "INSERT INTO detail_pemesanan (kode_pesan, id_kategori_tiket, quantity, harga_satuan, subtotal)
         VALUES (?, ?, ?, ?, ?)"
    );
    $insDet->bind_param('siidd', $kodePesan, $ktId, $qty, $hargaSatuan, $subtotal);
    $insDet->execute();
    $idDetail = (int) $insDet->insert_id;
    $insDet->close();

    $updStok = $conn->prepare("UPDATE kategori_tiket SET stok = stok - ? WHERE id_kategori_tiket = ?");
    $updStok->bind_param('ii', $qty, $ktId);
    $updStok->execute();
    $updStok->close();

    $statusPay = 'menunggu';
    $insPay = $conn->prepare(
        "INSERT INTO pembayaran (kode_pesan, id_metode, jumlah, status, tgl_bayar) VALUES (?, ?, ?, ?, NULL)"
    );
    $insPay->bind_param('sids', $kodePesan, $idMetode, $total, $statusPay);
    $insPay->execute();
    $insPay->close();

    $prefix = strtoupper(substr(preg_replace('/[^A-Za-z]/', '', $tier['nama_event']) ?: 'ART', 0, 3));
    $statusTiket = 'aktif';
    foreach ($cleanAttendees as $i => $att) {
        $kodeTiket = sprintf('TKT-%s-%s%d', $prefix, strtoupper(substr(bin2hex(random_bytes(3)), 0, 6)), $i + 1); // <= 16 chars
        $insTik = $conn->prepare(
            "INSERT INTO e_tiket (id_detail, kode_tiket, nama_pemegang, email, no_hp, nik, status, waktu_checkin)
             VALUES (?, ?, ?, ?, ?, ?, ?, NULL)"
        );
        $insTik->bind_param(
            'issssss',
            $idDetail,
            $kodeTiket,
            $att['nama_pemegang'],
            $att['email'],
            $att['no_hp'],
            $att['nik'],
            $statusTiket
        );
        $insTik->execute();
        $insTik->close();
    }

    $bRes = $conn->prepare("SELECT batas_bayar FROM pemesanan WHERE kode_pesan = ?");
    $bRes->bind_param('s', $kodePesan);
    $bRes->execute();
    $bRow = $bRes->get_result()->fetch_assoc();
    $bRes->close();

    $conn->commit();
    json_response(201, [
        'success'     => true,
        'message'     => 'Pesanan berhasil dibuat. Silakan selesaikan pembayaran.',
        'kode_pesan'  => $kodePesan,
        'total'       => $total,
        'batas_bayar' => $bRow['batas_bayar'] ?? null,
    ]);
} catch (Throwable $e) {
    $conn->rollback();
    json_response(500, ['success' => false, 'message' => 'Gagal memproses pesanan: ' . $e->getMessage()]);
}
