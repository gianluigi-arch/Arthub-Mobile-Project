DROP DATABASE IF EXISTS arthub;
CREATE DATABASE arthub CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE arthub;

-- 1. Tabel Pengguna (Menampung User & Admin)
CREATE TABLE pengguna (
  id_pengguna      INT AUTO_INCREMENT PRIMARY KEY,
  nama_lengkap     VARCHAR(100) NOT NULL,
  tgl_lahir        DATE NOT NULL,
  jenis_kelamin    ENUM('Laki-laki','Perempuan') NULL,
  email            VARCHAR(100) NOT NULL UNIQUE,
  password_hash    VARCHAR(255) NOT NULL,
  no_hp            VARCHAR(20) NOT NULL,
  role             ENUM('user','admin') NOT NULL DEFAULT 'user',
  created_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabel Kategori Event
CREATE TABLE kategori_event (
  id_kategori      INT AUTO_INCREMENT PRIMARY KEY,
  nama_kategori    VARCHAR(50) NOT NULL UNIQUE
);

-- 3. Tabel Venue
CREATE TABLE venue (
  id_venue         INT AUTO_INCREMENT PRIMARY KEY,
  nama_venue       VARCHAR(100) NOT NULL,
  kota             VARCHAR(50) NOT NULL,
  negara           VARCHAR(50) NOT NULL
);

-- 4. Tabel Event (Relasi ke Admin melalui created_by)
CREATE TABLE event (
  id_event         INT AUTO_INCREMENT PRIMARY KEY,
  id_kategori      INT NOT NULL,
  created_by       INT NOT NULL,
  nama_event       VARCHAR(150) NOT NULL,
  deskripsi        TEXT,
  poster_url       VARCHAR(255),
  tipe_event       ENUM('tour','non_tour','theater','art_exhibition') NOT NULL,
  status           ENUM('draft','aktif','selesai') NOT NULL DEFAULT 'aktif',
  created_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_kategori) REFERENCES kategori_event(id_kategori),
  FOREIGN KEY (created_by)  REFERENCES pengguna(id_pengguna)
);

-- 5. Tabel Jadwal Event
CREATE TABLE jadwal_event (
  id_jadwal        INT AUTO_INCREMENT PRIMARY KEY,
  id_event         INT NOT NULL,
  id_venue         INT NOT NULL,
  tgl_event        DATE NOT NULL,
  jam_mulai        TIME NOT NULL,
  jam_selesai      TIME NOT NULL,
  FOREIGN KEY (id_event) REFERENCES event(id_event),
  FOREIGN KEY (id_venue) REFERENCES venue(id_venue)
);

-- 6. Tabel Kategori Tiket
CREATE TABLE kategori_tiket (
  id_kategori_tiket INT AUTO_INCREMENT PRIMARY KEY,
  id_jadwal         INT NOT NULL,
  nama_kategori     VARCHAR(50) NOT NULL,
  harga_satuan      DECIMAL(12,2) NOT NULL,
  stok              INT NOT NULL,
  stok_min          INT NOT NULL DEFAULT 0,
  FOREIGN KEY (id_jadwal) REFERENCES jadwal_event(id_jadwal)
);

-- 7. Tabel Metode Pembayaran
CREATE TABLE metode_pembayaran (
  id_metode        INT AUTO_INCREMENT PRIMARY KEY,
  nama_metode      VARCHAR(50) NOT NULL,
  grup             ENUM('QRIS','E-Wallet','Bank','Virtual Account') NOT NULL
);

-- 8. Tabel Pemesanan
CREATE TABLE pemesanan (
  kode_pesan       VARCHAR(15) PRIMARY KEY,
  id_pengguna      INT NOT NULL,
  tgl_pesan        DATETIME NOT NULL,
  batas_bayar      DATETIME NOT NULL,
  subtotal         DECIMAL(12,2) NOT NULL,
  pajak_lokal      DECIMAL(12,2) NOT NULL DEFAULT 0,
  biaya_layanan    DECIMAL(12,2) NOT NULL DEFAULT 0,
  proteksi         DECIMAL(12,2) NOT NULL DEFAULT 0,
  total            DECIMAL(12,2) NOT NULL,
  status           ENUM('menunggu_pembayaran','lunas','kadaluarsa','dibatalkan') NOT NULL,
  FOREIGN KEY (id_pengguna) REFERENCES pengguna(id_pengguna)
);

-- 9. Tabel Detail Pemesanan
CREATE TABLE detail_pemesanan (
  id_detail         INT AUTO_INCREMENT PRIMARY KEY,
  kode_pesan        VARCHAR(15) NOT NULL,
  id_kategori_tiket INT NOT NULL,
  quantity          INT NOT NULL,
  harga_satuan      DECIMAL(12,2) NOT NULL,
  subtotal          DECIMAL(12,2) NOT NULL,
  FOREIGN KEY (kode_pesan) REFERENCES pemesanan(kode_pesan),
  FOREIGN KEY (id_kategori_tiket) REFERENCES kategori_tiket(id_kategori_tiket)
);

