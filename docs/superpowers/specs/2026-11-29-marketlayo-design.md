# MarketLayo — Dokumen Desain Teknis & Arsitektur Sistem

**Tanggal:** 29 November 2026  
**Proyek:** MarketLayo (*Marketplace Barang Bekas Berbasis Komunitas Digital Wilayah Indralaya* — Fakultas Ilmu Komputer, Universitas Sriwijaya)  
**Acuan Desain:** Figma (`TadLcLHukPHL4FRZ12HrqN` — 24 layar Desktop 1440px + 12 tampilan responsif Mobile-First 390px) & Dokumen Perancangan Final (Revisi, 22 halaman)  
**Status:** Menunggu Persetujuan Pengguna

---

## 1. Tujuan, Latar Belakang, & Nilai Utama

MarketLayo memindahkan aktivitas jual-beli barang bekas mahasiswa dan warga sekitar kampus Indralaya dari kanal informal — grup WhatsApp *"Market Anak Unsri"* (>1.000 anggota) dan Instagram *"Info Barang Bekas Layo"* (~27,3 ribu pengikut) — ke platform web terstruktur tanpa kehilangan kecepatan transaksi komunitas lokal.

Masalah yang diselesaikan:
1. Unggahan barang cepat tertimbun di riwayat chat WA (~3.400 pesan / 49 hari; ~130 unggahan massal ≥5 foto).
2. Status ketersediaan barang tidak jelas (`TERSEDIA` vs `TERJUAL`).
3. Tidak ada pencarian kata kunci dan filter terstruktur (kategori, area kos Indralaya, harga, kondisi).
4. Nomor HP pribadi penjual terekspos terbuka di grup WA.
5. Permintaan *"dicari"* (~50 postingan) bercampur acak dengan penawaran *"dijual"*.
6. Moderasi spam manual & rawan akun fiktif tanpa verifikasi identitas KTP/KTM.
7. Iklan usaha lokal (~240 postingan jasa/iklan) berjalan gratis tanpa pengelolaan rotasi dan tanpa pendapatan operasional.

Aplikasi dikembangkan penuh di lingkungan lokal (**Windows + Laragon MySQL**) untuk efisiensi pengembangan dan uji coba, lalu siap di-deploy ke **VPS pribadi** menggunakan Next.js `output: "standalone"` + PM2/Docker + Nginx/Cloudflare Tunnel.

---

## 2. Goals, Non-Goals, & Anti-Goals

### Goals
- Mengimplementasikan seluruh 12 modul fungsional (`KF-01` s.d. `KF-12`) serta 24 layar Desktop & 12 tampilan responsif Mobile dari Figma dalam satu **aplikasi web responsif (mobile-first web 360px–430px → desktop 1440px)**.
- Mengimplementasikan revisi alur pengguna terbaru secara persis:
  - Pembelian P2P 5 langkah (*Detail → Chat → Ajukan Beli / Pop-up COD & QRIS → Notifikasi Profil Penjual → Konfirmasi Terjual / Batal*).
  - Linimasa Komunitas 2 kasus (*Pengguna Umum hanya `DICARI` dengan pop-up ajakan Daftar Penjual; Penjual Terverifikasi memilih maks. 1 produk `TERSEDIA` dari `Barang Saya` per postingan `DIJUAL`*).
  - Profil terpisah berdasarkan peran (*POV Pengguna Umum* vs *POV Penjual*) ditambah **Dashboard Analitik Penjual**.
- Melindungi data sensitif: nomor HP tidak dipublikasikan, foto KTP/KTM dan bukti transfer disimpan pada direktori privat di luar `public/` dan hanya dapat diakses melalui endpoint API berotorisasi ketat (pemilik & Admin).
- Menyediakan skrip seed database realistis wilayah Indralaya serta akun demo untuk setiap peran (`admin`, `penjual`, `umum`).

### Non-Goals
- **Bukan aplikasi mobile native** (tidak ada React Native, Flutter, PWA APK, maupun proyek Android/iOS). Tampilan mobile adalah responsivitas CSS web pada viewport `360px–430px`.
- **Tidak ada penahanan dana (escrow), payment gateway otomatis (Midtrans/Xendit), maupun komisi transaksi** (sesuai batasan legalitas & pajak Versi 1.0).
- **Tidak ada integrasi kurir/ekspedisi luar kota** (transaksi fokus P2P / COD wilayah Indralaya).

### Anti-Goals
- Dilarang menggunakan *soft blur shadow*, gradasi warna, *glassmorphism*, sudut membulat ekstrem (`rounded-3xl`), atau teks putih di atas warna aksen kuning/hijau cerah.
- Dilarang terjadi *horizontal overflow* akibat border/shadow pada viewport `360px–430px`.
- Dilarang menyimpan file KTP/KTM pendaftar penjual atau bukti bayar QR di folder statis `public/` atau endpoint tanpa otorisasi server.
- Dilarang mencampur menu penjualan (`Barang Saya`, `Analitik Penjual`, `QRIS Penjual`, `Boost`) pada POV Pengguna Umum (`isSeller === false`).

---

## 3. Batasan Teknis & Token Desain Neo-Brutalism (Verbatim)

### 3.1 Responsivitas Web
- Mobile-First Web (`360px–430px` hingga `md`/`lg`/`xl` desktop `1440px`).
- Sticky Header Desktop (`1440px`), Sticky Header Mobile + Bottom Navigation Bar Fixed (`Beranda`, `Linimasa`, tombol menonjol `+ Posting`, `Chat`, `Profil`) khusus layar mobile (`md:hidden`).
- Minimum area sentuh tombol & kontrol interaktif: `min-h-[44px]` (*thumb-friendly*).

