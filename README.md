# LearnFlow Sunny LMS — Website LMS & CMS Terintegrasi

**LearnFlow Sunny LMS** adalah aplikasi **Learning Management System (LMS)** lengkap dengan **CMS Studio** bertema _warm kindergarten_ (primary kuning & custom SVG icons), dibangun menggunakan **Next.js App Router**, **TypeScript**, **Tailwind CSS v4**, dan **Prisma ORM** (SQLite lokal / siap PostgreSQL — tanpa Firebase).

---

## Ringkasan Arsitektur

```mermaid
flowchart LR
    U[Siswa / Publik] --> UI[Next.js App Router]
    A[Admin / Instruktur] --> CMS[CMS Studio /cms]

    UI --> API[REST API /api/*]
    CMS --> API

    API --> MOD[Domain Modules src/modules/*]
    MOD --> DB[(Prisma ORM · SQLite / PostgreSQL)]

    MOD --> EXT[External APIs\nFrankfurter FX & Open Library]
    MOD --> DOKU[DOKU Checkout Sandbox\nDigest + HMACSHA256]
    DOKU -->|Webhook / Status Sync| API

    MOD -->|Outbound Webhook| N8N[n8n Docker :5678]
    N8N -->|Inbound Callback X-N8N-Secret| API
```

### Pembagian Modul (`src/modules/`)

- **`auth/`** — Login/register lokal (`scrypt` + cookie `HttpOnly` HMAC) & **Google OAuth 2.0 SSO**.
- **`catalog/`** — Query katalog kelas publik, filter, dan statistik landing page.
- **`cms/`** — CRUD kelas, modul, materi, kategori, dan KPI dashboard.
- **`enrollments/`** — Pendaftaran kelas idempoten, progress tracker, dan penerbitan sertifikat otomatis.
- **`payments/`** — Adapter **DOKU Checkout Sandbox** (+ mock simulator lokal) dengan verifikasi signature & idempotency guard.
- **`automation/`** — Event bus outbound ke n8n, pencatatan log (`WebhookDelivery`), retry, dan handler callback inbound.
- **`external-api/`** — Client **Frankfurter FX API** (cache memori 1 jam) & **Open Library API** (cache memori 30 menit) dengan _graceful fallback_.

---

## Fitur Utama

### Website Publik & Area Siswa

- **Landing Page (`/`)**: Hero bertema hangat kuning, ikon SVG custom, statistik live database, kelas unggulan, dan kategori belajar.
- **Katalog & Detail Kelas (`/courses`, `/courses/[slug]`)**: Pencarian, filter kategori/level, konversi mata uang real-time (`IDR`/`USD`/`SGD`/`EUR` via Frankfurter API), silabus, dan rekomendasi buku referensi (Open Library API).
- **Login & Sign Up (`/login`, `/register`)**: Mendukung akun lokal maupun **Google OAuth 2.0 SSO**.
- **Checkout DOKU (`/checkout/[orderCode]`)**: Integrasi langsung ke halaman DOKU Checkout Sandbox + tombol **Cek Status DOKU** (beserta opsi simulasi webhook lokal tanpa ngrok).
- **Ruang Belajar (`/dashboard`, `/learn/[slug]`)**: Course player video/artikel, tracking progres, dan sertifikat digital otomatis saat progres 100%.

### CMS Studio (`/cms`)

- **Overview**: KPI pendapatan (PAID), kelas aktif/draft, enrollment, dan tingkat keberhasilan webhook n8n.
- **Course & Curriculum Builder (`/cms/courses`)**: CRUD kelas, toggle Publish/Unpublish (memicu event `course.published`), serta kelola modul & materi.
- **Kategori & Transaksi (`/cms/categories`, `/cms/orders`)**: Manajemen kategori (`ADMIN`) dan monitoring/rekonsiliasi transaksi (`Mark PAID`).
- **Automation Hub (`/cms/automation`)**: Log pengiriman webhook outbound/inbound, inspeksi payload JSON, tombol **Test Ping n8n**, dan **Retry** (`ADMIN`).
- **API & Integrations Monitor (`/cms/integrations`)**: Status koneksi DOKU Sandbox, Google OAuth, Frankfurter API, Open Library API, n8n, dan daftar endpoint REST API.

---

## Kegunaan 2 Workflow n8n (`n8n/workflows/`)

