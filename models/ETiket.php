<?php
declare(strict_types=1);

namespace ArtHub\Models;

use DateTime;
use BadMethodCallException;

/**
 * Kelas ETiket yang merepresentasikan tiket elektronik per pemegang tiket.
 */
class ETiket
{
    private int $id_tiket;
    private int $id_detail;
    private string $kode_tiket;
    private string $nama_pemegang;
    private string $email;
    private string $no_hp;
    private string $nik;
    private string $status = 'aktif';
    private ?DateTime $waktu_checkin = null;

    public function generateKodeTiket(): string
    {
        // TODO: Implementasi pembangkitan kode tiket unik
        throw new BadMethodCallException('Method generateKodeTiket() belum diimplementasikan.');
    }

    public function validasiCheckIn(): bool
    {
        // TODO: Implementasi validasi status tiket saat proses check-in
        throw new BadMethodCallException('Method validasiCheckIn() belum diimplementasikan.');
    }
}