### 3.2 Palet Warna (`Tailwind CSS` & CSS Variables `--ml-*`)
| Token | HEX | Penggunaan |
|---|---|---|
| `bg-page` | `#FFFDF5` | Latar belakang utama seluruh halaman (*Warm Paper*) |
| `surface-card` | `#FFFFFF` | Kartu produk, form input, modal, tabel admin, bubble chat lawan bicara (*Pure White*) |
| `ink-primary` / `ink-dark` | `#000000` / `#111111` | Border solid, hard shadow, judul, harga, teks kontras di atas warna aksen |
| `ink-muted` | `#52525B` | Label sekunder, metadata waktu, deskripsi bantu |
| `accent-yellow` | `#FFD23F` | Box logo `MARKETLAYO`, tombol CTA utama (`Chat Penjual`, `+ Posting`), badge `BOOST` (**wajib teks hitam**) |
| `accent-mint` | `#88D498` | Badge `DIJUAL`, status `TERSEDIA`, status `LUNAS`, tombol `Setujui` Admin |
| `accent-orange` | `#FFA552` | Badge `DICARI`, tab aktif Linimasa, blok/tombol Sponsor Lokal |
| `accent-sky` | `#74B9FF` | Lencana Penjual Terverifikasi (`✓ TERVERIFIKASI`), tautan info, bubble chat pengirim sendiri |
| `accent-lavender` | `#C4B5FD` | Kartu KPI Dashboard Admin, banner ajakan Daftar Penjual |
| `accent-coral` | `#FF6B6B` | Tombol `Hapus`, `Lapor`, status `DITOLAK`, alert validasi, badge unread |
| `neutral-concrete` | `#D4D4D8` | Badge `TERJUAL`, elemen terkunci/nonaktif, overlay kartu terjual |
| `neutral-soft` | `#F4F1E8` | Latar kotak info disclaimer / blok sekunder |

### 3.3 Tipografi (`next/font/google`)
- **Heading & Label Tombol:** `Space Grotesk` (700)
- **Body, Deskripsi & Chat:** `Plus Jakarta Sans` (400, 500, 600)
- **Harga (`Rp 320.000`), Timestamp & Angka KPI:** `JetBrains Mono` (700)

### 3.4 Aturan Neo-Brutalism
- **Border:** `border-2 border-black` di mobile; `md:border-[2.5px] border-black` di desktop (maks. `3px` pada container utama). Sudut tajam (`rounded-none` / `0px`) atau sangat minimal (`rounded-[2px]`), dilarang `rounded-xl`/`rounded-3xl`.
- **Hard Offset Shadow:**
  - SM: `shadow-[3px_3px_0px_#000]`
  - MD: `shadow-[4px_4px_0px_#000]`
  - LG: `shadow-[6px_6px_0px_#000]`
- **Press Effect Tombol:** `active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-transform`
- **Aturan "Satu Teriak per Layar":** Kartu produk tetap `#FFFFFF` agar foto barang bekas terlihat jujur; warna aksen menyala hanya untuk status, badge, tab aktif, banner sponsor, dan CTA utama.

### 3.5 Harga Monetisasi Opsi 1 (Dikunci di `src/config/pricing.ts`)
- **Promosi Postingan (Boost):**
  - `1w` (7 hari): `Rp 5.000`
  - `1m` (30 hari): `Rp 15.000`
  - `3m` (90 hari): `Rp 40.000`
- **Slot Iklan Sponsor Lokal** (rotasi fleksibel ≥7 mitra aktif pada Beranda & sisipan Linimasa):
  - `1w` (7 hari): `Rp 45.000`
  - `1m` (30 hari): `Rp 150.000`
  - `3m` (90 hari): `Rp 405.000`
  - 2 Jalur pengajuan: **Opsi 1** Hubungi Admin via WA (Admin input manual di `/admin/iklan`), **Opsi 2** Formulir Web `/sponsor/ajukan` (wajib login + unggah bukti QR).
- **Lencana Penjual Terverifikasi:**
  - `one_time`: `Rp 15.000` (sekali bayar permanen pasca verifikasi KTP/KTM disetujui).

### 3.6 Master Data Baku Indralaya
- **7 Kategori:** `Perabotan Kos`, `Elektronik & Gadget`, `Buku & Kuliah`, `Alat Masak`, `Pakaian & Sepatu`, `Kendaraan & Sepeda`, `Lainnya`.
- **8 Area Kos:** `Gang Lampung`, `Gang Buntu`, `Timbangan`, `Palem Raya`, `Indralaya Indah`, `Bukit Lama / KM 32`, `Dekat Gerbang Unsri`, `Indralaya Utara`.
- **4 Kondisi Barang:** `Baru / Belum Dipakai`, `Bekas — 90% (Mulus)`, `Bekas — 80% (Layak)`, `Bekas — Minus Ringan`.

### 3.7 Aturan Foto & Kompresi
- Kompresi otomatis sisi klien sebelum upload menggunakan `browser-image-compression`: target **≤ 300 KB / foto** (maks. lebar/tinggi `1280px`), format JPEG/PNG/WebP.
- Unggah foto produk mendukung **1 hingga 8 foto** per produk (dokumen menyebut pola unggahan grup WA ≥5 foto, sistem mendukung penuh galeri 5–8 foto dengan minimum 1 foto wajib agar tidak memblokir pengujian cepat; batas file server maks. `3 MB` per file sebelum ditolak).

---

## 4. Pendekatan Arsitektur yang Dipertimbangkan & Dipilih

### Opsi A (Dipilih): Monolit Full-Stack Next.js App Router + Prisma ORM (MySQL Laragon) + Storage Lokal Terproteksi + Polling Chat Ringan
- **Deskripsi:** Satu aplikasi Next.js App Router (TypeScript) dengan Server Components, Route Handlers (`/api/*`), Prisma ORM ke MySQL Laragon, sesi JWT di `HttpOnly` cookie (`jose` + `bcryptjs`), penyimpanan file lokal (`storage/public/*` & `storage/private/*`) yang disalurkan lewat API terotorisasi, dan *short-polling* tiap `2.500 ms` pada ruang chat aktif.
- **Kelebihan:** 100% gratis lokal tanpa kartu kredit/Blaze Plan; query filter 4 kriteria & agregasi Dashboard Analitik sangat alami di SQL; kompatibel penuh dengan `output: "standalone"` untuk VPS pribadi + Cloudflare Tunnel.
- **Trade-off:** Latensi pesan chat baru berkisar 1–2,5 detik (tidak instan sub-detik seperti WebSocket), namun sangat memadai untuk negosiasi barang kampus.

