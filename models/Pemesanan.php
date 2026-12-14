<?php
declare(strict_types=1);

namespace ArtHub\Models;

use DateTime;
use BadMethodCallException;

/**
 * Kelas Pemesanan sebagai header transaksi pembelian tiket.
 */
class Pemesanan
{
    private string $kode_pesan;
    private int $id_pengguna;
    private DateTime $tgl_pesan;
    private DateTime $batas_bayar;
    private float $subtotal;
    private float $pajak_lokal = 0.0;
    private float $biaya_layanan = 0.0;
    private float $proteksi = 0.0;
    private float $total;
    private string $status;

    /** @var DetailPemesanan[] Relasi komposisi 1 ke 1..* */
    private array $daftarDetail = [];

    private ?Pembayaran $pembayaran = null;

    public function hitungTotal(): float
    {
        // TODO: Implementasi perhitungan total dari subtotal, pajak, layanan, dan proteksi
        throw new BadMethodCallException('Method hitungTotal() belum diimplementasikan.');
    }

    public function batalkanPemesanan(): bool
    {
        // TODO: Implementasi pembatalan pemesanan dan pengembalian stok
        throw new BadMethodCallException('Method batalkanPemesanan() belum diimplementasikan.');
    }
}
