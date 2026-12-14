<?php
declare(strict_types=1);

namespace ArtHub\Models;

use BadMethodCallException;

/**
 * Subclass Admin pengelola event dan jadwal yang mewarisi Pengguna.
 */
class Admin extends Pengguna
{
    public function tambahEvent(Event $event): bool
    {
        // TODO: Implementasi penambahan data event baru
        throw new BadMethodCallException('Method tambahEvent() belum diimplementasikan.');
    }

    public function ubahEvent(int $id_event): bool
    {
        // TODO: Implementasi pembaruan data event berdasarkan id_event
        throw new BadMethodCallException('Method ubahEvent() belum diimplementasikan.');
    }

    public function hapusEvent(int $id_event): bool
    {
        // TODO: Implementasi penghapusan data event berdasarkan id_event
        throw new BadMethodCallException('Method hapusEvent() belum diimplementasikan.');
    }

    public function kelolaJadwal(JadwalEvent $jadwal): bool
    {
        // TODO: Implementasi penambahan atau pembaruan jadwal event
        throw new BadMethodCallException('Method kelolaJadwal() belum diimplementasikan.');
    }
}