### Opsi B (Ditolak): Next.js + Prisma (MySQL) + Custom Server Socket.IO
- **Deskripsi:** Menambah custom HTTP/WebSocket server Node terpisah untuk chat real-time.
- **Alasan Ditolak:** Mematahkan optimasi `output: "standalone"` bawaan Next.js dan menambah konfigurasi sticky-session/upgrade WebSocket di reverse proxy VPS.

### Opsi C (Ditolak): UI Statis Seluruh Halaman Baru Backend Menyusul
- **Deskripsi:** Membangun UI HTML/Tailwind statis terlebih dahulu dengan data dummy hardcode.
- **Alasan Ditolak:** Berisiko besar menimbulkan refaktor ulang ketika menyambungkan validasi role, kontrol akses KTP privat, dan alur state transaksi P2P/Linimasa.

---

## 5. Spesifikasi Alur Pengguna & Modul Kunci

### 5.1 Alur Pembelian P2P (5 Langkah — Revisi Final)
1. **Jelajah Detail (`/barang/[slug]`):** Pembeli (tamu atau login) melihat galeri foto (slider hingga 8 foto), harga, kondisi, kategori, area kos, status (`TERSEDIA`/`TERJUAL`), kartu penjual (+ lencana jika ada), dan ringkasan metode bayar. *Nomor HP tidak pernah ditampilkan.*
2. **Tanya Penjual via Chat (`/chat/[roomId]`):** Jika pembeli masih ragu, tombol utama kuning **`Chat Penjual`** (wajib login) mencari atau membuat `ChatRoom` unik `(productId, buyerId, sellerId)` lalu membuka ruang chat dilengkapi pita konteks barang dan chip *quick-reply* (`Masih ada?`, `Bisa nego?`, `COD dekat kampus?`).
3. **Ajukan Beli & Modal Pembayaran P2P:** Setelah yakin ingin membeli, pengguna kembali ke Detail Barang dan klik tombol **`Ajukan Beli →`** (atau jika sudah login, `Lihat QR Penjual & Catat Bayar`). Sistem membuka **Pop-up Pembayaran P2P**:
   - Menampilkan pilihan **COD (Tunai Kampus)** (`status: MENUNGGU_COD`) atau **QRIS Pribadi Penjual** (menampilkan gambar QRIS penjual + *disclaimer non-escrow* + input upload bukti transfer privat → `status: MENUNGGU_KONFIRMASI`). Jika penjual belum mengunggah QRIS pribadi, opsi QRIS menampilkan keterangan bahwa penjual hanya menerima COD atau hubungi penjual via chat.
4. **Notifikasi Transaksi Masuk di Profil Penjual (`/profil` & `/barang-saya`):** Penjual melihat banner notifikasi menonjol **`1 USER INGIN TRANSAKSI`** (jumlah dinamis sesuai `P2PTransaction` aktif dengan status `MENUNGGU_COD` atau `MENUNGGU_KONFIRMASI`), lengkap dengan nama pembeli, produk, metode (`COD` / `QRIS`), dan tombol lihat bukti transfer privat (untuk QRIS).
5. **Konfirmasi Akhir oleh Penjual:** Setelah uang diterima / COD selesai atau transaksi batal:
   - Klik **`✓ Konfirmasi Terjual`**: status `P2PTransaction` menjadi `TERJUAL` (`confirmedAt = now()`), status `Product` otomatis berubah menjadi `TERJUAL`, dan semua `P2PTransaction` pending lain pada produk yang sama otomatis ditutup (`DIBATALKAN`).
   - Klik **`✕ Transaksi Batal`**: status `P2PTransaction` menjadi `DIBATALKAN`, dan status `Product` tetap `TERSEDIA`.

### 5.2 Alur Posting Linimasa Komunitas (2 Kasus — Revisi Final)
- **Kasus 1 — Pengguna Umum (`isSeller === false`):**
  - Di `/posting/baru`, kartu tipe **`DICARI`** aktif dan langsung menampilkan form permintaan barang (judul, kategori, estimasi anggaran, area kos Indralaya, deskripsi).
  - Kartu tipe **`DIJUAL`** bertanda terkunci (latar `#D4D4D8` / ikon gembok). Jika diklik, sistem membuka pop-up modal **`"Tertarik Menjadi Penjual?"`** berisi penjelasan syarat verifikasi KTP/KTM dan tombol CTA **`Daftar Penjual →`** menuju `/daftar-penjual`.
  - Jika pengguna berstatus pendaftaran `PENDING`, modal memberi info bahwa pengajuan penjual sedang ditinjau Admin.
- **Kasus 2 — Penjual Terverifikasi (`isSeller === true`):**
  - Penjual Terverifikasi tetap dapat memilih tab **`DICARI`** untuk membuat postingan permintaan barang, sekaligus tab **`DIJUAL`** kini terbuka penuh.
  - Saat memilih **`DIJUAL`**, sistem menampilkan **pemilih produk dari `Barang Saya` berstatus `TERSEDIA` (radio select — wajib pilih tepat 1 produk per 1 postingan; maks. 1 postingan `DIJUAL` aktif per produk agar linimasa bebas spam duplikat)**.
  - Penjual menambahkan catatan/caption opsional untuk Linimasa, lalu menerbitkan postingan `DIJUAL` yang otomatis terhubung ke produk terpilih (`productId`).
  - Jika penjual belum punya barang atau ingin menambah barang baru terlebih dahulu, tersedia tombol pintasan `+ Tambah Barang Baru` menuju **`/barang-saya/tambah`**.

### 5.3 Profil Berbasis Peran & Dashboard Analitik Penjual
- **POV Pengguna Umum (`/profil` saat `isSeller === false`):**
  - Kartu identitas (avatar inisial/foto, nama, email, domisili, lencana peran `PENGGUNA UMUM`).
  - Ringkasan aktivitas pribadi: daftar postingan `DICARI` saya, riwayat pengajuan beli P2P (sebagai pembeli), status pendaftaran penjual (bila `PENDING`/`REJECTED`), atau kartu ajakan **`Daftar Menjadi Penjual`** (bila belum pernah daftar).
  - Menu vertikal: `Edit Profil`, `Riwayat Transaksi Jasa` (sponsor), `Panduan COD Aman`, `Keluar`.
  - **Tidak menampilkan** menu/komponen `Barang Saya`, `Analitik Penjual`, `Edit QRIS Penjual`, `Boost`, ataupun `Ajukan Lencana`.