-- 10. Tabel E-Tiket
CREATE TABLE e_tiket (
  id_tiket         INT AUTO_INCREMENT PRIMARY KEY,
  id_detail        INT NOT NULL,
  kode_tiket       VARCHAR(30) NOT NULL UNIQUE,
  nama_pemegang    VARCHAR(100) NOT NULL,
  email            VARCHAR(100) NOT NULL,
  no_hp            VARCHAR(20) NOT NULL,
  nik              CHAR(16) NOT NULL,
  status           ENUM('aktif','digunakan','dibatalkan') NOT NULL DEFAULT 'aktif',
  waktu_checkin    DATETIME NULL,
  FOREIGN KEY (id_detail) REFERENCES detail_pemesanan(id_detail)
);

-- 11. Tabel Pembayaran
CREATE TABLE pembayaran (
  id_pembayaran    INT AUTO_INCREMENT PRIMARY KEY,
  kode_pesan       VARCHAR(15) NOT NULL,
  id_metode        INT NOT NULL,
  jumlah           DECIMAL(12,2) NOT NULL,
  status           ENUM('menunggu','lunas','gagal') NOT NULL,
  tgl_bayar        DATETIME NULL,
  FOREIGN KEY (kode_pesan) REFERENCES pemesanan(kode_pesan),
  FOREIGN KEY (id_metode)  REFERENCES metode_pembayaran(id_metode)
);

-- View Rekomendasi Event Terlaris
CREATE VIEW v_event_rekomendasi AS
SELECT e.id_event, e.nama_event, SUM(d.quantity) AS total_terjual
FROM detail_pemesanan d
JOIN pemesanan p        ON p.kode_pesan = d.kode_pesan AND p.status = 'lunas'
JOIN kategori_tiket kt  ON kt.id_kategori_tiket = d.id_kategori_tiket
JOIN jadwal_event j     ON j.id_jadwal = kt.id_jadwal
JOIN event e            ON e.id_event = j.id_event
GROUP BY e.id_event, e.nama_event
ORDER BY total_terjual DESC;

