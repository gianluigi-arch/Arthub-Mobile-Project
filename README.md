# ArtHub — Event Ticketing Web Application (User + Admin + MySQL)

Aplikasi pemesanan tiket event **ArtHub** lengkap (Onboarding, User Mobile-First App, Checkout & QRIS/E-Tiket, serta Admin Dashboard) berbasis PHP 8 + MySQL (`arthub_database_v2.sql`).

## Cara Menjalankan di XAMPP
1. Nyalakan **Apache** dan **MySQL** di XAMPP Control Panel.
2. Import database `database/arthub_database_v2.sql` di `http://localhost/phpmyadmin` (membuat database `arthub` + 11 tabel + view `v_event_rekomendasi` + data awal; password semua akun contoh = `password123`).
3. Buka aplikasi melalui browser:
   - Onboarding / Landing: `http://localhost/arthub/index.php`
   - Login / Sign-In langsung: `http://localhost/arthub/login.html`
   - User App (wajib login): `http://localhost/arthub/home.php`
   - Admin Dashboard (wajib login admin): `http://localhost/arthub/admin/index.php`

## Akun Contoh (password: `password123`)
- **User**: `rizal@gmail.com`, `andika@gmail.com`, `indriyani@gmail.com`
- **Admin**: `admin1@arthub.id`, `admin2@arthub.id`

## Struktur Utama
- `index.php` — Splash Screen & Onboarding hero sesuai UI Figma
- `login.html` — Halaman Sign-In & Login (`assets/css/auth.css`, `assets/js/auth.js`)
- `home.php` — User App lengkap (`Home`, `Category`, `Event Details`, `Ticket Schedule`, `Select Tickets`, `Ticket Reservation`, `Payment & QRIS`, `My Ticket & E-Ticket`, `Bookmark & Premium Member`, `Settings`)
- `admin/index.php` — Admin Dashboard lengkap (`Dashboard`, `Event`, `Ticket Stock`, `Orders`, `User`, `Premium Member`, `Check-in E-Ticket`, `Report + CSV`, `Settings & Feedback`)
- `api/` & `api/admin/` — Backend REST API dengan MySQLi prepared statements & transaksi atomik
- `config/` — `db.php`, `auth.php`, `extras.php` (penyimpanan JSON `data/user_extras.json` untuk Bookmark, Premium Member, Preferensi, & Feedback tanpa mengubah skema `arthub_database_v2.sql`)
- `database/arthub_database_v2.sql` — Skema database MySQL v2
- `models/` — Model OOP PHP hasil konversi Class Diagram