- **POV Penjual (`/profil` saat `isSeller === true`):**
  - Kartu identitas + status **`PENJUAL TERVERIFIKASI`** (jika `hasPaidBadge`, tampil badge biru permanen `✓ TERVERIFIKASI`).
  - Banner notifikasi transaksi P2P masuk (`N USER INGIN TRANSAKSI`) dengan aksi cepat buka `Barang Saya` / konfirmasi langsung.
  - Menu lengkap: `Barang Saya` (`/barang-saya`), `Tambah Barang Baru` (`/barang-saya/tambah`), `Analitik Penjual` (`/profil/analitik`), `Edit Profil & QRIS` (`/profil/edit`), `Lencana Terverifikasi Rp15rb` (`/profil/verifikasi`), `Riwayat Jasa` (`/transaksi-jasa`), `Panduan COD Aman` (`/panduan`), `Keluar`.
  - Di bawah panel utama penjual, tetap tersedia ringkasan aktivitas pembeli milik akun tersebut (**Transaksi Beli Saya** & **Postingan `DICARI` Saya**) sehingga penjual tetap leluasa membeli barang dari penjual lain.
- **Dashboard Analitik Penjual (`/profil/analitik`):**
  - Dilindungi server (`isSeller === true`).
  - 4 Kartu KPI (Neo-Brutalism berwarna): Total Dilihat (`ProductView`), Total Minat Chat (`ChatRoom`), Transaksi Selesai (`P2PTransaction` status `TERJUAL`), dan Estimasi Omzet Terkonfirmasi (Rp).
  - Grafik tren harian/mingguan (**7 hari / 30 hari** filter toggle) menggunakan SVG/Recharts bergaya garis tegas hitam & blok aksen Neo-Brutalism.
  - Tabel **Performa per Produk**: thumbnail, judul, status, views, chat, konfirmasi P2P, serta status Boost + tombol cepat `Promosikan (Boost)` / `Tandai Terjual`.

---

## 6. Rancangan Database MySQL + Prisma (`prisma/schema.prisma`)

Menggunakan **MySQL** (`datasource db { provider = "mysql" }`) dengan **16 Model Prisma** berikut:

1. **`User`**:
   - `id` (`String @id @default(cuid())`), `fullName`, `email` (`@unique`), `passwordHash`, `avatarUrl` (`String?`), `defaultLocationId` (`String?`), `role` (`enum Role { USER ADMIN }`, default `USER`), `isSeller` (`Boolean @default(false)`), `isActive` (`Boolean @default(true)`), `resetTokenHash` (`String?`), `resetTokenExpiresAt` (`DateTime?`), `createdAt`, `updatedAt`.
2. **`SellerProfile`**:
   - `id` (`@id @default(cuid())`), `userId` (`@unique`), `displayName`, `codAreaNote`, `identityDocPath` (`String?` — path privat, dapat menjadi `null` saat Admin menghapus file KTP pasca verifikasi), `verificationStatus` (`enum SellerVerificationStatus { PENDING APPROVED REJECTED }`), `rejectionReason` (`String?`), `qrisImageUrl` (`String?`), `hasPaidBadge` (`Boolean @default(false)`), `badgeGrantedAt` (`DateTime?`), `verifiedById` (`String?`), `verifiedAt` (`DateTime?`), `createdAt`, `updatedAt`.
3. **`Category`**:
   - `id`, `name`, `slug` (`@unique`), `sortOrder` (`Int`).
4. **`Location`**:
   - `id`, `name`, `slug` (`@unique`), `sortOrder` (`Int`).
5. **`Product`**:
   - `id`, `userId`, `title`, `slug` (`@unique`), `description` (`@db.Text`), `price` (`Int`), `categoryId`, `locationId`, `condition` (`enum ProductCondition { BARU BEKAS_90 BEKAS_80 BEKAS_MINUS }`), `status` (`enum ProductStatus { TERSEDIA TERJUAL DITUTUP DIHAPUS }`), `isPromoted` (`Boolean @default(false)`), `promotedUntil` (`DateTime?`), `viewCount` (`Int @default(0)`), `createdAt`, `updatedAt`.
   - Index pada `(status, isPromoted, createdAt)`, `(categoryId, locationId, condition, price)`, dan `(userId, status)`.
6. **`ProductImage`**:
   - `id`, `productId`, `imageUrl`, `sortOrder` (`Int`).
7. **`ProductView`** *(untuk Analitik Penjual)*:
   - `id`, `productId`, `viewerKey` (`String` — userId atau hash session anonim), `viewedDate` (`String` `YYYY-MM-DD`), `createdAt`.
   - Unique composite `(productId, viewerKey, viewedDate)` agar 1 pengunjung unik terhitung 1 view per hari per produk.
8. **`TimelinePost`**:
   - `id`, `userId`, `postType` (`enum TimelinePostType { DIJUAL DICARI }`), `productId` (`String?` — wajib jika `DIJUAL`, null jika `DICARI`), `title`, `description` (`@db.Text`), `budgetEstimate` (`Int?` untuk `DICARI`), `categoryId`, `locationId`, `status` (`enum TimelineStatus { AKTIF DITUTUP DIHAPUS }`), `createdAt`, `updatedAt`.
   - Index pada `(status, postType, createdAt)` dan `(productId, status)`.
9. **`ChatRoom`**:
   - `id`, `roomKey` (`String @unique` — kunci deterministik `product:<productId>:<buyerId>:<sellerId>` atau `dicari:<timelinePostId>:<buyerId>:<sellerId>` untuk mencegah duplikat di MySQL meski FK nullable), `productId` (`String?`), `timelinePostId` (`String?`), `buyerId` (pada `DIJUAL`: pembeli; pada `DICARI`: pembuat permintaan `DICARI`), `sellerId` (pada `DIJUAL`: penjual barang; pada `DICARI`: pengguna login yang merespons/menawarkan barang), `lastMessage` (`String?`), `lastMessageAt` (`DateTime @default(now())`), `createdAt`.
   - Index pada `(buyerId, lastMessageAt)` dan `(sellerId, lastMessageAt)`.
