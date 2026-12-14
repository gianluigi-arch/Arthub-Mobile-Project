<?php
require_once __DIR__ . '/../../config/auth.php';
require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../config/extras.php';

require_admin_api();
expire_pending_orders($conn);

if (!empty($_GET['export']) && $_GET['export'] === 'csv') {
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="arthub_sales_report_' . date('Ymd_His') . '.csv"');
    $out = fopen('php://output', 'w');
    fputcsv($out, ['Kode Pesan', 'Tanggal Pesan', 'Customer', 'Event', 'Kategori Tiket', 'Qty', 'Subtotal', 'Pajak Lokal', 'Proteksi', 'Total', 'Status Pesanan', 'Metode Bayar', 'Status Bayar']);

    $sql = "
    SELECT p.kode_pesan, p.tgl_pesan, pg.nama_lengkap, e.nama_event, kt.nama_kategori,
           d.quantity, p.subtotal, p.pajak_lokal, p.proteksi, p.total, p.status,
           COALESCE(mp.nama_metode, '-') AS metode, COALESCE(pay.status, '-') AS status_bayar
    FROM pemesanan p
    JOIN pengguna pg ON pg.id_pengguna = p.id_pengguna
    JOIN detail_pemesanan d ON d.kode_pesan = p.kode_pesan
    JOIN kategori_tiket kt ON kt.id_kategori_tiket = d.id_kategori_tiket
    JOIN jadwal_event j ON j.id_jadwal = kt.id_jadwal
    JOIN event e ON e.id_event = j.id_event
    LEFT JOIN pembayaran pay ON pay.kode_pesan = p.kode_pesan
    LEFT JOIN metode_pembayaran mp ON mp.id_metode = pay.id_metode
    ORDER BY p.tgl_pesan DESC";
    $res = $conn->query($sql);
    if ($res) {
        while ($row = $res->fetch_row()) {
            fputcsv($out, $row);
        }
        $res->free();
    }
    fclose($out);
    exit;
}

$byEvent = [];
$eSql = "
SELECT e.id_event, e.nama_event, k.nama_kategori,
       COALESCE(SUM(CASE WHEN p.status='lunas' THEN d.quantity ELSE 0 END), 0) AS tickets_sold,
       COALESCE(SUM(CASE WHEN p.status='lunas' THEN d.subtotal ELSE 0 END), 0) AS ticket_revenue,
       COALESCE(SUM(CASE WHEN p.status='lunas' THEN p.total ELSE 0 END), 0) AS gross_revenue
FROM event e
JOIN kategori_event k ON k.id_kategori = e.id_kategori
LEFT JOIN jadwal_event j ON j.id_event = e.id_event
LEFT JOIN kategori_tiket kt ON kt.id_jadwal = j.id_jadwal
LEFT JOIN detail_pemesanan d ON d.id_kategori_tiket = kt.id_kategori_tiket
LEFT JOIN pemesanan p ON p.kode_pesan = d.kode_pesan
GROUP BY e.id_event, e.nama_event, k.nama_kategori
ORDER BY gross_revenue DESC, tickets_sold DESC";
$er = $conn->query($eSql);
if ($er) {
    while ($r = $er->fetch_assoc()) {
        $r['id_event'] = (int) $r['id_event'];
        $r['tickets_sold'] = (int) $r['tickets_sold'];
        $r['ticket_revenue'] = (float) $r['ticket_revenue'];
        $r['gross_revenue'] = (float) $r['gross_revenue'];
        $byEvent[] = $r;
    }
    $er->free();
}

$byMethod = [];
$mSql = "
SELECT mp.nama_metode, mp.grup,
       COUNT(pay.id_pembayaran) AS tx_count,
       COALESCE(SUM(CASE WHEN pay.status='lunas' THEN pay.jumlah ELSE 0 END), 0) AS total_amount
FROM metode_pembayaran mp
LEFT JOIN pembayaran pay ON pay.id_metode = mp.id_metode
GROUP BY mp.id_metode, mp.nama_metode, mp.grup
ORDER BY total_amount DESC";
$mr = $conn->query($mSql);
if ($mr) {
    while ($r = $mr->fetch_assoc()) {
        $r['tx_count'] = (int) $r['tx_count'];
        $r['total_amount'] = (float) $r['total_amount'];
        $byMethod[] = $r;
    }
    $mr->free();
}

json_response(200, [
    'success'   => true,
    'by_event'  => $byEvent,
    'by_method' => $byMethod,
    'feedback'  => extras_all_feedback(),
]);
