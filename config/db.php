<?php
// Koneksi ke MySQL (XAMPP default: user root, password kosong)
// Port dicoba otomatis: 3306 (default XAMPP) lalu 3307 (kalau 3306 bentrok).
// Kalau port MySQL kalian beda, tambahkan di array $DB_PORTS.
$DB_HOST  = '127.0.0.1';
$DB_USER  = 'root';
$DB_PASS  = '';
$DB_NAME  = 'arthub';
$DB_PORTS = [3306, 3307];

mysqli_report(MYSQLI_REPORT_OFF);

$conn = null;
foreach ($DB_PORTS as $port) {
    $try = @new mysqli($DB_HOST, $DB_USER, $DB_PASS, $DB_NAME, $port);
    if (!$try->connect_errno) {
        $conn = $try;
        break;
    }
}

if ($conn === null) {
    http_response_code(500);
    header('Content-Type: application/json');
    echo json_encode(['success' => false, 'message' => 'Koneksi database gagal']);
    exit;
}
$conn->set_charset('utf8mb4');