10. **`ChatMessage`**:
    - `id`, `roomId`, `senderId`, `body` (`@db.Text`), `isRead` (`Boolean @default(false)`), `createdAt`.
    - Index pada `(roomId, createdAt)`.
11. **`P2PTransaction`**:
    - `id`, `productId`, `buyerId`, `sellerId`, `paymentMethod` (`enum P2PPaymentMethod { COD QR_PENJUAL }`), `proofStoragePath` (`String?` — path privat), `buyerNote` (`String?`), `paymentStatus` (`enum P2PStatus { MENUNGGU_COD MENUNGGU_KONFIRMASI TERJUAL DIBATALKAN }`), `confirmedAt` (`DateTime?`), `createdAt`, `updatedAt`.
    - Index pada `(sellerId, paymentStatus)`, `(buyerId, createdAt)`, `(productId, paymentStatus)`.
12. **`PostReport`**:
    - `id`, `targetType` (`enum ReportTargetType { PRODUCT TIMELINE CHAT_ROOM }`), `productId` (`String?`), `timelinePostId` (`String?`), `chatRoomId` (`String?`), `reporterId`, `reason`, `detail` (`@db.Text?`), `status` (`enum ReportStatus { BARU DIHAPUS DIABAIKAN }`), `reviewedById` (`String?`), `reviewedAt` (`DateTime?`), `createdAt`.
13. **`ServicePayment`**:
    - `id`, `userId`, `serviceType` (`enum ServiceType { BOOST IKLAN_SPONSOR LENCANA }`), `packageTier` (`enum PackageTier { W1 M1 M3 ONE_TIME }`), `amount` (`Int`), `proofStoragePath` (`String`), `status` (`enum PaymentVerifyStatus { MENUNGGU_VERIFIKASI DISETUJUI DITOLAK }`), `adminNote` (`String?`), `verifiedById` (`String?`), `verifiedAt` (`DateTime?`), `createdAt`.
14. **`PostPromotion`**:
    - `id`, `productId`, `userId`, `servicePaymentId` (`@unique`), `packageTier` (`PackageTier`), `startAt` (`DateTime?`), `endAt` (`DateTime?`), `status` (`enum PromotionStatus { MENUNGGU AKTIF KADALUARSA DITOLAK }`), `createdAt`.
15. **`SponsorAd`**:
    - `id`, `userId` (`String?` — null jika input manual Admin jalur WA), `servicePaymentId` (`String? @unique`), `businessName`, `businessType`, `packageTier` (`PackageTier`), `placement` (`enum AdPlacement { BERANDA LINIMASA KEDUANYA }`), `submissionSource` (`enum AdSubmissionSource { WA_ADMIN WEB_FORM }`), `bannerImageUrl`, `targetUrl`, `rotationWeight` (`Int @default(1)`), `startAt` (`DateTime?`), `endAt` (`DateTime?`), `status` (`enum AdStatus { MENUNGGU AKTIF KADALUARSA NONAKTIF DITOLAK }`), `createdAt`, `updatedAt`.
    - Mendukung rotasi adil ≥7 mitra aktif (pengurutan deterministik berbasis slot waktu / rotasi bergilir agar semua mitra aktif tampil merata).
16. **`BadgeApplication`**:
    - `id`, `sellerProfileId`, `userId`, `servicePaymentId` (`@unique`), `status` (`enum BadgeStatus { MENUNGGU DISETUJUI DITOLAK DICABUT }`), `adminNote` (`String?`), `createdAt`, `updatedAt`.

---

## 7. Penyimpanan File, Keamanan, & SEO

### 7.1 Arsitektur Storage Lokal (Siap VPS `output: "standalone"`)
Semua unggahan disimpan di direktori `STORAGE_ROOT` (default `./storage` di root proyek, dapat diatur via env saat di VPS agar aman di luar folder build `.next`):
- **Publik (`storage/public/...`):**
  - `products/`, `avatars/`, `qris/`, `banners/`
  - Disajikan melalui `GET /api/files/public/[...segments]` dengan sanitasi path traversal (`path.resolve` + prefix check) dan cache header. (Dipilih API route alih-alih menulis langsung ke `public/` karena Next.js `standalone` tidak melayani file baru yang diunggah saat runtime dari `.next/standalone/public` secara andal.)
- **Privat (`storage/private/...`):**
  - `seller-identities/<userId>/<uuid>.<ext>` (foto KTP/KTM)
  - `payment-proofs/<userId>/<uuid>.<ext>` (bukti transfer QRIS P2P & bukti bayar QR Jasa)
  - **Wajib disajikan hanya lewat `GET /api/files/private/[...segments]`** setelah validasi sesi JWT:
    - File `seller-identities/<uid>/*`: hanya boleh dibaca oleh `user.id === uid` atau `user.role === 'ADMIN'`.
    - File `payment-proofs/<uid>/*`: hanya boleh dibaca oleh pemilik pengunggah (`uid`), penjual terkait pada `P2PTransaction`, atau `ADMIN`.
    - Admin memiliki tombol **`Hapus Foto KTP Permanen`** di `/admin/penjual` setelah menyetujui penjual (`identityDocPath` diset `null` & file dihapus dari disk).

### 7.2 Keamanan & Proteksi Rute
- Password di-hash menggunakan `bcryptjs` (cost 10).
- Token sesi JWT (`HS256` via `jose`) disimpan dalam `HttpOnly; SameSite=Lax` cookie (`ml_session`), berisi `{ sub, role, isSeller }`, dan **selalu diverifikasi ulang ke DB pada aksi sensitif/admin** agar perubahan `isSeller`, `isActive`, atau `role` langsung berlaku.
- Validasi payload input memakai **Zod** di setiap Route Handler serta pembatasan upload tipe MIME gambar (`image/jpeg`, `image/png`, `image/webp`) + cek magic bytes / ukuran maks. `3 MB`.
- Rute `/admin/*` dan `/api/admin/*` dilindungi ganda: `middleware.ts` + pengecekan role `ADMIN` di Server Component layout/API.

