<?php
declare(strict_types=1);

namespace ArtHub\Models;

use DateTime;
use BadMethodCallException;

/**
 * Kelas Pembayaran untuk memproses dan memverifikasi pelunasan pemesanan.
 */
class Pembayaran
{
    private int $id_pembayaran;
    private string $kode_pesan;
    private int $id_metode;
    private float $jumlah;
    private string $status;
    private ?DateTime $tgl_bayar = null;

    public function prosesPembayaran(): bool
    {
        // TODO: Implementasi pemrosesan transaksi pembayaran
        throw new BadMethodCallException('Method prosesPembayaran() belum diimplementasikan.');
    }

    public function verifikasiStatus(): string
    {
        // TODO: Implementasi pengecekan status pelunasan pembayaran
        throw new BadMethodCallException('Method verifikasiStatus() belum diimplementasikan.');
    }
}
