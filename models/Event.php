<?php
declare(strict_types=1);

namespace ArtHub\Models;

use DateTime;
use BadMethodCallException;

/**
 * Kelas Event yang memiliki komposisi terhadap satu atau lebih JadwalEvent.
 */
class Event
{
    private int $id_event;
    private int $id_kategori;
    private int $created_by;
    private string $nama_event;
    private ?string $deskripsi = null;
    private ?string $poster_url = null;
    private string $tipe_event;
    private string $status = 'aktif';
    private ?DateTime $created_at = null;

    /** @var JadwalEvent[] Relasi komposisi 1 ke 1..* */
    private array $daftarJadwal = [];

    public function getDetailEvent(): Event
    {
        // TODO: Implementasi pengambilan detail lengkap event
        throw new BadMethodCallException('Method getDetailEvent() belum diimplementasikan.');
    }

    /**
     * @return Event[]
     */
    public function getEventRekomendasi(): array
    {
        // TODO: Implementasi pengambilan daftar event rekomendasi terlaris
        throw new BadMethodCallException('Method getEventRekomendasi() belum diimplementasikan.');
    }
}