### 7.3 SEO & Social Sharing (Migrasi Grup WA / IG)
- Halaman publik (`/`, `/linimasa`, `/barang/[slug]`, `/penjual/[id]`, `/sponsor`, `/panduan`) di-render server-side (SSR) oleh Next.js.
- `/barang/[slug]` menghasilkan `generateMetadata` Open Graph dinamis (judul, harga, area kos, gambar utama) agar tautan yang dibagikan ke grup WA *"Market Anak Unsri"* menampilkan pratinjau kaya, plus script **JSON-LD `Product`/`Offer`** dengan `availability` dinamis (`InStock` untuk `TERSEDIA`, `OutOfStock` untuk `TERJUAL`).
- `src/app/robots.ts` mengizinkan crawl halaman publik dan memblokir `/admin/`, `/chat/`, `/profil/`, `/barang-saya/`, `/transaksi-jasa/`, `/daftar-penjual/`, `/posting/baru`.
- `src/app/sitemap.ts` mengekspor halaman statis publik + daftar produk `TERSEDIA`.

---

## 8. Peta Lengkap Halaman & Rute (24 Desktop + 12 Mobile Responsif)

| Rute URL | Peran Akses | Keterangan Layar (Figma Ref) |
|---|---|---|
| `/` | Semua (Tamu+) | Beranda: Header + Search, Banner Rotasi Sponsor Lokal, Bar Filter Cepat + Modal/Bottom-Sheet 4 Kriteria (`Mobile 01b`), Strip `BOOST`, Grid Katalog (`2 col mobile` / `4 col desktop`) |
| `/linimasa` | Semua (Tamu+) | Linimasa Komunitas: Tab `Semua / Dijual / Dicari`, Filter Area & Kategori, Box Aksi Cepat, Feed 1 kolom (`maks. 680px`), sisipan kartu `SPONSOR LOKAL` setiap 5 item |
| `/barang/[slug]` | Semua (Tamu baca; Login aksi) | Detail Barang: Galeri 1–8 foto, Badge Status, Harga Monospasi, Deskripsi, Kartu Penjual + Lencana (tanpa no HP), Blok P2P + Modal Ajukan Beli (`COD` & `QRIS Penjual`), Sticky Action Bar, Tombol Bagikan & Lapor Spam |
| `/penjual/[id]` | Semua (Tamu+) | Profil Publik Penjual: Identitas publik, lencana terverifikasi, area COD, daftar produk aktif & terjual |
| `/login`, `/register`, `/lupa-password` | Tamu | Autentikasi masyarakat umum + aturan komunitas |
| `/daftar-penjual` | Pengguna Umum (Login) | Form 1 layar: Nama Tampilan, Area COD, Upload KTP/KTM privat (wajib), Upload QRIS pribadi (opsional), Status Review (`PENDING`/`APPROVED`/`REJECTED`) |
| `/posting/baru` | Login | Form Linimasa: Kasus 1 (`DICARI` aktif, `DIJUAL` terkunci → Pop-up Daftar Penjual); Kasus 2 (`DIJUAL` pilih 1 produk `TERSEDIA` dari `Barang Saya`) |
| `/chat`, `/chat/[roomId]` | Login (Peserta) | Inbox percakapan & Ruang Obrolan near-real-time (polling 2,5 detik), pita info barang, chip quick-reply, menu Lapor |
| `/profil` | Login | POV Pengguna Umum vs POV Penjual (dengan banner `N USER INGIN TRANSAKSI`) |
| `/profil/analitik` | Penjual (`isSeller`) | Dashboard Analitik Penjual: 4 KPI, Grafik tren 7/30 hari, Tabel performa per produk |
| `/profil/edit` | Login | Edit Profil, Domisili; bagian Upload/Update QRIS Pribadi hanya tampil untuk Penjual |
| `/profil/verifikasi` | Penjual (`isSeller`) | Pengajuan Lencana Penjual Terverifikasi (`Rp15.000` sekali bayar) + QR platform + upload bukti |
| `/barang-saya` | Penjual (`isSeller`) | Daftar barang penjual + Tab filter, banner transaksi P2P masuk (`Konfirmasi Terjual` / `Transaksi Batal`), toggle status `TERSEDIA`/`TERJUAL`, tombol `Boost`, `Edit`, `Hapus` |
| `/barang-saya/tambah`, `/barang-saya/[id]/edit` | Penjual (`isSeller`) | Form Katalog: multi-foto (kompresi <300 KB, maks. 8 foto), judul, kategori, harga, kondisi, area kos, deskripsi |
| `/barang-saya/[id]/promosi` | Penjual (`isSeller`) | Pengajuan Boost (`1w Rp5rb` / `1m Rp15rb` / `3m Rp40rb`) + QR platform + upload bukti |
| `/admin` | Admin | 4 Kartu KPI dibanding target Skenario Dasar + Antrean Prioritas Ringkas |
| `/admin/penjual` | Admin | Antrean Verifikasi KTP/KTM Penjual (pratinjau foto privat, Setujui, Tolak + alasan, Hapus Permanen Foto KTP, serta toggle Nonaktifkan/Aktifkan akun `isActive`) |
| `/admin/iklan` | Admin | Kelola Slot & Rotasi Sponsor Lokal (≥7 mitra), Input Manual Jalur WA, & Review Form Web |
| `/admin/pembayaran` | Admin | Verifikasi Bukti Transfer QR Jasa Platform (Boost, Iklan Sponsor, Lencana) + aktifkan layanan otomatis saat Disetujui |
| `/admin/moderasi` | Admin | Antrean Laporan Spam Produk, Linimasa, & Chat Room (`Hapus Postingan` / `Nonaktifkan Akun` / `Abaikan`) |
| `/admin/lencana` | Admin | Pengelolaan Lencana Penjual Terverifikasi (`Setujui` / `Tolak` / `Cabut Lencana` → `DICABUT` & `hasPaidBadge = false`) |

---

## 9. Rencana 4 Milestone & Keputusan Teknis Tambahan (*Builder Calls*)

