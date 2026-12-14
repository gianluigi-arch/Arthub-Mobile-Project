<?php
require_once __DIR__ . '/../../config/auth.php';
require_once __DIR__ . '/../../config/db.php';

$adminId = require_admin_api();

function admin_resolve_poster(?string $p): string {
    $p = trim((string) $p);
    if ($p === '') return '../assets/img/default-poster.jpg';
    if (preg_match('#^https?://#i', $p)) return $p;
    if (strpos($p, 'assets/') === 0) return '../' . $p;
    $path = dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . 'assets' . DIRECTORY_SEPARATOR . 'img' . DIRECTORY_SEPARATOR . basename($p);
    return file_exists($path) ? '../assets/img/' . basename($p) : '../assets/img/default-poster.jpg';
}

function handle_poster_upload(string $fallbackUrl): string {
    if (!empty($_FILES['poster']['tmp_name']) && $_FILES['poster']['error'] === UPLOAD_ERR_OK) {
        $ext = strtolower(pathinfo($_FILES['poster']['name'], PATHINFO_EXTENSION));
        if (!in_array($ext, ['jpg', 'jpeg', 'png', 'webp'], true)) {
            json_response(422, ['success' => false, 'message' => 'Format poster harus JPG, PNG, atau WEBP']);
        }
        $fname = 'event_' . time() . '_' . bin2hex(random_bytes(3)) . '.' . $ext;
        $destDir = dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . 'assets' . DIRECTORY_SEPARATOR . 'img';
        if (!is_dir($destDir)) @mkdir($destDir, 0775, true);
        if (move_uploaded_file($_FILES['poster']['tmp_name'], $destDir . DIRECTORY_SEPARATOR . $fname)) {
            return $fname;
        }
    }
    return trim($fallbackUrl) !== '' ? trim($fallbackUrl) : 'default-poster.jpg';
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $cats = [];
    $cr = $conn->query("SELECT id_kategori, nama_kategori FROM kategori_event ORDER BY id_kategori ASC");
    if ($cr) {
        while ($r = $cr->fetch_assoc()) $cats[] = ['id_kategori' => (int) $r['id_kategori'], 'nama_kategori' => $r['nama_kategori']];
        $cr->free();
    }

    $venues = [];
    $vr = $conn->query("SELECT id_venue, nama_venue, kota, negara FROM venue ORDER BY id_venue ASC");
    if ($vr) {
        while ($r = $vr->fetch_assoc()) {
            $r['id_venue'] = (int) $r['id_venue'];
            $venues[] = $r;
        }
        $vr->free();
    }

    $events = [];
    $er = $conn->query(
        "SELECT e.*, k.nama_kategori, pg.nama_lengkap AS author_name,
                COALESCE(v.total_terjual, 0) AS total_terjual
         FROM event e
         JOIN kategori_event k ON k.id_kategori = e.id_kategori
         LEFT JOIN pengguna pg ON pg.id_pengguna = e.created_by
         LEFT JOIN v_event_rekomendasi v ON v.id_event = e.id_event
         ORDER BY e.id_event DESC"
    );
    if ($er) {
        while ($ev = $er->fetch_assoc()) {
            $evId = (int) $ev['id_event'];
            $schStmt = $conn->prepare(
                "SELECT j.*, vn.nama_venue, vn.kota, vn.negara
                 FROM jadwal_event j
                 JOIN venue vn ON vn.id_venue = j.id_venue
                 WHERE j.id_event = ? ORDER BY j.tgl_event ASC"
            );
            $schStmt->bind_param('i', $evId);
            $schStmt->execute();
            $sRes = $schStmt->get_result();
            $schedules = [];
            while ($s = $sRes->fetch_assoc()) {
                $jid = (int) $s['id_jadwal'];
                $tStmt = $conn->prepare("SELECT * FROM kategori_tiket WHERE id_jadwal = ? ORDER BY harga_satuan ASC");
                $tStmt->bind_param('i', $jid);
                $tStmt->execute();
                $tRes = $tStmt->get_result();
                $tiers = [];
                while ($t = $tRes->fetch_assoc()) {
                    $tiers[] = [
                        'id_kategori_tiket' => (int) $t['id_kategori_tiket'],
                        'nama_kategori'     => $t['nama_kategori'],
                        'harga_satuan'      => (float) $t['harga_satuan'],
                        'stok'              => (int) $t['stok'],
                        'stok_min'          => (int) $t['stok_min'],
                    ];
                }
                $tStmt->close();
                $s['id_jadwal'] = $jid;
                $s['tickets'] = $tiers;
                $schedules[] = $s;
            }
            $schStmt->close();

            $events[] = [
                'id_event'      => $evId,
                'id_kategori'   => (int) $ev['id_kategori'],
                'nama_kategori' => $ev['nama_kategori'],
                'nama_event'    => $ev['nama_event'],
                'deskripsi'     => $ev['deskripsi'],
                'poster_url'    => $ev['poster_url'],
                'poster_src'    => admin_resolve_poster($ev['poster_url']),
                'tipe_event'    => $ev['tipe_event'],
                'status'        => $ev['status'],
                'author_name'   => $ev['author_name'] ?? 'Admin',
                'total_terjual' => (int) $ev['total_terjual'],
                'created_at'    => $ev['created_at'],
                'schedules'     => $schedules,
            ];
        }
        $er->free();
    }

    json_response(200, [
        'success'    => true,
        'events'     => $events,
        'categories' => $cats,
        'venues'     => $venues,
    ]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(405, ['success' => false, 'message' => 'Method tidak diizinkan']);
}

$input = read_request_data();
$action = trim((string) ($input['action'] ?? ''));

$allowedTipe = ['tour', 'non_tour', 'theater', 'art_exhibition'];
$allowedStatus = ['draft', 'aktif', 'selesai'];

if ($action === 'create_event') {
    $idKat = (int) ($input['id_kategori'] ?? 0);
    $nama = trim((string) ($input['nama_event'] ?? ''));
    $desc = trim((string) ($input['deskripsi'] ?? ''));
    $tipe = trim((string) ($input['tipe_event'] ?? 'non_tour'));
    $status = trim((string) ($input['status'] ?? 'aktif'));
    $poster = handle_poster_upload((string) ($input['poster_url'] ?? 'default-poster.jpg'));

    if ($idKat <= 0 || $nama === '' || !in_array($tipe, $allowedTipe, true) || !in_array($status, $allowedStatus, true)) {
        json_response(422, ['success' => false, 'message' => 'Data event tidak lengkap atau tidak valid']);
    }

    $conn->begin_transaction();
    try {
        $st = $conn->prepare(
            "INSERT INTO event (id_kategori, created_by, nama_event, deskripsi, poster_url, tipe_event, status)
             VALUES (?, ?, ?, ?, ?, ?, ?)"
        );
        $st->bind_param('iisssss', $idKat, $adminId, $nama, $desc, $poster, $tipe, $status);
        $st->execute();
        $evId = (int) $st->insert_id;
        $st->close();

        // Optional initial schedule
        $tgl = trim((string) ($input['tgl_event'] ?? ''));
        $jamMulai = trim((string) ($input['jam_mulai'] ?? '19:00:00'));
        $jamSelesai = trim((string) ($input['jam_selesai'] ?? '22:00:00'));
        $idVenue = (int) ($input['id_venue'] ?? 0);
        $newVenue = trim((string) ($input['new_venue_name'] ?? ''));
        $newKota = trim((string) ($input['new_venue_kota'] ?? ''));
        $newNegara = trim((string) ($input['new_venue_negara'] ?? 'Indonesia'));

        if ($newVenue !== '' && $newKota !== '') {
            $vs = $conn->prepare("INSERT INTO venue (nama_venue, kota, negara) VALUES (?, ?, ?)");
            $vs->bind_param('sss', $newVenue, $newKota, $newNegara);
            $vs->execute();
            $idVenue = (int) $vs->insert_id;
            $vs->close();
        }

        if ($tgl !== '' && $idVenue > 0) {
            if (strlen($jamMulai) === 5) $jamMulai .= ':00';
            if (strlen($jamSelesai) === 5) $jamSelesai .= ':00';
            $js = $conn->prepare(
                "INSERT INTO jadwal_event (id_event, id_venue, tgl_event, jam_mulai, jam_selesai) VALUES (?, ?, ?, ?, ?)"
            );
            $js->bind_param('iisss', $evId, $idVenue, $tgl, $jamMulai, $jamSelesai);
            $js->execute();
            $jid = (int) $js->insert_id;
            $js->close();

            $tierName = trim((string) ($input['tier_name'] ?? 'Reguler'));
            $tierPrice = (float) ($input['tier_price'] ?? 0);
            $tierStock = (int) ($input['tier_stock'] ?? 0);
            $tierMin = (int) ($input['tier_min'] ?? 5);
            if ($tierName !== '' && $tierPrice > 0) {
                $ts = $conn->prepare(
                    "INSERT INTO kategori_tiket (id_jadwal, nama_kategori, harga_satuan, stok, stok_min) VALUES (?, ?, ?, ?, ?)"
                );
                $ts->bind_param('isdii', $jid, $tierName, $tierPrice, $tierStock, $tierMin);
                $ts->execute();
                $ts->close();
            }
        }

        $conn->commit();
        json_response(201, ['success' => true, 'message' => 'Event berhasil ditambahkan', 'id_event' => $evId]);
    } catch (Throwable $e) {
        $conn->rollback();
        json_response(500, ['success' => false, 'message' => 'Gagal menambah event: ' . $e->getMessage()]);
    }
}

if ($action === 'update_event') {
    $evId = (int) ($input['id_event'] ?? 0);
    $idKat = (int) ($input['id_kategori'] ?? 0);
    $nama = trim((string) ($input['nama_event'] ?? ''));
    $desc = trim((string) ($input['deskripsi'] ?? ''));
    $tipe = trim((string) ($input['tipe_event'] ?? 'non_tour'));
    $status = trim((string) ($input['status'] ?? 'aktif'));
    $poster = handle_poster_upload((string) ($input['poster_url'] ?? 'default-poster.jpg'));

    if ($evId <= 0 || $idKat <= 0 || $nama === '' || !in_array($tipe, $allowedTipe, true) || !in_array($status, $allowedStatus, true)) {
        json_response(422, ['success' => false, 'message' => 'Data update event tidak valid']);
    }

    $st = $conn->prepare(
        "UPDATE event SET id_kategori = ?, nama_event = ?, deskripsi = ?, poster_url = ?, tipe_event = ?, status = ? WHERE id_event = ?"
    );
    $st->bind_param('isssssi', $idKat, $nama, $desc, $poster, $tipe, $status, $evId);
    $st->execute();
    $st->close();
    json_response(200, ['success' => true, 'message' => 'Event berhasil diperbarui']);
}

if ($action === 'delete_event') {
    $evId = (int) ($input['id_event'] ?? 0);
    if ($evId <= 0) json_response(422, ['success' => false, 'message' => 'ID event tidak valid']);

    $chk = $conn->prepare(
        "SELECT COUNT(*) AS cnt FROM detail_pemesanan d
         JOIN kategori_tiket kt ON kt.id_kategori_tiket = d.id_kategori_tiket
         JOIN jadwal_event j ON j.id_jadwal = kt.id_jadwal
         WHERE j.id_event = ?"
    );
    $chk->bind_param('i', $evId);
    $chk->execute();
    $cnt = (int) $chk->get_result()->fetch_assoc()['cnt'];
    $chk->close();

    if ($cnt > 0) {
        $u = $conn->prepare("UPDATE event SET status = 'selesai' WHERE id_event = ?");
        $u->bind_param('i', $evId);
        $u->execute();
        $u->close();
        json_response(200, ['success' => true, 'message' => 'Event sudah memiliki transaksi, status diubah menjadi Selesai.']);
    }

    $conn->begin_transaction();
    try {
        $d1 = $conn->prepare("DELETE kt FROM kategori_tiket kt JOIN jadwal_event j ON j.id_jadwal = kt.id_jadwal WHERE j.id_event = ?");
        $d1->bind_param('i', $evId);
        $d1->execute();
        $d1->close();

        $d2 = $conn->prepare("DELETE FROM jadwal_event WHERE id_event = ?");
        $d2->bind_param('i', $evId);
        $d2->execute();
        $d2->close();

        $d3 = $conn->prepare("DELETE FROM event WHERE id_event = ?");
        $d3->bind_param('i', $evId);
        $d3->execute();
        $d3->close();

        $conn->commit();
        json_response(200, ['success' => true, 'message' => 'Event berhasil dihapus']);
    } catch (Throwable $e) {
        $conn->rollback();
        json_response(500, ['success' => false, 'message' => 'Gagal menghapus event']);
    }
}

if ($action === 'add_schedule') {
    $evId = (int) ($input['id_event'] ?? 0);
    $idVenue = (int) ($input['id_venue'] ?? 0);
    $tgl = trim((string) ($input['tgl_event'] ?? ''));
    $jamMulai = trim((string) ($input['jam_mulai'] ?? '19:00:00'));
    $jamSelesai = trim((string) ($input['jam_selesai'] ?? '22:00:00'));
    $newVenue = trim((string) ($input['new_venue_name'] ?? ''));
    $newKota = trim((string) ($input['new_venue_kota'] ?? ''));
    $newNegara = trim((string) ($input['new_venue_negara'] ?? 'Indonesia'));

    if ($newVenue !== '' && $newKota !== '') {
        $vs = $conn->prepare("INSERT INTO venue (nama_venue, kota, negara) VALUES (?, ?, ?)");
        $vs->bind_param('sss', $newVenue, $newKota, $newNegara);
        $vs->execute();
        $idVenue = (int) $vs->insert_id;
        $vs->close();
    }

    if ($evId <= 0 || $idVenue <= 0 || $tgl === '') {
        json_response(422, ['success' => false, 'message' => 'Event, venue, dan tanggal wajib diisi']);
    }
    if (strlen($jamMulai) === 5) $jamMulai .= ':00';
    if (strlen($jamSelesai) === 5) $jamSelesai .= ':00';

    $js = $conn->prepare("INSERT INTO jadwal_event (id_event, id_venue, tgl_event, jam_mulai, jam_selesai) VALUES (?, ?, ?, ?, ?)");
    $js->bind_param('iisss', $evId, $idVenue, $tgl, $jamMulai, $jamSelesai);
    $js->execute();
    $jid = (int) $js->insert_id;
    $js->close();

    json_response(201, ['success' => true, 'message' => 'Jadwal berhasil ditambahkan', 'id_jadwal' => $jid]);
}

if ($action === 'add_ticket_category') {
    $jid = (int) ($input['id_jadwal'] ?? 0);
    $nama = trim((string) ($input['nama_kategori'] ?? ''));
    $harga = (float) ($input['harga_satuan'] ?? 0);
    $stok = (int) ($input['stok'] ?? 0);
    $stokMin = (int) ($input['stok_min'] ?? 5);

    if ($jid <= 0 || $nama === '' || $harga <= 0 || $stok < 0) {
        json_response(422, ['success' => false, 'message' => 'Data kategori tiket tidak valid']);
    }

    $st = $conn->prepare("INSERT INTO kategori_tiket (id_jadwal, nama_kategori, harga_satuan, stok, stok_min) VALUES (?, ?, ?, ?, ?)");
    $st->bind_param('isdii', $jid, $nama, $harga, $stok, $stokMin);
    $st->execute();
    $st->close();
    json_response(201, ['success' => true, 'message' => 'Kategori tiket berhasil ditambahkan']);
}

json_response(400, ['success' => false, 'message' => 'Aksi tidak dikenal']);
