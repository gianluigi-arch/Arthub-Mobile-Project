<?php
require_once __DIR__ . '/../config/auth.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/extras.php';

$uid = require_login_api();
$userExtras = extras_get_user($uid);
$bookmarks = $userExtras['bookmarks'];

function resolve_poster_path(?string $poster): string {
    $p = trim((string) $poster);
    if ($p === '') {
        return 'assets/img/default-poster.jpg';
    }
    if (preg_match('#^https?://#i', $p) || strpos($p, 'assets/') === 0) {
        return $p;
    }
    $candidate = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'assets' . DIRECTORY_SEPARATOR . 'img' . DIRECTORY_SEPARATOR . basename($p);
    if (file_exists($candidate)) {
        return 'assets/img/' . basename($p);
    }
    return 'assets/img/default-poster.jpg';
}

if (isset($_GET['id'])) {
    $eventId = (int) $_GET['id'];
    if ($eventId <= 0) {
        json_response(400, ['success' => false, 'message' => 'ID event tidak valid']);
    }

    $stmt = $conn->prepare(
        "SELECT e.id_event, e.id_kategori, k.nama_kategori, e.nama_event, e.deskripsi,
                e.poster_url, e.tipe_event, e.status, e.created_at,
                COALESCE(v.total_terjual, 0) AS total_terjual
         FROM event e
         JOIN kategori_event k ON k.id_kategori = e.id_kategori
         LEFT JOIN v_event_rekomendasi v ON v.id_event = e.id_event
         WHERE e.id_event = ? AND e.status = 'aktif'
         LIMIT 1"
    );
    $stmt->bind_param('i', $eventId);
    $stmt->execute();
    $ev = $stmt->get_result()->fetch_assoc();
    $stmt->close();

    if (!$ev) {
        json_response(404, ['success' => false, 'message' => 'Event tidak ditemukan']);
    }

    $ev['id_event'] = (int) $ev['id_event'];
    $ev['id_kategori'] = (int) $ev['id_kategori'];
    $ev['total_terjual'] = (int) $ev['total_terjual'];
    $ev['poster_src'] = resolve_poster_path($ev['poster_url']);
    $ev['is_bookmarked'] = in_array($ev['id_event'], $bookmarks, true);

    // Schedules + venues
    $schStmt = $conn->prepare(
        "SELECT j.id_jadwal, j.id_event, j.id_venue, j.tgl_event, j.jam_mulai, j.jam_selesai,
                vn.nama_venue, vn.kota, vn.negara
         FROM jadwal_event j
         JOIN venue vn ON vn.id_venue = j.id_venue
         WHERE j.id_event = ?
         ORDER BY j.tgl_event ASC, j.jam_mulai ASC"
    );
    $schStmt->bind_param('i', $eventId);
    $schStmt->execute();
    $schRes = $schStmt->get_result();

    $schedules = [];
    while ($sch = $schRes->fetch_assoc()) {
        $jid = (int) $sch['id_jadwal'];
        $sch['id_jadwal'] = $jid;
        $sch['id_event'] = (int) $sch['id_event'];
        $sch['id_venue'] = (int) $sch['id_venue'];

        $ktStmt = $conn->prepare(
            "SELECT id_kategori_tiket, id_jadwal, nama_kategori, harga_satuan, stok, stok_min
             FROM kategori_tiket
             WHERE id_jadwal = ?
             ORDER BY harga_satuan ASC, id_kategori_tiket ASC"
        );
        $ktStmt->bind_param('i', $jid);
        $ktStmt->execute();
        $ktRes = $ktStmt->get_result();
        $tiers = [];
        while ($t = $ktRes->fetch_assoc()) {
            $stok = (int) $t['stok'];
            $stokMin = (int) $t['stok_min'];
            $tiers[] = [
                'id_kategori_tiket' => (int) $t['id_kategori_tiket'],
                'id_jadwal'         => (int) $t['id_jadwal'],
                'nama_kategori'     => $t['nama_kategori'],
                'harga_satuan'      => (float) $t['harga_satuan'],
                'stok'              => $stok,
                'stok_min'          => $stokMin,
                'is_low_stock'      => $stok > 0 && $stok <= max($stokMin, 15),
                'sold_out'          => $stok <= 0,
            ];
        }
        $ktStmt->close();
        $sch['tickets'] = $tiers;
        $schedules[] = $sch;
    }
    $schStmt->close();

    json_response(200, [
        'success'   => true,
        'event'     => $ev,
        'schedules' => $schedules,
    ]);
}

// List active events with aggregate schedule, venue, min price, total stock
$category = strtolower(trim($_GET['category'] ?? 'all'));
$search = trim($_GET['search'] ?? '');
$bookmarkedOnly = !empty($_GET['bookmarked']);

