<?php
declare(strict_types=1);

namespace ArtHub\Models;

use BadMethodCallException;

/**
 * Kelas master KategoriEvent untuk mengelompokkan acara.
 */
class KategoriEvent
{
    private int $id_kategori;
    private string $nama_kategori;

    /**
     * @return KategoriEvent[]
     */
    public function getDaftarKategori(): array
    {
        // TODO: Implementasi pengambilan seluruh kategori event
        throw new BadMethodCallException('Method getDaftarKategori() belum diimplementasikan.');
    }
}
