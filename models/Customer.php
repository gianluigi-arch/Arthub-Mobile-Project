<?php
declare(strict_types=1);

namespace ArtHub\Models;

use BadMethodCallException;

/**
 * Subclass Customer yang mewarisi atribut dan method dari Pengguna.
 */
class Customer extends Pengguna
{
    public function register(): bool
    {
        // TODO: Implementasi registrasi akun customer baru
        throw new BadMethodCallException('Method register() belum diimplementasikan.');
    }

    /**
     * @return Event[]
     */
    public function cariEvent(string $keyword): array
    {
        // TODO: Implementasi pencarian event berdasarkan kata kunci
        throw new BadMethodCallException('Method cariEvent() belum diimplementasikan.');
    }

    /**
     * @param DetailPemesanan[] $detail
     */
    public function buatPemesanan(array $detail): Pemesanan
    {
        // TODO: Implementasi pembuatan transaksi pemesanan baru
        throw new BadMethodCallException('Method buatPemesanan() belum diimplementasikan.');
    }

    /**
     * @return ETiket[]
     */
    public function lihatTiketSaya(): array
    {
        // TODO: Implementasi pengambilan daftar e-tiket milik customer
        throw new BadMethodCallException('Method lihatTiketSaya() belum diimplementasikan.');
    }
}
