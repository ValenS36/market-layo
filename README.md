# MarketLayo — Marketplace Barang Bekas Komunitas Wilayah Indralaya

Aplikasi web responsif (*Mobile-First Web* `360px–430px` hingga *Desktop* `1440px`, bukan aplikasi mobile native) bergaya **Neo-Brutalism** untuk jual-beli barang bekas komunitas UNSRI & wilayah Indralaya.

## Tech Stack
- **Framework:** Next.js 15 (App Router, TypeScript, `output: "standalone"`)
- **UI:** Tailwind CSS v4 (Token Neo-Brutalism MarketLayo) + `Space Grotesk`, `Plus Jakarta Sans`, `JetBrains Mono`
- **Database:** MySQL (Laragon / VPS MariaDB/MySQL) + Prisma ORM (`16 model`)
- **Auth & Keamanan:** JWT HttpOnly Cookie (`jose`) + `bcryptjs` + validasi sesi & role DB (`USER`/`ADMIN`) + storage privat (`/api/files/private/*`) untuk KTP/KTM dan bukti pembayaran
- **Testing:** Vitest (`npm test`)

## Menjalankan di Lokal (Windows + Laragon)

1. Pastikan MySQL Laragon aktif (port `3306`) dan buat database `marketlayo` (atau atur `DATABASE_URL` di `.env`).
2. Salin konfigurasi contoh bila belum ada `.env`:
   ```powershell
   Copy-Item .env.example .env
   ```
   Sesuaikan `DATABASE_URL="mysql://USER:PASSWORD@localhost:3306/marketlayo"`.
3. Pasang dependensi, sinkronkan skema & isi data awal Indralaya:
   ```powershell
   npm install
   npx prisma db push
   npx prisma db seed
   ```
4. Jalankan server pengembangan lokal:
   ```powershell
   npm run dev
   ```
   Buka `http://localhost:3000`.

### Akun Demo Hasil Seed (`Password: MarketLayo2026!`)
- **Admin Sistem:** `admin@marketlayo.id`
- **Penjual Terverifikasi + Lencana + Analitik:** `raka@unsri.ac.id`
- **Penjual (Menunggu Lencana):** `siti@unsri.ac.id`
- **Pengguna Umum (Bisa DICARI & Beli P2P):** `budi@unsri.ac.id`
- **Pendaftar Penjual (Status PENDING):** `dewi@unsri.ac.id`

## Pengujian & Build Produksi (VPS `standalone`)

```powershell
npm test
npx tsc --noEmit
npm run build
```

Saat di-deploy ke **VPS pribadi**:
1. Letakkan `STORAGE_ROOT` di folder permanen pada VPS (misal `/var/data/marketlayo-storage`) di luar folder `.next` agar foto unggahan pengguna tetap aman setiap kali *rebuild*.
2. Salin `.next/standalone`, `.next/static`, dan `public` lalu jalankan dengan PM2 (`node .next/standalone/server.js`) di balik **Cloudflare Tunnel (`cloudflared`)** atau Nginx HTTPS.
