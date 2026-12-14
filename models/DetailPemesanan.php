<?php
declare(strict_types=1);

namespace ArtHub\Models;

use BadMethodCallException;

/**
 * Kelas DetailPemesanan yang menyimpan rincian kategori tiket yang dipesan.
 */
class DetailPemesanan
{
    private int $id_detail;
    private string $kode_pesan;
    private int $id_kategori_tiket;
    private int $quantity;
    private float $harga_satuan;
    private float $subtotal;

    /** @var ETiket[] Relasi komposisi 1 ke 1..* */
    private array $daftarETiket = [];

    public function hitungSubtotal(): float
    {
        // TODO: Implementasi perhitungan subtotal (quantity * harga_satuan)
        throw new BadMethodCallException('Method hitungSubtotal() belum diimplementasikan.');
    }
}