Aplikasi LMS tetap berjalan normal walau n8n sedang offline (_graceful failure_ — pengiriman gagal dicatat di `/cms/automation` dan dapat di-**Retry**). Dua workflow JSON siap import disediakan untuk membuktikan otomasi dua arah (**Next.js → n8n → callback ke CMS**):

1. **`learnflow-events.json`** (`POST /webhook/learnflow-events`)
   - Menangani event inti siswa & transaksi: `order.created`, `payment.paid`, `payment.failed`, `enrollment.created`, `certificate.issued`, dan `system.ping`.
   - Tugasnya: memformat ringkasan event lalu mengirim callback `n8n.callback.note` ke `/api/webhooks/n8n` (siap disambungkan ke node Email / Telegram / WhatsApp / Google Sheets tanpa mengubah kode Next.js).

2. **`course-published-broadcast.json`** (`POST /webhook/learnflow-course-published`)
   - Menangani event saat Admin atau Instruktur mempublikasikan kelas (`course.published`).
   - Tugasnya: menyusun teks pengumuman/broadcast kelas baru lalu mengirim konfirmasi balik ke CMS (siap disambungkan ke channel Discord / Telegram / newsletter).

Buat Credential SMTP di n8n:
-Buka http://localhost:5678 → menu Credentials → Create Credential → pilih SMTP.

- menggunakan Gmail SMTP:
  Pastikan Verifikasi 2 Langkah aktif di akun Google, lalu buat Sandi aplikasi (App Password) di https://myaccount.google.com/apppasswords.
  Isi field credential berikut:
  User: alamat Gmail (contoh: nama@gmail.com)
  Password: 16 karakter App Password (tanpa spasi, bukan password login Gmail)
  Host: smtp.gmail.com
  Port: 465
  SSL/TLS: Aktif / ON
  dan contoh email yang akan diterima seperti ini ![example](docs/screenshots/example.png)

## Klik Save.

## Cara Instalasi & Menjalankan

### 1. Instalasi & Database

```bash
npm install
cp .env.example .env
npx prisma db push
npm run db:seed
```

### 2. Konfigurasi `.env`

Isi credential sesuai kebutuhan:

```env
PAYMENT_PROVIDER="doku"
DOKU_CLIENT_ID="BRN-xxxx-xxxxxxxxxxxxx"
DOKU_SECRET_KEY="SK-xxxxxxxxxxxxxxxxxxxx"
DOKU_IS_PRODUCTION="false"

# Authorized redirect URI di Google Cloud Console:
# http://localhost:3000/api/auth/google/callback
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
```

### 3. Jalankan Aplikasi

```bash
npm run dev -- -H 0.0.0.0
```

_(Flag `-H 0.0.0.0` disarankan agar callback dari container Docker n8n di Linux/WSL2 bisa menjangkau port `3000`.)_

Buka **`http://localhost:3000`**.

### 4. Jalankan n8n Lokal (Opsional)

```bash
docker compose up -d
```

1. Buka **`http://localhost:5678`**.
2. Import kedua file JSON dari `n8n/workflows/` lalu aktifkan toggle **Active**.
3. Uji dengan tombol **Test Ping n8n** di `/cms/automation` (login sebagai `ADMIN`) atau **Publish** kelas baru (login sebagai `ADMIN`/`INSTRUCTOR`).

---

## Akun Demo (Sudah Ter-seed)

| Role           | Email                     | Password        |
| :------------- | :------------------------ | :-------------- |
| **Admin CMS**  | `admin@learnflow.id`      | `admin123`      |
| **Instruktur** | `instructor@learnflow.id` | `instructor123` |
| **Siswa**      | `student@learnflow.id`    | `student123`    |

---

## Perintah Bermanfaat

| Perintah                    | Keterangan                                             |
| :-------------------------- | :----------------------------------------------------- |
| `npm run dev -- -H 0.0.0.0` | Menjalankan server dev (mendukung callback Docker n8n) |
| `npm run build`             | Build production Next.js                               |
| `npm run lint`              | Menjalankan ESLint                                     |
| `npm run db:push`           | Sinkronisasi schema Prisma ke database                 |
| `npm run db:seed`           | Mengisi data awal (idempoten)                          |
| `npm run db:reset`          | Reset database dan seed ulang                          |
