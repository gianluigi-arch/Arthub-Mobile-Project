<?php
declare(strict_types=1);

namespace ArtHub\Models;

use BadMethodCallException;

/**
 * Kelas KategoriTiket untuk mengelola jenis, harga, dan stok tiket pada suatu jadwal.
 */
class KategoriTiket
{
    private int $id_kategori_tiket;
    private int $id_jadwal;
    private string $nama_kategori;
    private float $harga_satuan;
    private int $stok;
    private int $stok_min = 0;

    public function cekKetersediaan(int $qty): bool
    {
        // TODO: Implementasi pengecekan kecukupan stok tiket
        throw new BadMethodCallException('Method cekKetersediaan() belum diimplementasikan.');
    }

    public function kurangiStok(int $qty): bool
    {
        // TODO: Implementasi pengurangan stok tiket secara atomik
        throw new BadMethodCallException('Method kurangiStok() belum diimplementasikan.');
    }
}