### Pembagian 4 Milestone Pembangunan
- **Milestone 1 — Fondasi, Database, Auth & Katalog Inti:** Setup Next.js 15/App Router + Tailwind CSS v4 + Prisma MySQL + Seed data Indralaya, Storage API (publik & privat), Auth (`/login`, `/register`, `/lupa-password`), `/daftar-penjual` (KTP privat), komponen Neo-Brutalism inti, Beranda (`/`) dengan Filter 4 Kriteria & Modal/Bottom-Sheet Mobile, Detail Barang (`/barang/[slug]`), dan Modal Pembayaran P2P (`Ajukan Beli`).
- **Milestone 2 — Linimasa Komunitas & Chat Antar Pengguna:** Halaman `/linimasa` (feed `DIJUAL`/`DICARI`, filter, sisipan sponsor), `/posting/baru` (Kasus 1 & Kasus 2 lengkap dengan modal `"Tertarik Menjadi Penjual?"`), serta `/chat` dan `/chat/[roomId]` (mendukung chat `DIJUAL` dan `DICARI`, polling 2,5 detik, quick-reply, unread badge di header/bottom nav).
- **Milestone 3 — Kendali Pengguna, Penjual, Analitik & Lapor:** `/profil` (POV Umum vs Penjual + notifikasi transaksi P2P masuk), `/barang-saya`, `/barang-saya/tambah`, `/barang-saya/[id]/edit` (konfirmasi `TERJUAL`/`BATAL`, toggle status), `/profil/analitik` (Dashboard Analitik Penjual + grafik), `/penjual/[id]`, `/profil/edit`, fitur Lapor Spam modal (`PRODUCT`/`TIMELINE`/`CHAT_ROOM`), dan `/panduan`.
- **Milestone 4 — Monetisasi Opsi 1, Dashboard Admin, SEO & Verifikasi Akhir:** `config/pricing.ts`, `/barang-saya/[id]/promosi` (Boost), `/profil/verifikasi` (Lencana Rp15rb), `/sponsor` & `/sponsor/ajukan` (2 jalur + rotasi ≥7 mitra), `/transaksi-jasa`, seluruh `/admin/*` (`/admin`, `/admin/penjual`, `/admin/iklan`, `/admin/pembayaran`, `/admin/moderasi`, `/admin/lencana`), SEO (`robots.ts`, `sitemap.ts`, Open Graph & JSON-LD), plus uji tipe TypeScript, Vitest, dan verifikasi alur ujung-ke-ujung di browser (Desktop 1440px & Mobile 390px).

### Keputusan Teknis Tambahan (*Default / Builder's Call*)
Hal-hal implementasi yang ditetapkan langsung pada desain ini agar tidak menghambat pengerjaan (dapat diubah kapan saja):
1. **Koneksi MySQL Laragon Lokal (`DATABASE_URL`):** Default `mysql://root:@localhost:3306/marketlayo` (user `root`, password kosong sesuai standar Laragon).
2. **Fitur Lupa Kata Sandi Lokal (`/lupa-password`):** Karena belum memakai SMTP email berbayar di lokal, tautan reset token dihasilkan dan dicatat aman ke log server (plus banner info mode lokal saat `NODE_ENV !== 'production'`).
3. **Gambar QRIS Statis Platform & Nomor WA Admin:** Disediakan SVG/PNG QRIS Platform default untuk simulasi lokal beserta variabel `.env` (`ADMIN_WHATSAPP_NUMBER`, `PLATFORM_QRIS_IMAGE`) agar mudah diganti QR asli saat demo/VPS.
4. **Testing Framework:** Menggunakan **Vitest** untuk unit/integration test logika domain (validasi harga Opsi 1, otorisasi file privat, aturan state machine transaksi P2P, serta aturan posting Linimasa Kasus 1 & 2) + verifikasi build `next typegen`/`next build` & pemeriksaan UI via browser.

---

## 10. Spesifikasi Rinci Modul (`KF-01` s.d. `KF-12`), KPI Admin, & Aturan Konsistensi State

Bagian ini memastikan dokumen desain berdiri mandiri tanpa ketergantungan pada PDF maupun akses langsung ke Figma.

### 10.1 Ringkasan Kebutuhan Fungsional (`KF-01` s.d. `KF-12`)
- **KF-01 (Autentikasi & Daftar Penjual):** Registrasi & login masyarakat umum (wajib centang aturan komunitas); pendaftaran penjual terpisah (`/daftar-penjual`) wajib unggah KTP/KTM privat dan disetujui Admin sebelum izin posting `DIJUAL` aktif.
- **KF-02 (Posting Barang `DIJUAL`):** Formulir unggah multi-foto (kompresi <300 KB, 1–8 foto, mendukung 5–8 foto/produk), judul, kategori baku, harga, lokasi/area kos baku, kondisi, deskripsi, status awal otomatis `TERSEDIA`.
- **KF-03 (Beranda / Katalog):** Grid produk (2 kolom mobile, 4 kolom desktop), strip prioritas untuk produk berstatus `isPromoted = true` (`BOOST`), dan banner slot iklan sponsor lokal dengan rotasi merata antar mitra aktif.
- **KF-04 (Pencarian & Filter 4 Kriteria):** Pencarian kata kunci (`title`/`description`) + filter kategori, rentang harga (`minPrice`/`maxPrice`), area kos Indralaya, kondisi barang, serta pengurutan (`terbaru`, `termurah`, `terpromosi`). Jika hasil kosong, tampilkan pintasan buat postingan `DICARI`.
- **KF-05 (Detail Barang):** Galeri foto geser (hingga 8 foto) + overlay `TERJUAL` bila laku, blok harga monospasi & metadata, deskripsi lengkap, kartu penjual + lencana terverifikasi (tanpa no HP), blok P2P + modal Ajukan Beli (`COD` & `QR Penjual`), tombol Bagikan (Web Share / Copy Link), `Chat Penjual`, dan `Lapor Postingan`.
- **KF-06 (Linimasa Komunitas):** Feed kronologis terbaru (`Maks. 680px` desktop), tab `Semua | Dijual | Dicari`, filter Area & Kategori, tombol aksi cepat `+ Cari Barang` & `+ Jual Barang`, serta sisipan 1 kartu `SPONSOR LOKAL` setiap 5 item.
- **KF-07 (Chat Antar Pengguna):** Inbox percakapan (`/chat`) + Ruang chat (`/chat/[roomId]`) dengan *short-polling* 2,5 detik, peta konteks barang/`DICARI`, chip quick-reply (`Masih ada?`, `Bisa nego?`, `COD dekat kampus?`), tanda baca (`isRead`), menu `Lapor`, tanpa menampilkan nomor telepon.
- **KF-08 (Profil & `Barang Saya`):** POV terpisah Pengguna Umum vs Penjual; unggah QRIS pribadi penjual, `Barang Saya` (toggle `TERSEDIA` / `TERJUAL`, konfirmasi P2P masuk `Konfirmasi Terjual` / `Transaksi Batal`, tombol `Promosikan`, `Edit`, `Hapus`), dan Dashboard Analitik Penjual (`/profil/analitik`).
- **KF-09 (Moderasi & Admin):** Fitur `Lapor` (produk, linimasa, atau chat room), Dashboard Admin (`/admin`), verifikasi KTP/KTM (`/admin/penjual`), moderasi spam & status akun (`/admin/moderasi`), kelola iklan sponsor (`/admin/iklan`), verifikasi QR jasa (`/admin/pembayaran`), dan kelola lencana (`/admin/lencana`).
- **KF-10 (Monetisasi: Boost):** Pilih paket `1w` (Rp5rb) / `1m` (Rp15rb) / `3m` (Rp40rb) di `/barang-saya/[id]/promosi`, tampil QR platform, unggah bukti bayar privat, aktifkan flag `isPromoted` + `promotedUntil` otomatis saat Admin menyetujui di `/admin/pembayaran`.
- **KF-11 (Monetisasi: Slot Sponsor Lokal):** Halaman `/sponsor` menampilkan paket `1w` (Rp45rb) / `1m` (Rp150rb) / `3m` (Rp405rb), Opsi 1 (WA Admin -> Admin input manual `/admin/iklan`), dan Opsi 2 (Form `/sponsor/ajukan`, wajib login, pemohon memilih `placement`: `BERANDA | LINIMASA | KEDUANYA` pada tarif paket yang sama). Rotasi adil mendukung ≥7 mitra aktif.
- **KF-12 (QR Penjual & Lencana Penjual Terverifikasi):** Unggah & tampil QRIS pribadi penjual + pencatatan transaksi P2P non-escrow; pengajuan opsional Lencana Penjual Terverifikasi (`Rp15.000` sekali bayar permanen) di `/profil/verifikasi` yang diverifikasi Admin di `/admin/pembayaran` / `/admin/lencana`.

