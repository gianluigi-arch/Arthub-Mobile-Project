<?php
declare(strict_types=1);

namespace ArtHub\Models;

use BadMethodCallException;

/**
 * Kelas master MetodePembayaran untuk kanal transaksi pembayaran.
 */
class MetodePembayaran
{
    private int $id_metode;
    private string $nama_metode;
    private string $grup;

    /**
     * @return MetodePembayaran[]
     */
    public function getMetodeAktif(): array
    {
        // TODO: Implementasi pengambilan daftar metode pembayaran yang aktif
        throw new BadMethodCallException('Method getMetodeAktif() belum diimplementasikan.');
    }
}
