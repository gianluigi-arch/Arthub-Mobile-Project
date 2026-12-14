<?php
declare(strict_types=1);

namespace ArtHub\Models;

use DateTime;
use BadMethodCallException;

/**
 * Superclass Pengguna yang menaungi Customer dan Admin.
 * Atribut menggunakan modifier protected agar dapat diwarisi oleh subclass.
 */
class Pengguna
{
    protected int $id_pengguna;
    protected string $nama_lengkap;
    protected DateTime $tgl_lahir;
    protected ?string $jenis_kelamin = null;
    protected string $email;
    protected string $password_hash;
    protected string $no_hp;
    protected string $role = 'user';
    protected ?DateTime $created_at = null;

    public function login(string $email, string $password): bool
    {
        // TODO: Implementasi verifikasi email & password_verify terhadap basis data
        throw new BadMethodCallException('Method login() belum diimplementasikan.');
    }

    public function logout(): void
    {
        // TODO: Implementasi penghapusan session pengguna
        throw new BadMethodCallException('Method logout() belum diimplementasikan.');
    }

    public function updateProfile(): bool
    {
        // TODO: Implementasi pembaruan data profil pengguna
        throw new BadMethodCallException('Method updateProfile() belum diimplementasikan.');
    }
}
