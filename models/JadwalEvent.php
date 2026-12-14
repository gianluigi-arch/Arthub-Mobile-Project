<?php
declare(strict_types=1);

namespace ArtHub\Models;

use DateTime;
use BadMethodCallException;

/**
 * Kelas JadwalEvent yang memetakan waktu dan venue pelaksanaan suatu Event.
 */
class JadwalEvent
{
    private int $id_jadwal;
    private int $id_event;
    private int $id_venue;
    private DateTime $tgl_event;
    private string $jam_mulai;
    private string $jam_selesai;

    /** @var KategoriTiket[] Relasi komposisi 1 ke 1..* */
    private array $daftarKategoriTiket = [];

    /**
     * @return JadwalEvent[]
     */
    public function getJadwalByEvent(int $id_event): array
    {
        // TODO: Implementasi pengambilan jadwal berdasarkan id_event
        throw new BadMethodCallException('Method getJadwalByEvent() belum diimplementasikan.');
    }
}
