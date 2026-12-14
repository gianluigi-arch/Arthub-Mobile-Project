<?php
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

function json_response(int $status, array $payload): void {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function require_login_page(string $loginUrl = 'login.html#login'): void {
    if (!isset($_SESSION['user_id'])) {
        header('Location: ' . $loginUrl);
        exit;
    }
}

function require_login_api(): int {
    if (!isset($_SESSION['user_id'])) {
        json_response(401, ['success' => false, 'message' => 'Silakan login terlebih dahulu']);
    }
    return (int) $_SESSION['user_id'];
}

function require_admin_page(): void {
    if (!isset($_SESSION['user_id'])) {
        header('Location: ../login.html#login');
        exit;
    }
    if (($_SESSION['role'] ?? 'user') !== 'admin') {
        header('Location: ../home.php');
        exit;
    }
}

function require_admin_api(): int {
    if (!isset($_SESSION['user_id'])) {
        json_response(401, ['success' => false, 'message' => 'Silakan login terlebih dahulu']);
    }
    if (($_SESSION['role'] ?? 'user') !== 'admin') {
        json_response(403, ['success' => false, 'message' => 'Akses khusus admin']);
    }
    return (int) $_SESSION['user_id'];
}

function read_request_data(): array {
    $ct = $_SERVER['CONTENT_TYPE'] ?? '';
    if (stripos($ct, 'application/json') !== false) {
        $raw = file_get_contents('php://input');
        $decoded = json_decode($raw ?: '[]', true);
        if (is_array($decoded)) {
            return $decoded;
        }
    }
    return $_POST;
}

/**
 * Mengubah status pesanan yang melewati batas_bayar menjadi kadaluarsa
 * sekaligus mengembalikan stok kategori_tiket secara atomik.
 */
function expire_pending_orders(mysqli $conn): void {
    $res = $conn->query(
        "SELECT kode_pesan FROM pemesanan WHERE status = 'menunggu_pembayaran' AND batas_bayar < NOW()"
    );
    if (!$res || $res->num_rows === 0) {
        return;
    }
    $expiredCodes = [];
    while ($row = $res->fetch_assoc()) {
        $expiredCodes[] = $row['kode_pesan'];
    }
    $res->free();

    foreach ($expiredCodes as $kode) {
        $conn->begin_transaction();
        try {
            $lock = $conn->prepare("SELECT status FROM pemesanan WHERE kode_pesan = ? FOR UPDATE");
            $lock->bind_param('s', $kode);
            $lock->execute();
            $cur = $lock->get_result()->fetch_assoc();
            $lock->close();

            if (!$cur || $cur['status'] !== 'menunggu_pembayaran') {
                $conn->rollback();
                continue;
            }

            $det = $conn->prepare("SELECT id_kategori_tiket, quantity FROM detail_pemesanan WHERE kode_pesan = ?");
            $det->bind_param('s', $kode);
            $det->execute();
            $detRes = $det->get_result();
            while ($dRow = $detRes->fetch_assoc()) {
                $qty = (int) $dRow['quantity'];
                $ktId = (int) $dRow['id_kategori_tiket'];
                $upd = $conn->prepare("UPDATE kategori_tiket SET stok = stok + ? WHERE id_kategori_tiket = ?");
                $upd->bind_param('ii', $qty, $ktId);
                $upd->execute();
                $upd->close();
            }
            $det->close();

            $u1 = $conn->prepare("UPDATE pemesanan SET status = 'kadaluarsa' WHERE kode_pesan = ?");
            $u1->bind_param('s', $kode);
            $u1->execute();
            $u1->close();

            $u2 = $conn->prepare("UPDATE pembayaran SET status = 'gagal' WHERE kode_pesan = ?");
            $u2->bind_param('s', $kode);
            $u2->execute();
            $u2->close();

            $u3 = $conn->prepare(
                "UPDATE e_tiket e JOIN detail_pemesanan d ON d.id_detail = e.id_detail SET e.status = 'dibatalkan' WHERE d.kode_pesan = ?"
            );
            $u3->bind_param('s', $kode);
            $u3->execute();
            $u3->close();

            $conn->commit();
        } catch (Throwable $e) {
            $conn->rollback();
        }
    }
}
