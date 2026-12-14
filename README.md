# ArtHub — Event Ticketing & E-Ticket Management Platform

> **Igniting Passion, Inspiring Expression.**
> Full-stack web application for discovering concerts, theater performances, and art exhibitions, booking multi-attendee tickets, completing QRIS/Virtual Account/E-Wallet payments, issuing scannable E-Tickets, and managing operations through a desktop Administrator Dashboard.

![PHP](https://img.shields.io/badge/PHP-8.x-777BB4?style=flat-square&logo=php&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8.0%20%2F%20MariaDB-4479A1?style=flat-square&logo=mysql&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6%20Vanilla-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![UI](https://img.shields.io/badge/UI-Mobile--First%20%2B%20Admin%20Bento-7869D1?style=flat-square)
![Accessibility](https://img.shields.io/badge/Accessibility-WCAG%202.1%20AA-22A046?style=flat-square)
![Intro Video](https://img.shields.io/badge/Intro%20Video-1080p%2060fps%20Remotion-7869D1?style=flat-square)

---

## Project Introduction Video

<p align="center">
  <a href="docs/arthub-intro.mp4" title="Tonton Video Perkenalan ArtHub Full HD 1080p 60fps">
    <img src="docs/arthub-preview.gif" alt="ArtHub Full-Stack Introduction Video Preview" width="100%" />
  </a>
</p>

<p align="center">
  <a href="docs/arthub-intro.mp4"><strong>&#9654; Tonton / Unduh Video Full HD 1080p 60fps (MP4 + UI Sound Effects)</strong></a>
  <br />
  <sub>Dibuat secara programatik dengan <strong>Remotion</strong> &mdash; menampilkan animasi logo ArtHub, alur Customer Mobile-First, Dashboard Administrator Desktop, dan arsitektur Full-Stack (HTML/CSS/JS &rarr; PHP 8 REST API &amp; OOP &rarr; MySQL 8).</sub>
</p>

---

## Table of Contents

- [Project Introduction Video](#project-introduction-video)
- [Overview](#overview)
- [UI Showcase](#ui-showcase)
- [Key Features](#key-features)
- [Architecture & Tech Stack](#architecture--tech-stack)
- [Project Structure](#project-structure)
- [REST API Reference](#rest-api-reference)
- [Getting Started (Local / XAMPP)](#getting-started-local--xampp)
- [Preview on Mobile Device (Local IPv4)](#preview-on-mobile-device-local-ipv4)
- [Demo Accounts](#demo-accounts)
- [Documentation](#documentation)

---

## Overview

**ArtHub** combines a **mobile-first customer experience** (`430px` viewport shell, installable to home screen) and a **desktop operations dashboard** for event organizers on top of a unified PHP 8 REST API and normalized MySQL relational database (11 tables + `v_event_rekomendasi` view).

Key engineering highlights:
- **Atomic ticket reservation** (`START TRANSACTION` / row locking) to prevent overselling and automatically expire unpaid orders after a 2-hour window.
- **Per-attendee E-Ticket issuance** with 16-digit National ID (NIK) validation, 1D confirmation barcode, client-side QR Code rendering (`assets/js/qr.js`), and anti-double check-in gate verification.
- **Figma-faithful interface** with consistent monochrome SVG iconography, clean typography, human-readable status indicators, and WCAG 2.1 AA keyboard/focus accessibility.

---

## UI Showcase

### Administrator Dashboard (Desktop Bento Layout)
![ArtHub Admin Dashboard](docs/screenshots/admin-dashboard.png)

### Customer App (Mobile-First Flow)

| Onboarding & Authentication | Home & Category Discovery |
| :---: | :---: |
| ![Onboarding and Login](docs/screenshots/user-onboarding-login.png) | ![Home and Category](docs/screenshots/user-home-category.png) |

| Event Details & Seat Selection | Payment Summary & QRIS Code |
| :---: | :---: |
| ![Event Details and Tickets](docs/screenshots/user-detail-tickets.png) | ![Payment and QRIS](docs/screenshots/user-payment-qris.png) |

| My Ticket & Gate E-Ticket Pass |
| :---: |
| ![My Ticket and E-Ticket](docs/screenshots/user-myticket-eticket.png) |

---

## Key Features

### Customer Application (`home.php`)
- **Onboarding & Auth**: Brand splash screen, two-step onboarding carousel, registration (`Sign-In`) & login with `password_hash()` / `password_verify()` and session regeneration.
- **Discovery & Live Search**: Trending horizontal carousel, instant search by title/venue/city, category filters (`All`, `Theater`, `Music`, `Art`), and popularity-ranked recommendations.
- **Multi-Schedule & Seatmap Booking**: Multi-city tour schedules, venue layout preview, real-time stock indicators (`Tersedia`, `Sisa X Kursi`, `Habis`), and quantity stepper (up to 5 tickets per order).
- **Checkout, Pricing & Payment**: Automatic 10% local tax, optional ticket purchase protection, per-ticket attendee identity (16-digit NIK), selectable payment methods (`QRIS`, `OVO`, `GoPay`, `VA BCA`, `VA Mandiri`), downloadable QRIS PNG, and live 2-hour countdown timer.
- **My Ticket & E-Ticket**: Integrated *Waiting For Payment* card, `Active` / `Past` tabs, 1D barcode ticket details, scannable QR Code E-Ticket pass, and print/save PDF support.
- **Premium Membership & Bookmarks**: Bookmarking exclusive to Premium Members (Rp500.000 / 2 months) with in-app upgrade flow.
- **Settings**: Profile editing, password change, notification toggle, chronological transaction history, multi-language switcher (`English` / `Bahasa Indonesia`), help guide, and direct user feedback inbox.

### Administrator Dashboard (`admin/index.php`)
- **Bento Analytics Overview**: Sales & Volume KPIs, Customers & Active metrics, Orders Overview, Marketing category breakdown donut (`Music`, `Theater`, `Exhibition`), purple `All Event` hero card, `Low Stock` alerts, interactive 7-day `Summary` (`Sales` / `Orders`) chart, and `Recent Orders` feed.
- **Event & Schedule Management**: Create/edit/archive events with poster upload, multi-city schedules, and ticket tiers.
- **Ticket Stock Control**: Real-time inline editing of price, stock quantity, and minimum stock alert threshold (`stok_min`).
- **Orders Management**: Filter by status (`All`, `Pending`, `Completed`, `Expired`, `Cancelled`), inspect attendee tickets, manually confirm payment, or cancel with automatic stock restoration.
- **User & Premium Control**: User directory with order counts, total spend, and one-click Premium Member activation/revocation.
- **Gate E-Ticket Check-in**: Search/scan ticket code (e.g. `TKT-OAS-0001`), verify paid status, and stamp check-in timestamp with anti-double-entry protection.
- **Analytics Report & Feedback**: Revenue breakdown per event & payment method, **Export CSV** download, admin security settings, and Customer Feedback Inbox.

---

## Architecture & Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | Semantic HTML5, Modular CSS3 (Figma design tokens, WCAG AA), Vanilla JavaScript (ES6+ SPA Hash Router), Inline SVG Icons, Canvas/SVG QR Generator |
| **Backend** | PHP 8+ REST APIs (JSON), MySQLi Prepared Statements, Atomic SQL Transactions, Session-based Role Guard (`user` / `admin`) |
| **Database** | MySQL 8.0 / MariaDB — 11 relational tables (`pengguna`, `kategori_event`, `venue`, `event`, `jadwal_event`, `kategori_tiket`, `metode_pembayaran`, `pemesanan`, `detail_pemesanan`, `pembayaran`, `e_tiket`) + 1 view (`v_event_rekomendasi`) |
| **OOP Domain Models** | 13 PHP entity classes in `models/` converted directly from the ArtHub Class Diagram |

---

## Project Structure

```text
Arthub-Mobile-Project/
├── index.php                  # Splash Screen & Onboarding flow
├── login.html                 # Sign-In (Register) & Login interface
├── home.php                   # Customer Mobile-First SPA shell
├── admin/
│   └── index.php              # Desktop Administrator Dashboard shell
├── api/
│   ├── login.php              # POST authentication
│   ├── register.php           # POST new customer registration
│   ├── logout.php             # Session termination
│   ├── events.php             # GET catalog, search, event details & schedules
│   ├── orders.php             # GET order history, POST atomic booking
│   ├── payment.php            # GET methods, POST change method / confirm / cancel
│   ├── profile.php            # GET/POST profile, password, preferences, feedback
│   ├── extras.php             # POST bookmark toggle & Premium upgrade
│   └── admin/
│       ├── dashboard.php      # KPIs, Marketing donut, 7-day Summary, Recent Orders
│       ├── events.php         # CRUD events, poster upload, schedules & tiers
│       ├── stock.php          # Inline ticket stock & low-stock management
│       ├── orders.php         # Order verification & cancellation
│       ├── users.php          # User directory & Premium management
│       ├── checkin.php        # Gate E-Ticket lookup & check-in verification
│       └── report.php         # Revenue analytics & CSV export
├── assets/
│   ├── css/                   # app.css, auth.css, admin.css
│   ├── js/                    # app.js, auth.js, admin.js, qr.js
│   └── img/                   # Event posters, venue photos, avatars, seatmap
├── config/
│   ├── db.php                 # MySQL connection (auto fallback ports 3306 & 3307)
│   ├── auth.php               # Session guards & automatic expired-order cleanup
│   └── extras.php             # JSON store helper (bookmarks, premium, prefs, feedback)
├── database/
│   └── arthub_database_v2.sql # Full MySQL schema, view, and seed data
├── models/                    # 13 OOP PHP domain classes (Admin, Customer, Event, ETiket, etc.)
└── docs/
    ├── USER_MANUAL_ARTHUB.pdf # Complete Indonesian User Manual (24 pages)
    └── screenshots/           # UI showcase screenshots
```

---

## REST API Reference

| Scope | Endpoint | Methods | Purpose |
| :--- | :--- | :--- | :--- |
| **Auth** | `/api/register.php`, `/api/login.php`, `/api/logout.php` | `POST`, `GET` | Account registration, login, and logout |
| **Customer** | `/api/events.php` | `GET` | List events, filter `?category=`, `?bookmarked=1`, or detail `?id=` |
| **Customer** | `/api/orders.php` | `GET`, `POST` | List user orders, fetch `?kode_pesan=`, or create atomic booking |
| **Customer** | `/api/payment.php` | `GET`, `POST` | List payment methods; change method, confirm, or cancel order |
| **Customer** | `/api/profile.php`, `/api/extras.php` | `GET`, `POST` | Profile, password, language/notification prefs, feedback, bookmarks, premium |
| **Admin** | `/api/admin/dashboard.php` | `GET` | Dashboard metrics, category share, 7-day sales series, recent orders |
| **Admin** | `/api/admin/events.php`, `/api/admin/stock.php` | `GET`, `POST` | Manage events, schedules, ticket tiers, prices, and stock |
| **Admin** | `/api/admin/orders.php`, `/api/admin/users.php` | `GET`, `POST` | Order confirmation/cancellation and user/premium administration |
| **Admin** | `/api/admin/checkin.php`, `/api/admin/report.php` | `GET`, `POST` | Gate check-in verification, analytics summary, and `?export=csv` |

---

## Getting Started (Local / XAMPP)

### Prerequisites
- [XAMPP](https://www.apachefriends.org/) with **PHP 8.0+** and **MySQL 8.0 / MariaDB**
- Modern web browser (Chrome, Edge, Safari, or Firefox)

### Installation Steps
1. **Clone the repository** into your XAMPP `htdocs` directory:
   ```bash
   cd C:\xampp\htdocs
   git clone https://github.com/gianluigi-arch/Arthub-Mobile-Project.git arthub
   ```
2. **Start Apache and MySQL** from the **XAMPP Control Panel**.
3. **Import the database**:
   - Open `http://localhost/phpmyadmin`.
   - Go to the **Import** tab (no need to manually create the database—the script creates `arthub` automatically).
   - Select `database/arthub_database_v2.sql` and click **Import**.
4. **Open the application** in your browser:
   - Onboarding / Landing: `http://localhost/arthub/index.php`
   - Login / Sign-In: `http://localhost/arthub/login.html`
   - Customer Home: `http://localhost/arthub/home.php`
   - Admin Dashboard: `http://localhost/arthub/admin/index.php`

> **Note:** Always access via `http://localhost/...` (not `file://` or VS Code Live Server) so PHP and MySQL sessions execute properly.

---

## Preview on Mobile Device (Local IPv4)

You can test ArtHub directly on an Android or iOS phone on the same Wi-Fi without installing XAMPP on the phone:
1. Ensure **Apache** and **MySQL** are running on your host laptop and both devices share the same Wi-Fi / Hotspot.
2. Run `ipconfig` (Windows) in Command Prompt / PowerShell and copy your `IPv4 Address` (e.g. `192.168.1.15`).
3. Open your mobile browser and navigate to:
   ```text
   http://<YOUR-IPV4-ADDRESS>/arthub/index.php
   ```
4. *(Optional)* Use **Add to Home Screen** in Chrome / Safari for a full-screen mobile app experience.
5. If unreachable, set your Windows Wi-Fi profile to **Private Network** and allow `Apache HTTP Server` (port `80`) in Windows Defender Firewall.

---

## Demo Accounts

All seeded accounts share the password: **`password123`**

| Role | Email | Notes |
| :--- | :--- | :--- |
| **Admin** | `admin1@arthub.id` | Primary administrator account |
| **Admin** | `admin2@arthub.id` | Secondary administrator account |
| **Customer** | `rizal@gmail.com` | Has active order & E-Ticket (`TKT-OAS-0001`) |
| **Customer** | `andika@gmail.com` | Has paid multi-attendee order (`ORD-2026-0002`) |
| **Customer** | `indriyani@gmail.com` | Has Coldplay 2026 ticket (`TKT-CLD-0004`) |

---

## Documentation

- **Project Introduction Video (1080p 60fps MP4):** [docs/arthub-intro.mp4](docs/arthub-intro.mp4)
  26-second animated product & full-stack architecture showcase rendered with Remotion.
- **Full User Manual (Indonesian, 24 pages):** [docs/USER_MANUAL_ARTHUB.pdf](docs/USER_MANUAL_ARTHUB.pdf)
  Covers installation, local IPv4 mobile access, full customer booking & E-Ticket guide, administrator dashboard workflows, and troubleshooting.
- **Database Schema:** [database/arthub_database_v2.sql](database/arthub_database_v2.sql)

---

<p align="center">
  Built with care by <strong>Gianluigi Andreas Putra Butarbutar</strong> (<a href="https://github.com/gianluigi-arch">@gianluigi-arch</a>) &amp; Team — Telkom University.
</p>
