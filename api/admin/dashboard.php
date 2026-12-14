<?php
require_once __DIR__ . '/../../config/auth.php';
require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../config/extras.php';

require_admin_api();
expire_pending_orders($conn);

$metrics = [
    'sales'            => 0.0,
    'volume'           => 0,
    'customers'        => 0,
    'active_customers' => 0,
    'all_events'       => 0,
    'active_events'    => 0,
    'low_stock_count'  => 0,
    'all_orders'       => 0,
    'pending_orders'   => 0,
    'completed_orders' => 0,
    'premium_count'    => 0,
];

$q1 = $conn->query("SELECT COALESCE(SUM(total),0) AS s FROM pemesanan WHERE status='lunas'");
if ($q1) $metrics['sales'] = (float) $q1->fetch_assoc()['s'];

$q2 = $conn->query("SELECT COALESCE(SUM(d.quantity),0) AS v FROM detail_pemesanan d JOIN pemesanan p ON p.kode_pesan=d.kode_pesan WHERE p.status='lunas'");
if ($q2) $metrics['volume'] = (int) $q2->fetch_assoc()['v'];

$q3 = $conn->query("SELECT COUNT(*) AS c FROM pengguna WHERE role='user'");
if ($q3) $metrics['customers'] = (int) $q3->fetch_assoc()['c'];

$q4 = $conn->query("SELECT COUNT(DISTINCT id_pengguna) AS ac FROM pemesanan");
if ($q4) $metrics['active_customers'] = (int) $q4->fetch_assoc()['ac'];

$q5 = $conn->query("SELECT COUNT(*) AS ae, SUM(CASE WHEN status='aktif' THEN 1 ELSE 0 END) AS act FROM event");
if ($q5 && ($r = $q5->fetch_assoc())) {
    $metrics['all_events'] = (int) $r['ae'];
    $metrics['active_events'] = (int) $r['act'];
}

$q6 = $conn->query("SELECT COUNT(*) AS total_tiers, SUM(CASE WHEN stok <= stok_min THEN 1 ELSE 0 END) AS ls FROM kategori_tiket");
if ($q6 && ($r = $q6->fetch_assoc())) {
    $metrics['low_stock_count'] = (int) $r['ls'];
    $metrics['total_tiers'] = (int) $r['total_tiers'];
}

$q7 = $conn->query("SELECT COUNT(*) AS ao, SUM(CASE WHEN status='menunggu_pembayaran' THEN 1 ELSE 0 END) AS po, SUM(CASE WHEN status='lunas' THEN 1 ELSE 0 END) AS co FROM pemesanan");
if ($q7 && ($r = $q7->fetch_assoc())) {
    $metrics['all_orders'] = (int) $r['ao'];
    $metrics['pending_orders'] = (int) $r['po'];
    $metrics['completed_orders'] = (int) $r['co'];
}

$ex = extras_read();
$premCnt = 0;
foreach ($ex['users'] as $uData) {
    $pr = $uData['premium'] ?? null;
    if (is_array($pr) && !empty($pr['active']) && (empty($pr['expires_at']) || strtotime($pr['expires_at']) > time())) {
        $premCnt++;
    }
}
$metrics['premium_count'] = $premCnt;

// Category breakdown for Marketing donut
$catBreakdown = [];
$cSql = "
SELECT k.nama_kategori, COALESCE(SUM(CASE WHEN p.status='lunas' THEN d.quantity ELSE 0 END), 0) AS qty,
       COALESCE(SUM(CASE WHEN p.status='lunas' THEN d.subtotal ELSE 0 END), 0) AS rev
FROM kategori_event k
LEFT JOIN event e ON e.id_kategori = k.id_kategori
LEFT JOIN jadwal_event j ON j.id_event = e.id_event
LEFT JOIN kategori_tiket kt ON kt.id_jadwal = j.id_jadwal
LEFT JOIN detail_pemesanan d ON d.id_kategori_tiket = kt.id_kategori_tiket
LEFT JOIN pemesanan p ON p.kode_pesan = d.kode_pesan
GROUP BY k.id_kategori, k.nama_kategori
ORDER BY qty DESC, k.id_kategori ASC";
$cr = $conn->query($cSql);
if ($cr) {
    while ($row = $cr->fetch_assoc()) {
        $catBreakdown[] = [
            'nama_kategori' => $row['nama_kategori'],
            'qty'           => (int) $row['qty'],
            'revenue'       => (float) $row['rev'],
        ];
    }
    $cr->free();
}

// Sales series (last 7 active order dates so seed data is visualized clearly)
$series = [];
$sSql = "
SELECT DATE(tgl_pesan) AS d, COALESCE(SUM(CASE WHEN status='lunas' THEN total ELSE 0 END), 0) AS sales, COUNT(*) AS orders
FROM pemesanan
GROUP BY DATE(tgl_pesan)
ORDER BY d DESC
LIMIT 7";
$sr = $conn->query($sSql);
if ($sr) {
    while ($row = $sr->fetch_assoc()) {
        $series[] = [
            'date'   => $row['d'],
            'sales'  => (float) $row['sales'],
            'orders' => (int) $row['orders'],
        ];
    }
    $sr->free();
}
$series = array_reverse($series);

// Recent orders
$recent = [];
$rSql = "
SELECT p.kode_pesan, p.tgl_pesan, p.total, p.status, pg.nama_lengkap,
       e.nama_event, e.poster_url, kt.nama_kategori AS nama_tiket, d.quantity
FROM pemesanan p
JOIN pengguna pg ON pg.id_pengguna = p.id_pengguna
JOIN detail_pemesanan d ON d.kode_pesan = p.kode_pesan
JOIN kategori_tiket kt ON kt.id_kategori_tiket = d.id_kategori_tiket
JOIN jadwal_event j ON j.id_jadwal = kt.id_jadwal
JOIN event e ON e.id_event = j.id_event
ORDER BY p.tgl_pesan DESC
LIMIT 10";
$rr = $conn->query($rSql);
if ($rr) {
    while ($row = $rr->fetch_assoc()) {
        $poster = trim((string) ($row['poster_url'] ?? ''));
        $posterSrc = $poster !== '' ? (preg_match('/^https?:\/\//i', $poster) ? $poster : '../assets/img/' . ltrim($poster, '/')) : '../assets/img/default-poster.jpg';
        $recent[] = [
            'kode_pesan'   => $row['kode_pesan'],
            'tgl_pesan'    => $row['tgl_pesan'],
            'total'        => (float) $row['total'],
            'status'       => $row['status'],
            'nama_lengkap' => $row['nama_lengkap'],
            'nama_event'   => $row['nama_event'],
            'poster_src'   => $posterSrc,
            'nama_tiket'   => $row['nama_tiket'],
            'quantity'     => (int) $row['quantity'],
        ];
    }
    $rr->free();
}

json_response(200, [
    'success'            => true,
    'metrics'            => $metrics,
    'category_breakdown' => $catBreakdown,
    'sales_series'       => $series,
    'recent_orders'      => $recent,
]);
