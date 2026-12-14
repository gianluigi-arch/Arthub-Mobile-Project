<?php
declare(strict_types=1);

namespace ArtHub\Models;

use BadMethodCallException;

/**
 * Kelas master Venue untuk menyimpan informasi lokasi pelaksanaan event.
 */
class Venue
{
    private int $id_venue;
    private string $nama_venue;
    private string $kota;
    private string $negara;

    public function getDetailVenue(): Venue
    {
        // TODO: Implementasi pengambilan detail informasi venue
        throw new BadMethodCallException('Method getDetailVenue() belum diimplementasikan.');
    }
}