$catRows = [];
$cRes = $conn->query("SELECT id_kategori, nama_kategori FROM kategori_event ORDER BY id_kategori ASC");
if ($cRes) {
    while ($r = $cRes->fetch_assoc()) {
        $catRows[] = ['id_kategori' => (int) $r['id_kategori'], 'nama_kategori' => $r['nama_kategori']];
    }
    $cRes->free();
}

$sql = "
SELECT e.id_event, e.id_kategori, k.nama_kategori, e.nama_event, e.deskripsi,
       e.poster_url, e.tipe_event, e.status, e.created_at,
       COALESCE(v.total_terjual, 0) AS total_terjual,
       MIN(j.tgl_event) AS next_tgl,
       COUNT(DISTINCT j.id_jadwal) AS schedule_count,
       MIN(kt.harga_satuan) AS min_price,
       COALESCE(SUM(kt.stok), 0) AS total_stok,
       (SELECT CONCAT(vn2.nama_venue, ', ', vn2.kota)
        FROM jadwal_event j2
        JOIN venue vn2 ON vn2.id_venue = j2.id_venue
        WHERE j2.id_event = e.id_event
        ORDER BY j2.tgl_event ASC LIMIT 1) AS primary_venue,
       (SELECT vn3.kota
        FROM jadwal_event j3
        JOIN venue vn3 ON vn3.id_venue = j3.id_venue
        WHERE j3.id_event = e.id_event
        ORDER BY j3.tgl_event ASC LIMIT 1) AS primary_city
FROM event e
JOIN kategori_event k ON k.id_kategori = e.id_kategori
LEFT JOIN v_event_rekomendasi v ON v.id_event = e.id_event
LEFT JOIN jadwal_event j ON j.id_event = e.id_event
LEFT JOIN kategori_tiket kt ON kt.id_jadwal = j.id_jadwal
WHERE e.status = 'aktif'
GROUP BY e.id_event, e.id_kategori, k.nama_kategori, e.nama_event, e.deskripsi,
         e.poster_url, e.tipe_event, e.status, e.created_at, v.total_terjual
ORDER BY COALESCE(v.total_terjual, 0) DESC, e.id_event ASC";

$res = $conn->query($sql);
$all = [];
if ($res) {
    while ($row = $res->fetch_assoc()) {
        $idEv = (int) $row['id_event'];
        $catLower = strtolower($row['nama_kategori']);
        if ($category !== '' && $category !== 'all') {
            if ($category === 'art' && strpos($catLower, 'art') === false && strpos($catLower, 'exhibition') === false && strpos($catLower, 'cultural') === false) {
                continue;
            } elseif ($category === 'music' && strpos($catLower, 'music') === false && strpos($catLower, 'orchestra') === false) {
                continue;
            } elseif ($category === 'theater' && strpos($catLower, 'theater') === false) {
                continue;
            } elseif (!in_array($category, ['art', 'music', 'theater'], true) && $catLower !== $category) {
                continue;
            }
        }
        if ($search !== '') {
            $haystack = strtolower($row['nama_event'] . ' ' . $row['nama_kategori'] . ' ' . ($row['primary_venue'] ?? '') . ' ' . ($row['primary_city'] ?? ''));
            if (strpos($haystack, strtolower($search)) === false) {
                continue;
            }
        }
        $isBm = in_array($idEv, $bookmarks, true);
        if ($bookmarkedOnly && !$isBm) {
            continue;
        }
        $all[] = [
            'id_event'       => $idEv,
            'id_kategori'    => (int) $row['id_kategori'],
            'nama_kategori'  => $row['nama_kategori'],
            'nama_event'     => $row['nama_event'],
            'deskripsi'      => $row['deskripsi'],
            'poster_url'     => $row['poster_url'],
            'poster_src'     => resolve_poster_path($row['poster_url']),
            'tipe_event'     => $row['tipe_event'],
            'status'         => $row['status'],
            'total_terjual'  => (int) $row['total_terjual'],
            'next_tgl'       => $row['next_tgl'],
            'schedule_count' => (int) $row['schedule_count'],
            'min_price'      => $row['min_price'] !== null ? (float) $row['min_price'] : 0.0,
            'total_stok'     => (int) $row['total_stok'],
            'primary_venue'  => $row['primary_venue'] ?? 'TBA',
            'primary_city'   => $row['primary_city'] ?? 'Indonesia',
            'is_bookmarked'  => $isBm,
        ];
    }
    $res->free();
}

$trending = array_slice($all, 0, 5);

json_response(200, [
    'success'    => true,
    'categories' => $catRows,
    'trending'   => $trending,
    'events'     => $all,
    'is_premium' => $userExtras['is_premium'],
]);