### 10.2 Definisi 4 Kartu KPI Dashboard Admin (`/admin`) & Target Skenario Dasar
Mengacu pada Neraca Revisi Skenario Dasar & layout Figma `09 — Dashboard Admin`:
1. **PENGGUNA AKTIF (`#C4B5FD`):** Jumlah `User` dengan `isActive = true` dibandingkan target Skenario Dasar Tahun 1 (**500 pengguna aktif**, tampilkan selisih `%` terhadap target).
2. **PENJUAL & POSTINGAN (`#88D498`):** Jumlah `User` dengan `isSeller = true && isActive = true` / jumlah `Product` berstatus `TERSEDIA` (sublabel pembanding target penjual aktif Skenario Dasar: `~100–181 penjual aktif`).
3. **MITRA SPONSOR AKTIF (`#FFA552`):** Jumlah `SponsorAd` dengan `status = AKTIF` dan `endAt > now()` dibandingkan target rotasi minimal (**≥7 mitra aktif** untuk rotasi merata Beranda & Linimasa).
4. **PENDAPATAN JASA BLN INI (`#FFD23F`):** Total nominal `ServicePayment` berstatus `DISETUJUI` pada bulan berjalan (plus rincian subtotal `Boost`, `Sponsor`, `Lencana`) dibandingkan target pendapatan kas Tahun 1 Skenario Dasar (**Rp6.750.000/tahun** ≈ **Rp562.500/bulan**).

### 10.3 Aturan Konsistensi State & Hak Akses Tambahan (*Builder Calls*)
1. **Chat pada Postingan `DICARI`:** Setiap pengguna yang sudah login (Umum maupun Penjual) dapat menekan tombol **`Tawarkan / Chat`** pada kartu `DICARI` di `/linimasa`. Sistem membuat/membuka `ChatRoom` dengan `roomKey = "dicari:<timelinePostId>:<buyerId>:<sellerId>"` (`buyerId` = pembuat `DICARI`, `sellerId` = pengguna yang merespons). Pita konteks ruang chat menampilkan badge `DICARI`, judul permintaan, dan estimasi anggaran.
2. **Toggle Status Produk & Pembatalan Transaksi Otomatis:** Penjual dapat mengubah status produk `TERSEDIA` ↔ `TERJUAL` di `/barang-saya`. Ketika produk diubah menjadi `TERJUAL` (baik lewat toggle manual maupun tombol `Konfirmasi Terjual`), semua `P2PTransaction` lain pada produk tersebut yang masih `MENUNGGU_COD` atau `MENUNGGU_KONFIRMASI` otomatis diset `DIBATALKAN`.
3. **Keterkaitan Status `Product` ↔ `TimelinePost` (`DIJUAL`):**
   - Saat `Product.status` menjadi `TERJUAL`, `TimelinePost` (`DIJUAL`) tertaut tetap terlihat namun menampilkan status `TERJUAL` secara dinamis dari `product.status` agar komunitas tahu barang sudah laku.
   - Saat `Product.status` menjadi `DIHAPUS` (oleh pemilik atau moderasi Admin), seluruh `TimelinePost` tertaut otomatis diset `status = DIHAPUS`.
   - Jika Admin menghapus sebuah `TimelinePost` (`DIJUAL`) lewat `/admin/moderasi`, hanya postingan linimasa tersebut yang diset `DIHAPUS` (`Product` tetap utuh kecuali yang dilaporkan adalah `Product`).
4. **Penonaktifan Akun (`User.isActive = false`):** Seluruh query publik (`Beranda`, `Linimasa`, `Detail Barang`, `Profil Publik Penjual`) wajib memfilter `user.isActive = true`. Sesi JWT memeriksa `user.isActive` di DB dan langsung menolak mutasi jika akun dinonaktifkan Admin.
5. **Pencabutan Lencana (`DICABUT`):** Di `/admin/lencana`, Admin dapat mencabut lencana penjual aktif (`BadgeApplication.status = DICABUT` dan `SellerProfile.hasPaidBadge = false`).