-- ==========================================
-- INSERT DATA (5 DATA PER TABEL - WEEK #5)
-- Catatan: semua akun pengguna berpassword: password123
-- ==========================================

INSERT INTO pengguna (nama_lengkap, tgl_lahir, jenis_kelamin, email, password_hash, no_hp, role) VALUES
('Admin ArtHub 1', '1998-05-10', 'Laki-laki', 'admin1@arthub.id', '$2y$10$o4zZsMPqbUVYU2bl5T736evxQh0g3XCX9f3THWFvZ9byzy4HyOH8e', '081200000001', 'admin'),
('Admin ArtHub 2', '1999-08-15', 'Perempuan', 'admin2@arthub.id', '$2y$10$o4zZsMPqbUVYU2bl5T736evxQh0g3XCX9f3THWFvZ9byzy4HyOH8e', '081200000002', 'admin'),
('Muhammad Rizal', '2000-11-21', 'Laki-laki', 'rizal@gmail.com', '$2y$10$o4zZsMPqbUVYU2bl5T736evxQh0g3XCX9f3THWFvZ9byzy4HyOH8e', '081392321565', 'user'),
('Andika Perkasa Putra', '2001-03-14', 'Laki-laki', 'andika@gmail.com', '$2y$10$o4zZsMPqbUVYU2bl5T736evxQh0g3XCX9f3THWFvZ9byzy4HyOH8e', '081392321432', 'user'),
('Indriyani Puspita', '2002-07-22', 'Perempuan', 'indriyani@gmail.com', '$2y$10$o4zZsMPqbUVYU2bl5T736evxQh0g3XCX9f3THWFvZ9byzy4HyOH8e', '081234567890', 'user');

INSERT INTO kategori_event (nama_kategori) VALUES
('Music'),
('Theater'),
('Art Exhibition'),
('Orchestra'),
('Cultural Festival');

INSERT INTO venue (nama_venue, kota, negara) VALUES
('Stadion Utama Gelora Bung Karno', 'Jakarta', 'Indonesia'),
('Jakarta International Stadium', 'Jakarta', 'Indonesia'),
('Cornerstone Auditorium', 'Bandung', 'Indonesia'),
('National Stadium', 'Singapore', 'Singapore'),
('Comedie Francaise', 'Paris', 'France');

INSERT INTO event (id_kategori, created_by, nama_event, deskripsi, poster_url, tipe_event, status) VALUES
(1, 1, 'OASIS MANCHESTER: Live Country Tour', 'Konser rock legendaris Britpop.', 'oasis.jpg', 'tour', 'aktif'),
(1, 1, 'COLDPLAY: Music Of the Spheres 2026', 'Tur dunia Coldplay di Jakarta.', 'coldplay.jpg', 'tour', 'aktif'),
(1, 2, 'TWICE WORLD TOUR 2026: Twice Lights Finale', 'Konser final tur dunia TWICE.', 'twice.jpg', 'tour', 'aktif'),
(2, 2, 'CYRANO DE BERGERAC: Live Theatre', 'Pertunjukan teater klasik Prancis.', 'cyrano.jpg', 'theater', 'aktif'),
(3, 1, 'ANDERSEN: Exploring The Life and Works', 'Pameran seni dan karya Andersen.', 'andersen.jpg', 'art_exhibition', 'aktif');

INSERT INTO jadwal_event (id_event, id_venue, tgl_event, jam_mulai, jam_selesai) VALUES
(1, 1, '2026-06-11', '19:00:00', '23:00:00'),
(2, 2, '2026-08-17', '19:00:00', '23:00:00'),
(3, 1, '2026-12-01', '18:30:00', '22:00:00'),
(4, 5, '2026-07-17', '19:00:00', '21:30:00'),
(5, 3, '2026-09-20', '10:00:00', '18:00:00');

INSERT INTO kategori_tiket (id_jadwal, nama_kategori, harga_satuan, stok, stok_min) VALUES
(1, 'VIP 2', 800000.00, 10, 2),
(1, 'Reguler', 450000.00, 50, 5),
(2, 'VIP 1', 1000000.00, 20, 5),
(4, 'Reguler', 300000.00, 30, 5),
(5, 'VIP 2', 850000.00, 15, 2);

INSERT INTO metode_pembayaran (nama_metode, grup) VALUES
('QRIS', 'QRIS'),
('OVO', 'E-Wallet'),
('GOPAY', 'E-Wallet'),
('VA BCA', 'Virtual Account'),
('VA MANDIRI', 'Virtual Account');

INSERT INTO pemesanan (kode_pesan, id_pengguna, tgl_pesan, batas_bayar, subtotal, pajak_lokal, biaya_layanan, proteksi, total, status) VALUES
('ORD-2026-0001', 3, '2026-05-01 10:00:00', '2026-05-01 12:00:00', 800000.00, 100000.00, 0.00, 10000.00, 910000.00, 'lunas'),
('ORD-2026-0002', 4, '2026-05-02 14:00:00', '2026-05-02 16:00:00', 900000.00, 100000.00, 0.00, 20000.00, 1020000.00, 'lunas'),
('ORD-2026-0003', 5, '2026-05-03 09:30:00', '2026-05-03 11:30:00', 1000000.00, 100000.00, 0.00, 10000.00, 1110000.00, 'lunas'),
('ORD-2026-0004', 3, '2026-05-04 15:00:00', '2026-05-04 17:00:00', 300000.00, 30000.00, 0.00, 10000.00, 340000.00, 'menunggu_pembayaran'),
('ORD-2026-0005', 4, '2026-05-05 11:00:00', '2026-05-05 13:00:00', 850000.00, 100000.00, 0.00, 10000.00, 960000.00, 'lunas');

INSERT INTO detail_pemesanan (kode_pesan, id_kategori_tiket, quantity, harga_satuan, subtotal) VALUES
('ORD-2026-0001', 1, 1, 800000.00, 800000.00),
('ORD-2026-0002', 2, 2, 450000.00, 900000.00),
('ORD-2026-0003', 3, 1, 1000000.00, 1000000.00),
('ORD-2026-0004', 4, 1, 300000.00, 300000.00),
('ORD-2026-0005', 5, 1, 850000.00, 850000.00);

INSERT INTO e_tiket (id_detail, kode_tiket, nama_pemegang, email, no_hp, nik, status, waktu_checkin) VALUES
(1, 'TKT-OAS-0001', 'Muhammad Rizal', 'rizal@gmail.com', '081392321565', '3314091704330001', 'aktif', NULL),
(2, 'TKT-OAS-0002', 'Andika Perkasa Putra', 'andika@gmail.com', '081392321432', '3172383473489884', 'aktif', NULL),
(2, 'TKT-OAS-0003', 'Naning Wijayanto', 'naning@gmail.com', '081392321433', '3171224348372348', 'aktif', NULL),
(3, 'TKT-CLD-0004', 'Indriyani Puspita', 'indriyani@gmail.com', '081234567890', '3273012207020001', 'aktif', NULL),
(5, 'TKT-AND-0005', 'Andika Perkasa Putra', 'andika@gmail.com', '081392321432', '3172383473489884', 'aktif', NULL);

INSERT INTO pembayaran (kode_pesan, id_metode, jumlah, status, tgl_bayar) VALUES
('ORD-2026-0001', 1, 910000.00, 'lunas', '2026-05-01 10:15:00'),
('ORD-2026-0002', 4, 1020000.00, 'lunas', '2026-05-02 14:20:00'),
('ORD-2026-0003', 2, 1110000.00, 'lunas', '2026-05-03 09:45:00'),
('ORD-2026-0004', 1, 340000.00, 'menunggu', NULL),
('ORD-2026-0005', 5, 960000.00, 'lunas', '2026-05-05 11:10:00');