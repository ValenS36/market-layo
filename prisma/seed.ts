import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import fs from "node:fs/promises";
import path from "node:path";
import { CATEGORIES_MASTER, LOCATIONS_MASTER } from "../src/config/master-data";
import { BOOST_PACKAGES, SPONSOR_PACKAGES, BADGE_PACKAGE } from "../src/config/pricing";

const prisma = new PrismaClient();

// Minimal 1x1 PNG bytes so private file inspection validates as a real PNG image
const SAMPLE_PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAIAAAAmkwkpAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAPUlEQVR4nGNgYGBg+P//PwMDA8N/BgYGBgaG////M/z//5/h////DP///2f4//8/w////xn+//8PAN8pF4N7J5aNAAAAAElFTkSuQmCC";

async function ensurePrivateSample(relPath: string) {
  const root = path.resolve(process.cwd(), process.env.STORAGE_ROOT || "./storage");
  const fullPath = path.resolve(root, "private", relPath);
  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.writeFile(fullPath, Buffer.from(SAMPLE_PNG_BASE64, "base64"));
}

async function main() {
  for (const cat of CATEGORIES_MASTER) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, sortOrder: cat.sortOrder },
      create: { id: cat.id, name: cat.name, slug: cat.slug, sortOrder: cat.sortOrder },
    });
  }

  for (const loc of LOCATIONS_MASTER) {
    await prisma.location.upsert({
      where: { slug: loc.slug },
      update: { name: loc.name, sortOrder: loc.sortOrder },
      create: { id: loc.id, name: loc.name, slug: loc.slug, sortOrder: loc.sortOrder },
    });
  }

  const demoPasswordHash = await bcrypt.hash("MarketLayo2026!", 10);
  const now = new Date();
  const future30 = new Date(now.getTime() + 30 * 86400000);
  const hoursAgo = (h: number) => new Date(now.getTime() - h * 3600000);

  // 1. Admin Account
  const admin = await prisma.user.upsert({
    where: { email: "admin@marketlayo.id" },
    update: {
      role: "ADMIN",
      isActive: true,
      passwordHash: demoPasswordHash,
      phoneNumber: "0812-7100-0001",
    },
    create: {
      id: "user_admin_1",
      fullName: "Admin MarketLayo",
      email: "admin@marketlayo.id",
      phoneNumber: "0812-7100-0001",
      passwordHash: demoPasswordHash,
      role: "ADMIN",
      isSeller: true,
      isActive: true,
      defaultLocationId: "loc_timbangan",
    },
  });

  // 2. Approved Sellers (6 realistic Indralaya sellers)
  const raka = await prisma.user.upsert({
    where: { email: "raka@unsri.ac.id" },
    update: {
      isSeller: true,
      isActive: true,
      passwordHash: demoPasswordHash,
      phoneNumber: "0813-7321-4401",
    },
    create: {
      id: "user_seller_raka",
      fullName: "Raka Pratama",
      email: "raka@unsri.ac.id",
      phoneNumber: "0813-7321-4401",
      passwordHash: demoPasswordHash,
      role: "USER",
      isSeller: true,
      isActive: true,
      defaultLocationId: "loc_gang_lampung",
    },
  });

  await ensurePrivateSample("seller-identities/user_seller_raka/ktm-raka.png");
  await prisma.sellerProfile.upsert({
    where: { userId: raka.id },
    update: {
      verificationStatus: "APPROVED",
      hasPaidBadge: true,
      qrisImageUrl: "/images/seed/seller-qris.svg",
    },
    create: {
      id: "sp_raka",
      userId: raka.id,
      displayName: "Raka Pratama",
      codAreaNote: "Gang Lampung & Gerbang Utama UNSRI",
      identityDocPath: "seller-identities/user_seller_raka/ktm-raka.png",
      verificationStatus: "APPROVED",
      qrisImageUrl: "/images/seed/seller-qris.svg",
      hasPaidBadge: true,
      badgeGrantedAt: new Date("2026-11-20T08:00:00Z"),
      verifiedById: admin.id,
      verifiedAt: new Date("2026-11-18T08:00:00Z"),
    },
  });

  const siti = await prisma.user.upsert({
    where: { email: "siti@unsri.ac.id" },
    update: {
      isSeller: true,
      isActive: true,
      passwordHash: demoPasswordHash,
      phoneNumber: "0821-8112-3302",
    },
    create: {
      id: "user_seller_siti",
      fullName: "Siti Rahma",
      email: "siti@unsri.ac.id",
      phoneNumber: "0821-8112-3302",
      passwordHash: demoPasswordHash,
      role: "USER",
      isSeller: true,
      isActive: true,
      defaultLocationId: "loc_timbangan",
    },
  });

  await ensurePrivateSample("seller-identities/user_seller_siti/ktm-siti.png");
  const sitiProfile = await prisma.sellerProfile.upsert({
    where: { userId: siti.id },
    update: { verificationStatus: "APPROVED" },
    create: {
      id: "sp_siti",
      userId: siti.id,
      displayName: "Lapak Kos Siti",
      codAreaNote: "Simpang Timbangan & Fasilkom UNSRI",
      identityDocPath: "seller-identities/user_seller_siti/ktm-siti.png",
      verificationStatus: "APPROVED",
      qrisImageUrl: "/images/seed/seller-qris.svg",
      hasPaidBadge: false,
      verifiedById: admin.id,
      verifiedAt: new Date("2026-11-22T09:00:00Z"),
    },
  });

  const extraApprovedSellers = [
    {
      id: "user_seller_dimas",
      spId: "sp_dimas",
      fullName: "Dimas Arya",
      email: "dimas@unsri.ac.id",
      locationId: "loc_indralaya_indah",
      displayName: "Dimas Tech & Kos",
      codAreaNote: "Indralaya Indah & Depan Fasilkom UNSRI",
      hasPaidBadge: true,
    },
    {
      id: "user_seller_nadia",
      spId: "sp_nadia",
      fullName: "Nadia Putri",
      email: "nadia@unsri.ac.id",
      locationId: "loc_palem_raya",
      displayName: "Nadia Preloved Layo",
      codAreaNote: "Palem Raya & Simpang Timbangan",
      hasPaidBadge: true,
    },
    {
      id: "user_seller_fajar",
      spId: "sp_fajar",
      fullName: "Fajar Hidayat",
      email: "fajar@unsri.ac.id",
      locationId: "loc_gang_buntu",
      displayName: "Fajar Kosan Gang Buntu",
      codAreaNote: "Gang Buntu & Masjid Al-Anhar",
      hasPaidBadge: false,
    },
    {
      id: "user_seller_aulia",
      spId: "sp_aulia",
      fullName: "Aulia Rahman",
      email: "aulia@unsri.ac.id",
      locationId: "loc_indralaya_utara",
      displayName: "Aulia Musik & Buku",
      codAreaNote: "Indralaya Utara & Gerbang Utama UNSRI",
      hasPaidBadge: true,
    },
  ];

  const sellerMap: Record<string, { id: string }> = {
    raka,
    siti,
  };

  for (const s of extraApprovedSellers) {
    const u = await prisma.user.upsert({
      where: { email: s.email },
      update: { isSeller: true, isActive: true, passwordHash: demoPasswordHash },
      create: {
        id: s.id,
        fullName: s.fullName,
        email: s.email,
        passwordHash: demoPasswordHash,
        role: "USER",
        isSeller: true,
        isActive: true,
        defaultLocationId: s.locationId,
      },
    });
    const key = s.fullName.split(" ")[0].toLowerCase();
    sellerMap[key] = u;
    await ensurePrivateSample(`seller-identities/${u.id}/ktm.png`);
    await prisma.sellerProfile.upsert({
      where: { userId: u.id },
      update: {
        verificationStatus: "APPROVED",
        hasPaidBadge: s.hasPaidBadge,
        qrisImageUrl: "/images/seed/seller-qris.svg",
      },
      create: {
        id: s.spId,
        userId: u.id,
        displayName: s.displayName,
        codAreaNote: s.codAreaNote,
        identityDocPath: `seller-identities/${u.id}/ktm.png`,
        verificationStatus: "APPROVED",
        qrisImageUrl: "/images/seed/seller-qris.svg",
        hasPaidBadge: s.hasPaidBadge,
        badgeGrantedAt: s.hasPaidBadge ? hoursAgo(120) : null,
        verifiedById: admin.id,
        verifiedAt: hoursAgo(140),
      },
    });
  }

  // 3. General Community Users (5 active accounts)
  const budi = await prisma.user.upsert({
    where: { email: "budi@unsri.ac.id" },
    update: {
      isSeller: false,
      isActive: true,
      passwordHash: demoPasswordHash,
      phoneNumber: "0852-6890-1122",
    },
    create: {
      id: "user_general_budi",
      fullName: "Budi Santoso",
      email: "budi@unsri.ac.id",
      phoneNumber: "0852-6890-1122",
      passwordHash: demoPasswordHash,
      role: "USER",
      isSeller: false,
      isActive: true,
      defaultLocationId: "loc_palem_raya",
    },
  });

  const extraGeneralUsers = [
    { id: "user_general_rina", fullName: "Rina Oktaviani", email: "rina@unsri.ac.id", locationId: "loc_timbangan" },
    { id: "user_general_hendra", fullName: "Hendra Wijaya", email: "hendra@unsri.ac.id", locationId: "loc_bukit_lama" },
    { id: "user_general_tasya", fullName: "Tasya Salsabila", email: "tasya@unsri.ac.id", locationId: "loc_gang_lampung" },
    { id: "user_general_bagas", fullName: "Bagas Pratama", email: "bagas@unsri.ac.id", locationId: "loc_gerbang_unsri" },
  ];

  const generalMap: Record<string, { id: string }> = { budi };
  for (const g of extraGeneralUsers) {
    const u = await prisma.user.upsert({
      where: { email: g.email },
      update: { isSeller: false, isActive: true, passwordHash: demoPasswordHash },
      create: {
        id: g.id,
        fullName: g.fullName,
        email: g.email,
        passwordHash: demoPasswordHash,
        role: "USER",
        isSeller: false,
        isActive: true,
        defaultLocationId: g.locationId,
      },
    });
    generalMap[g.fullName.split(" ")[0].toLowerCase()] = u;
  }

  // 4. Pending Seller Applicants (for Admin Queue)
  const dewi = await prisma.user.upsert({
    where: { email: "dewi@unsri.ac.id" },
    update: { isSeller: false, isActive: true, passwordHash: demoPasswordHash },
    create: {
      id: "user_pending_dewi",
      fullName: "Dewi Lestari",
      email: "dewi@unsri.ac.id",
      passwordHash: demoPasswordHash,
      role: "USER",
      isSeller: false,
      isActive: true,
      defaultLocationId: "loc_bukit_lama",
    },
  });

  await ensurePrivateSample("seller-identities/user_pending_dewi/ktm-dewi.png");
  await prisma.sellerProfile.upsert({
    where: { userId: dewi.id },
    update: {},
    create: {
      id: "sp_dewi",
      userId: dewi.id,
      displayName: "Dewi Pre-Loved",
      codAreaNote: "Bukit Lama KM 32 & Masjid Al-Anhar",
      identityDocPath: "seller-identities/user_pending_dewi/ktm-dewi.png",
      verificationStatus: "PENDING",
    },
  });

  const kevin = await prisma.user.upsert({
    where: { email: "kevin@unsri.ac.id" },
    update: { isSeller: false, isActive: true, passwordHash: demoPasswordHash },
    create: {
      id: "user_pending_kevin",
      fullName: "Kevin Mahendra",
      email: "kevin@unsri.ac.id",
      passwordHash: demoPasswordHash,
      role: "USER",
      isSeller: false,
      isActive: true,
      defaultLocationId: "loc_timbangan",
    },
  });

  await ensurePrivateSample("seller-identities/user_pending_kevin/ktm-kevin.png");
  await prisma.sellerProfile.upsert({
    where: { userId: kevin.id },
    update: {},
    create: {
      id: "sp_kevin",
      userId: kevin.id,
      displayName: "Lapak Kevin Teknik",
      codAreaNote: "Timbangan KM 32 & Fakultas Teknik",
      identityDocPath: "seller-identities/user_pending_kevin/ktm-kevin.png",
      verificationStatus: "PENDING",
    },
  });

  // 5. 16 Realistic Marketplace Products across 7 Categories & 8 Locations
  const seedProducts = [
    {
      id: "prod_kasur_inoac",
      userId: raka.id,
      title: "Kasur Busa Inoac 120x200 + 2 Bantal",
      slug: "kasur-busa-inoac-120x200-raka1",
      description:
        "Kasur busa merk Inoac asli ukuran 120x200 cm ketebalan 15 cm, pemakaian 1 tahun (pindah kos).\nKondisi 90% mulus, busa padat anti kempes, bonus 2 bantal + sprei kotak baru dicuci. Bisa jemput di Gang Lampung atau diantar motor ke Gerbang Utama UNSRI.",
      price: 320000,
      categoryId: "cat_perabotan",
      locationId: "loc_gang_lampung",
      condition: "BEKAS_90" as const,
      status: "TERSEDIA" as const,
      isPromoted: true,
      promotedUntil: future30,
      viewCount: 142,
      images: ["/images/seed/kasur-1.jpg", "/images/seed/kasur-2.jpg"],
    },
    {
      id: "prod_laptop_x280",
      userId: raka.id,
      title: "ThinkPad X280 Core i5 Gen 8 RAM 8GB SSD 256GB",
      slug: "thinkpad-x280-i5-8gb-ssd256-raka2",
      description:
        "Laptop andalan anak Fasilkom buat ngoding & skripsi. Baterai tahan 4 jam, keyboard empuk, charger Type-C original. Minus pemakaian wajar di sudut bodi.",
      price: 2650000,
      categoryId: "cat_elektronik",
      locationId: "loc_gerbang_unsri",
      condition: "BEKAS_80" as const,
      status: "TERSEDIA" as const,
      isPromoted: true,
      promotedUntil: future30,
      viewCount: 210,
      images: ["/images/seed/laptop-1.jpg", "/images/seed/laptop-2.jpg"],
    },
    {
      id: "prod_monitor_ips",
      userId: sellerMap.dimas.id,
      title: "Monitor LG IPS 24 Inch Full HD 75Hz + Kabel HDMI",
      slug: "monitor-lg-ips-24-inch-dimas1",
      description:
        "Monitor IPS bening tanpa dead pixel, cocok untuk dual-screen ngoding atau desain tugas akhir. Kotak asli masih tersimpan rapi, siap cek langsung di kos Indralaya Indah.",
      price: 1150000,
      categoryId: "cat_elektronik",
      locationId: "loc_indralaya_indah",
      condition: "BEKAS_90" as const,
      status: "TERSEDIA" as const,
      isPromoted: true,
      promotedUntil: future30,
      viewCount: 128,
      images: ["/images/seed/monitor.jpg"],
    },
    {
      id: "prod_gitar_akustik",
      userId: sellerMap.aulia.id,
      title: "Gitar Akustik Yamaha F310 Original + Softcase",
      slug: "gitar-akustik-yamaha-f310-aulia1",
      description:
        "Suara nyaring empuk, senar baru diganti Elixir. Sangat cocok untuk menemani malam di kosan atau UKM musik kampus. Bonus capo dan 2 pick.",
      price: 780000,
      categoryId: "cat_lainnya",
      locationId: "loc_indralaya_utara",
      condition: "BEKAS_90" as const,
      status: "TERSEDIA" as const,
      isPromoted: true,
      promotedUntil: future30,
      viewCount: 119,
      images: ["/images/seed/gitar.jpg"],
    },
    {
      id: "prod_rice_cooker",
      userId: siti.id,
      title: "Miyako Magic Com 1.8L Panci Anti Lengket",
      slug: "miyako-magic-com-18l-siti1",
      description:
        "Rice cooker kosan ukuran 1.8L cocok untuk 2-4 orang. Panci masih mulus tidak terkelupas, fungsi cook & warm normal. COD sekitar Simpang Timbangan.",
      price: 135000,
      categoryId: "cat_masak",
      locationId: "loc_timbangan",
      condition: "BEKAS_90" as const,
      status: "TERSEDIA" as const,
      isPromoted: false,
      promotedUntil: null,
      viewCount: 68,
      images: ["/images/seed/ricecooker.jpg"],
    },
    {
      id: "prod_meja_belajar",
      userId: raka.id,
      title: "Meja Belajar Lipat Kayu Kokoh + Rak Mini",
      slug: "meja-belajar-lipat-kayu-raka3",
      description:
        "Meja belajar kayu jati belanda ukuran lebar 80cm, kaki besi lipat kokoh tidak goyang. Cocok buat taruh laptop + monitor tambahan.",
      price: 110000,
      categoryId: "cat_perabotan",
      locationId: "loc_gang_lampung",
      condition: "BEKAS_90" as const,
      status: "TERSEDIA" as const,
      isPromoted: false,
      promotedUntil: null,
      viewCount: 54,
      images: ["/images/seed/meja.jpg"],
    },
    {
      id: "prod_paket_buku",
      userId: siti.id,
      title: "Paket 3 Buku Kuliah Basis Data, RKP & Algoritma",
      slug: "paket-buku-kuliah-fasilkom-siti2",
      description:
        "Buku referensi wajib semester 3–5 Fasilkom. Tidak ada halaman sobek, hanya sedikit stabilo rapi di bab awal.",
      price: 85000,
      categoryId: "cat_buku",
      locationId: "loc_palem_raya",
      condition: "BEKAS_80" as const,
      status: "TERSEDIA" as const,
      isPromoted: false,
      promotedUntil: null,
      viewCount: 39,
      images: ["/images/seed/buku.jpg"],
    },
    {
      id: "prod_kipas_kos",
      userId: sellerMap.fajar.id,
      title: "Kipas Angin Berdiri Cosmos 16 Inch Tidak Berisik",
      slug: "kipas-angin-cosmos-16-inch-fajar1",
      description:
        "Putaran kencang 3 kecepatan, swing kiri kanan lancar, sangat adem untuk kamar kos Indralaya yang panas siang hari.",
      price: 145000,
      categoryId: "cat_elektronik",
      locationId: "loc_gang_buntu",
      condition: "BEKAS_90" as const,
      status: "TERSEDIA" as const,
      isPromoted: false,
      promotedUntil: null,
      viewCount: 74,
      images: ["/images/seed/kipas.jpg"],
    },
    {
      id: "prod_lemari_kos",
      userId: sellerMap.nadia.id,
      title: "Lemari Pakaian 4 Susun Kokoh + Kunci Laci Atas",
      slug: "lemari-pakaian-4-susun-nadia1",
      description:
        "Muat banyak baju kuliah & selimut, tidak berjamur, bersih dan siap angkut. Lokasi Palem Raya, bisa dibantu angkut ke motor.",
      price: 240000,
      categoryId: "cat_perabotan",
      locationId: "loc_palem_raya",
      condition: "BEKAS_90" as const,
      status: "TERSEDIA" as const,
      isPromoted: false,
      promotedUntil: null,
      viewCount: 82,
      images: ["/images/seed/lemari.jpg"],
    },
    {
      id: "prod_kompor_kos",
      userId: sellerMap.fajar.id,
      title: "Kompor Portable + Wajan Anti Lengket Hemat Gas",
      slug: "kompor-portable-plus-wajan-fajar2",
      description:
        "Praktis banget buat masak mie, telur, atau tumisan di kosan tanpa makan tempat. Pemantik langsung nyala sekali klik.",
      price: 120000,
      categoryId: "cat_masak",
      locationId: "loc_gang_buntu",
      condition: "BEKAS_80" as const,
      status: "TERSEDIA" as const,
      isPromoted: false,
      promotedUntil: null,
      viewCount: 47,
      images: ["/images/seed/kompor.jpg"],
    },
    {
      id: "prod_helm_ink",
      userId: sellerMap.dimas.id,
      title: "Helm Half-Face Matte Black Visor Bening SNI",
      slug: "helm-half-face-matte-black-dimas2",
      description:
        "Busa dalam baru dicuci wangi, visor minim baret, aman buat PP Palembang–Indralaya. Ukuran L.",
      price: 165000,
      categoryId: "cat_kendaraan",
      locationId: "loc_bukit_lama",
      condition: "BEKAS_90" as const,
      status: "TERSEDIA" as const,
      isPromoted: false,
      promotedUntil: null,
      viewCount: 61,
      images: ["/images/seed/helm.jpg"],
    },
    {
      id: "prod_sepatu_lari",
      userId: sellerMap.nadia.id,
      title: "Sepatu Sneakers Lari Putih Navy Ukuran 41 Mulus",
      slug: "sepatu-sneakers-lari-41-nadia2",
      description:
        "Dipakai baru 4 kali jalan pagi area danau UNSRI, sol masih tebal 95% bersih seperti baru. Alasan jual kebesaran.",
      price: 195000,
      categoryId: "cat_pakaian",
      locationId: "loc_timbangan",
      condition: "BEKAS_90" as const,
      status: "TERSEDIA" as const,
      isPromoted: false,
      promotedUntil: null,
      viewCount: 88,
      images: ["/images/seed/sepatu.jpg"],
    },
    {
      id: "prod_printer_infus",
      userId: sellerMap.dimas.id,
      title: "Printer Epson L3110 EcoTank Cetak Tugas & Skripsi",
      slug: "printer-epson-l3110-ecotank-dimas3",
      description:
        "Nozzle check 100% penuh tidak putus, tinta hitam + warna masih 70%, siap print bab skripsi & scan KTP/KTM.",
      price: 1250000,
      categoryId: "cat_elektronik",
      locationId: "loc_indralaya_indah",
      condition: "BEKAS_80" as const,
      status: "TERSEDIA" as const,
      isPromoted: false,
      promotedUntil: null,
      viewCount: 112,
      images: ["/images/seed/printer.jpg"],
    },
    {
      id: "prod_buku_toefl",
      userId: sellerMap.aulia.id,
      title: "Modul SULIET & TOEFL UNSRI Lengkap + Latihan Soal",
      slug: "modul-suliet-toefl-unsri-aulia2",
      description:
        "Kumpulan soal latihan SULIET lengkap dengan pembahasan listening dan structure untuk syarat wisuda UNSRI.",
      price: 55000,
      categoryId: "cat_buku",
      locationId: "loc_gerbang_unsri",
      condition: "BEKAS_90" as const,
      status: "TERSEDIA" as const,
      isPromoted: false,
      promotedUntil: null,
      viewCount: 64,
      images: ["/images/seed/buku.jpg"],
    },
    {
      id: "prod_sepeda_lipat",
      userId: raka.id,
      title: "Sepeda Lipat 20 Inch Siap Gowes ke Kampus",
      slug: "sepeda-lipat-20-inch-kampus-raka4",
      description:
        "Ban masih tebal, rem pakem, bisa dilipat masuk bagasi mobil/sudut kamar kos. Sudah terjual minggu lalu ke mahasiswa Teknik.",
      price: 850000,
      categoryId: "cat_kendaraan",
      locationId: "loc_indralaya_indah",
      condition: "BEKAS_80" as const,
      status: "TERJUAL" as const,
      isPromoted: false,
      promotedUntil: null,
      viewCount: 195,
      images: ["/images/seed/sepeda.jpg"],
    },
    {
      id: "prod_kasur_single_sold",
      userId: siti.id,
      title: "Kasur Busa Lipat 90x190 Praktis Anak Kos",
      slug: "kasur-lipat-praktis-kos-siti3",
      description:
        "Mudah disimpan saat tidak dipakai, sudah terjual ke mahasiswa baru FKIP di Timbangan.",
      price: 180000,
      categoryId: "cat_perabotan",
      locationId: "loc_timbangan",
      condition: "BEKAS_80" as const,
      status: "TERJUAL" as const,
      isPromoted: false,
      promotedUntil: null,
      viewCount: 93,
      images: ["/images/seed/kasur-2.jpg"],
    },
  ];

  for (const p of seedProducts) {
    const existing = await prisma.product.findUnique({ where: { id: p.id } });
    if (!existing) {
      await prisma.product.create({
        data: {
          id: p.id,
          userId: p.userId,
          title: p.title,
          slug: p.slug,
          description: p.description,
          price: p.price,
          categoryId: p.categoryId,
          locationId: p.locationId,
          condition: p.condition,
          status: p.status,
          isPromoted: p.isPromoted,
          promotedUntil: p.promotedUntil,
          viewCount: p.viewCount,
          images: {
            create: p.images.map((url, idx) => ({ imageUrl: url, sortOrder: idx })),
          },
        },
      });
    } else {
      const currentImages = await prisma.productImage.findMany({
        where: { productId: p.id },
        orderBy: { sortOrder: "asc" },
      });
      const onlyLegacySeedSvgs =
        currentImages.length === 0 ||
        currentImages.every(
          (img) => img.imageUrl.startsWith("/images/seed/") && img.imageUrl.endsWith(".svg")
        );
      if (onlyLegacySeedSvgs) {
        await prisma.$transaction([
          prisma.productImage.deleteMany({ where: { productId: p.id } }),
          prisma.productImage.createMany({
            data: p.images.map((url, idx) => ({
              productId: p.id,
              imageUrl: url,
              sortOrder: idx,
            })),
          }),
        ]);
      }
    }
  }

  // 6. Daily Analytics Views for Raka
  for (let d = 0; d < 7; d++) {
    const date = new Date(now.getTime() - d * 86400000).toISOString().slice(0, 10);
    for (let v = 0; v < (d % 3) + 2; v++) {
      await prisma.productView.upsert({
        where: {
          productId_viewerKey_viewedDate: {
            productId: "prod_kasur_inoac",
            viewerKey: `seed_viewer_${d}_${v}`,
            viewedDate: date,
          },
        },
        update: {},
        create: {
          productId: "prod_kasur_inoac",
          viewerKey: `seed_viewer_${d}_${v}`,
          viewedDate: date,
        },
      });
    }
  }

  // 7. 12 Rich Timeline Posts (Mix of DIJUAL & DICARI, including Facebook Background Colors)
  const timelineSeeds = [
    {
      id: "tl_dijual_kasur",
      userId: raka.id,
      postType: "DIJUAL" as const,
      productId: "prod_kasur_inoac",
      title: "Kasur Busa Inoac 120x200 + 2 Bantal",
      description:
        "Mau pindahan kos akhir bulan! Kasur Inoac empuk 15cm bonus 2 bantal + sprei bersih. Minat langsung chat ya, harga mahasiswa!",
      budgetEstimate: null,
      backgroundStyle: null,
      shareCount: 4,
      categoryId: "cat_perabotan",
      locationId: "loc_gang_lampung",
      createdAt: hoursAgo(2),
    },
    {
      id: "tl_dicari_kipas",
      userId: budi.id,
      postType: "DICARI" as const,
      productId: null,
      title: "Dicari Kipas Angin Berdiri / Meja Kosan Normal",
      description:
        "Butuh kipas angin bekas yang masih dingin dan tidak berisik untuk kos di Palem Raya. Budget 100rb–150rb, bisa COD sore ini!",
      budgetEstimate: 150000,
      backgroundStyle: "royal-ocean",
      shareCount: 3,
      categoryId: "cat_elektronik",
      locationId: "loc_palem_raya",
      createdAt: hoursAgo(4),
    },
    {
      id: "tl_dijual_monitor",
      userId: sellerMap.dimas.id,
      postType: "DIJUAL" as const,
      productId: "prod_monitor_ips",
      title: "Monitor LG IPS 24 Inch Full HD 75Hz + Kabel HDMI",
      description:
        "Layar IPS super jernih buat ngerjain proyek, desain Figma, atau main game santai di kosan. Bisa tes sepuasnya pas COD Indralaya Indah!",
      budgetEstimate: null,
      backgroundStyle: "midnight-ink",
      shareCount: 6,
      categoryId: "cat_elektronik",
      locationId: "loc_indralaya_indah",
      createdAt: hoursAgo(6),
    },
    {
      id: "tl_dicari_sepeda",
      userId: generalMap.rina.id,
      postType: "DICARI" as const,
      productId: null,
      title: "Dicari Sepeda Kuliah / Sepeda Lipat Area Timbangan",
      description:
        "Ada yang mau jual sepeda bekas untuk bolak-balik kos Timbangan ke fakultas? Rem aman dan ban bagus, siap jemput hari ini.",
      budgetEstimate: 750000,
      backgroundStyle: "vivid-purple",
      shareCount: 2,
      categoryId: "cat_kendaraan",
      locationId: "loc_timbangan",
      createdAt: hoursAgo(9),
    },
    {
      id: "tl_dijual_gitar",
      userId: sellerMap.aulia.id,
      postType: "DIJUAL" as const,
      productId: "prod_gitar_akustik",
      title: "Gitar Akustik Yamaha F310 Original + Softcase",
      description:
        "Bonus capo + pick, suara empuk siap genjreng sore di kos Indralaya Utara. Silakan cek detail & ajukan COD.",
      budgetEstimate: null,
      backgroundStyle: null,
      shareCount: 5,
      categoryId: "cat_lainnya",
      locationId: "loc_indralaya_utara",
      createdAt: hoursAgo(14),
    },
    {
      id: "tl_dicari_buku_statistika",
      userId: generalMap.tasya.id,
      postType: "DICARI" as const,
      productId: null,
      title: "Dicari Buku Metode Statistika / Kalkulus Edisi Baru",
      description:
        "Lagi cari buku bekas Statistika Dasar atau Kalkulus Purcell untuk semester ini. Kalau ada yang sudah selesai matkulnya boleh tawarkan ya kak!",
      budgetEstimate: 90000,
      backgroundStyle: "sunset-glow",
      shareCount: 2,
      categoryId: "cat_buku",
      locationId: "loc_gang_lampung",
      createdAt: hoursAgo(18),
    },
    {
      id: "tl_dijual_lemari",
      userId: sellerMap.nadia.id,
      postType: "DIJUAL" as const,
      productId: "prod_lemari_kos",
      title: "Lemari Pakaian 4 Susun Kokoh + Kunci Laci Atas",
      description:
        "Edisi pindahan yudisium! Lemari bersih muat banyak baju, laci atas ada kunci aman untuk dokumen kuliah.",
      budgetEstimate: null,
      backgroundStyle: "emerald-fresh",
      shareCount: 3,
      categoryId: "cat_perabotan",
      locationId: "loc_palem_raya",
      createdAt: hoursAgo(23),
    },
    {
      id: "tl_dicari_helm_fullface",
      userId: generalMap.hendra.id,
      postType: "DICARI" as const,
      productId: null,
      title: "Dicari Helm SNI Bersih Ukuran M/L (COD Bukit Lama)",
      description:
        "Butuh helm cadangan untuk boncengan teman kuliah. Yang busanya masih tebal dan visor tidak buram malam hari.",
      budgetEstimate: 180000,
      backgroundStyle: null,
      shareCount: 1,
      categoryId: "cat_kendaraan",
      locationId: "loc_bukit_lama",
      createdAt: hoursAgo(27),
    },
    {
      id: "tl_dijual_rice_cooker",
      userId: siti.id,
      postType: "DIJUAL" as const,
      productId: "prod_rice_cooker",
      title: "Miyako Magic Com 1.8L Panci Anti Lengket",
      description:
        "Masak nasi pulen dan hemat listrik anak kos! Panci belum terkelupas, siap COD Simpang Timbangan atau Fasilkom.",
      budgetEstimate: null,
      backgroundStyle: null,
      shareCount: 2,
      categoryId: "cat_masak",
      locationId: "loc_timbangan",
      createdAt: hoursAgo(32),
    },
    {
      id: "tl_dicari_meja_lesehan",
      userId: generalMap.bagas.id,
      postType: "DICARI" as const,
      productId: null,
      title: "Dicari Meja Belajar Kayu / Meja Laptop Lebar Min 70cm",
      description:
        "Cari meja belajar kokoh bukan bahan partikel rapuh. Siap jemput area Gerbang Utama UNSRI atau Gang Lampung.",
      budgetEstimate: 130000,
      backgroundStyle: "blue-magenta",
      shareCount: 4,
      categoryId: "cat_perabotan",
      locationId: "loc_gerbang_unsri",
      createdAt: hoursAgo(38),
    },
    {
      id: "tl_dijual_printer",
      userId: sellerMap.dimas.id,
      postType: "DIJUAL" as const,
      productId: "prod_printer_infus",
      title: "Printer Epson L3110 EcoTank Cetak Tugas & Skripsi",
      description:
        "Solusi hemat buat yang lagi kejar revisi skripsi tanpa antre di fotokopian. Hasil cetak tajam & tinta awet.",
      budgetEstimate: null,
      backgroundStyle: null,
      shareCount: 5,
      categoryId: "cat_elektronik",
      locationId: "loc_indralaya_indah",
      createdAt: hoursAgo(44),
    },
    {
      id: "tl_dicari_dispenser",
      userId: budi.id,
      postType: "DICARI" as const,
      productId: null,
      title: "Dicari Dispenser Galon Bawah / Meja Kecil Kosan",
      description:
        "Ada yang mau oper dispenser air panas-normal kondisi bersih? Wilayah Indralaya bisa langsung chat.",
      budgetEstimate: 220000,
      backgroundStyle: "cosmic-indigo",
      shareCount: 1,
      categoryId: "cat_lainnya",
      locationId: "loc_palem_raya",
      createdAt: hoursAgo(50),
    },
  ];

  for (const post of timelineSeeds) {
    await prisma.timelinePost.upsert({
      where: { id: post.id },
      update: {
        backgroundStyle: post.backgroundStyle,
        shareCount: post.shareCount,
      },
      create: {
        id: post.id,
        userId: post.userId,
        postType: post.postType,
        productId: post.productId,
        title: post.title,
        description: post.description,
        budgetEstimate: post.budgetEstimate,
        backgroundStyle: post.backgroundStyle,
        shareCount: post.shareCount,
        categoryId: post.categoryId,
        locationId: post.locationId,
        status: "AKTIF",
        createdAt: post.createdAt,
      },
    });
  }

  // 8. Seed Realistic Likes & Multi-User Discussion Comments on Timeline
  const likePairs: Array<[string, string]> = [
    ["tl_dijual_kasur", budi.id],
    ["tl_dijual_kasur", generalMap.rina.id],
    ["tl_dijual_kasur", generalMap.tasya.id],
    ["tl_dijual_kasur", sellerMap.siti.id],
    ["tl_dicari_kipas", sellerMap.fajar.id],
    ["tl_dicari_kipas", raka.id],
    ["tl_dicari_kipas", generalMap.bagas.id],
    ["tl_dijual_monitor", raka.id],
    ["tl_dijual_monitor", generalMap.hendra.id],
    ["tl_dijual_monitor", generalMap.bagas.id],
    ["tl_dijual_monitor", sellerMap.aulia.id],
    ["tl_dijual_monitor", budi.id],
    ["tl_dicari_sepeda", raka.id],
    ["tl_dicari_sepeda", sellerMap.nadia.id],
    ["tl_dijual_gitar", generalMap.tasya.id],
    ["tl_dijual_gitar", generalMap.hendra.id],
    ["tl_dicari_buku_statistika", sellerMap.aulia.id],
    ["tl_dicari_buku_statistika", sellerMap.siti.id],
    ["tl_dijual_lemari", generalMap.rina.id],
    ["tl_dijual_lemari", generalMap.tasya.id],
    ["tl_dicari_meja_lesehan", raka.id],
    ["tl_dijual_printer", budi.id],
    ["tl_dijual_printer", generalMap.bagas.id],
  ];

  for (const [postId, userId] of likePairs) {
    await prisma.timelineLike.upsert({
      where: { postId_userId: { postId, userId } },
      update: {},
      create: { postId, userId },
    });
  }

  const seedComments = [
    {
      id: "cmt_1",
      postId: "tl_dijual_kasur",
      userId: generalMap.tasya.id,
      body: "Kak, tinggi busanya masih full 15cm ya? Boleh cek ke Gang Lampung jam 5 sore?",
      createdAt: hoursAgo(1.5),
    },
    {
      id: "cmt_2",
      postId: "tl_dijual_kasur",
      userId: raka.id,
      body: "Betul masih full padat kak, jam 5 sore saya ada di kosan. Langsung chat sistem aja ya!",
      createdAt: hoursAgo(1.2),
    },
    {
      id: "cmt_3",
      postId: "tl_dicari_kipas",
      userId: sellerMap.fajar.id,
      body: "Saya ada kipas berdiri Cosmos 16 inch masih sangat adem kak, baru saja saya upload di katalog!",
      createdAt: hoursAgo(3),
    },
    {
      id: "cmt_4",
      postId: "tl_dicari_kipas",
      userId: budi.id,
      body: "Oke siap kak Fajar, saya langsung cek detail barangnya sekarang!",
      createdAt: hoursAgo(2.5),
    },
    {
      id: "cmt_5",
      postId: "tl_dijual_monitor",
      userId: generalMap.bagas.id,
      body: "Port HDMI sama VGA-nya aman semua kak? Nego tipis boleh?",
      createdAt: hoursAgo(5),
    },
    {
      id: "cmt_6",
      postId: "tl_dijual_monitor",
      userId: sellerMap.dimas.id,
      body: "Aman semua kak lengkap kabel HDMI bawaan, kalau ambil langsung di kos bisa turun tipis.",
      createdAt: hoursAgo(4.5),
    },
    {
      id: "cmt_7",
      postId: "tl_dijual_gitar",
      userId: generalMap.hendra.id,
      body: "Fret-nya masih rata gak bang? Penasaran pengen test suaranya di Gerbang UNSRI.",
      createdAt: hoursAgo(10),
    },
    {
      id: "cmt_8",
      postId: "tl_dicari_meja_lesehan",
      userId: raka.id,
      body: "Saya punya meja belajar lipat kayu 80cm kokoh kak, harga Rp110rb di Gang Lampung.",
      createdAt: hoursAgo(30),
    },
  ];

  for (const c of seedComments) {
    await prisma.timelineComment.upsert({
      where: { id: c.id },
      update: {},
      create: c,
    });
  }

  // 9. Sample ChatRoom + Messages
  const room = await prisma.chatRoom.upsert({
    where: { roomKey: "product:prod_kasur_inoac:user_general_budi:user_seller_raka" },
    update: {},
    create: {
      id: "chat_raka_budi",
      roomKey: "product:prod_kasur_inoac:user_general_budi:user_seller_raka",
      productId: "prod_kasur_inoac",
      buyerId: budi.id,
      sellerId: raka.id,
      lastMessage: "Masih ada kak, bisa jemput di Gang Lampung jam 4 sore?",
      lastMessageAt: now,
    },
  });

  const msgCount = await prisma.chatMessage.count({ where: { roomId: room.id } });
  if (msgCount === 0) {
    await prisma.chatMessage.createMany({
      data: [
        {
          roomId: room.id,
          senderId: budi.id,
          body: "Halo kak Raka, kasur Inoac-nya masih ada? Bisa kurang jadi 300rb kalau saya jemput?",
          isRead: true,
        },
        {
          roomId: room.id,
          senderId: raka.id,
          body: "Masih ada kak, bisa jemput di Gang Lampung jam 4 sore?",
          isRead: false,
        },
      ],
    });
  }

  // 10. Incoming P2P Transaction so Seller Profil & Barang Saya immediately show "1 USER INGIN TRANSAKSI"
  await ensurePrivateSample("payment-proofs/user_general_budi/bukti-kasur.png");
  const existingP2P = await prisma.p2PTransaction.findUnique({ where: { id: "p2p_seed_1" } });
  if (!existingP2P) {
    await prisma.p2PTransaction.create({
      data: {
        id: "p2p_seed_1",
        productId: "prod_kasur_inoac",
        buyerId: budi.id,
        sellerId: raka.id,
        paymentMethod: "QR_PENJUAL",
        proofStoragePath: "payment-proofs/user_general_budi/bukti-kasur.png",
        buyerNote: "Sudah transfer Rp320rb, nanti sore jemput di Gang Lampung.",
        paymentStatus: "MENUNGGU_KONFIRMASI",
      },
    });
  }

  // Completed P2P Transaction for Analytics revenue
  const soldP2P = await prisma.p2PTransaction.findUnique({ where: { id: "p2p_seed_sold" } });
  if (!soldP2P) {
    await prisma.p2PTransaction.create({
      data: {
        id: "p2p_seed_sold",
        productId: "prod_sepeda_lipat",
        buyerId: budi.id,
        sellerId: raka.id,
        paymentMethod: "COD",
        buyerNote: "COD Gerbang Unsri",
        paymentStatus: "TERJUAL",
        confirmedAt: new Date(now.getTime() - 4 * 86400000),
      },
    });
  }

  // 11. >= 7 Active Rotating Sponsor Partners with REAL Background Photography
  const sponsorNames = [
    {
      id: "ad_1",
      name: "Pasti Fresh Laundry Timbangan",
      type: "Jasa Laundry Kos",
      tier: "M1" as const,
      img: "/images/seed/sponsors/sponsor-laundry.jpg",
      targetUrl:
        "https://wa.me/6289626701699?text=Halo%20Pasti%20Fresh%20Laundry%20Timbangan%2C%20saya%20lihat%20info%20di%20MarketLayo%20Indralaya.",
    },
    {
      id: "ad_2",
      name: "Percetakan Arsues Indralaya",
      type: "Percetakan & ATK",
      tier: "M1" as const,
      img: "/images/seed/sponsors/sponsor-fotokopi.jpg",
      targetUrl:
        "https://wa.me/6285368106210?text=Halo%20Percetakan%20Arsues%20Indralaya%2C%20saya%20lihat%20info%20di%20MarketLayo%20Indralaya.",
    },
    {
      id: "ad_3",
      name: "Win Wisata Transport & Angkut",
      type: "Jasa Angkut Kos",
      tier: "W1" as const,
      img: "/images/seed/sponsors/sponsor-angkut.jpg",
      targetUrl:
        "https://wa.me/6285278419047?text=Halo%20Win%20Wisata%20Transport%2C%20saya%20lihat%20info%20jasa%20angkut%20di%20MarketLayo%20Indralaya.",
    },
    {
      id: "ad_4",
      name: "Andigitek Servis Laptop Indralaya",
      type: "Servis Elektronik",
      tier: "M3" as const,
      img: "/images/seed/sponsors/sponsor-servis.jpg",
      targetUrl:
        "https://wa.me/6289528744740?text=Halo%20Andigitek%20Indralaya%2C%20saya%20lihat%20info%20servis%20laptop%20di%20MarketLayo%20Indralaya.",
    },
    {
      id: "ad_5",
      name: "Ayam Gepuk Pak Gembus Indralaya",
      type: "Kuliner Mahasiswa",
      tier: "W1" as const,
      img: "/images/seed/sponsors/sponsor-kuliner.jpg",
      targetUrl:
        "https://wa.me/6282279017574?text=Halo%20Ayam%20Gepuk%20Pak%20Gembus%20Indralaya%2C%20saya%20lihat%20info%20di%20MarketLayo.",
    },
    {
      id: "ad_6",
      name: "Kost Wijaya Gang Lampung",
      type: "Hunian Mahasiswa",
      tier: "M1" as const,
      img: "/images/seed/sponsors/sponsor-kos.jpg",
      targetUrl:
        "https://wa.me/6282178968401?text=Halo%20Kost%20Wijaya%20Gang%20Lampung%2C%20saya%20lihat%20info%20kamar%20kos%20di%20MarketLayo%20Indralaya.",
    },
    {
      id: "ad_7",
      name: "Hy.cafe & Resto Indralaya",
      type: "Cafe & Ruang Belajar",
      tier: "W1" as const,
      img: "/images/seed/sponsors/sponsor-kopi.jpg",
      targetUrl:
        "https://wa.me/6283119401118?text=Halo%20Hy.cafe%20%26%20Resto%20Indralaya%2C%20saya%20lihat%20info%20di%20MarketLayo.",
    },
  ];

  for (let i = 0; i < sponsorNames.length; i++) {
    const ad = sponsorNames[i];
    await prisma.sponsorAd.upsert({
      where: { id: ad.id },
      update: {
        businessName: ad.name,
        businessType: ad.type,
        bannerImageUrl: ad.img,
        targetUrl: ad.targetUrl,
        status: "AKTIF",
        endAt: future30,
      },
      create: {
        id: ad.id,
        businessName: ad.name,
        businessType: ad.type,
        packageTier: ad.tier,
        placement: "KEDUANYA",
        submissionSource: "WA_ADMIN",
        bannerImageUrl: ad.img,
        targetUrl: ad.targetUrl,
        rotationWeight: 1,
        startAt: now,
        endAt: future30,
        status: "AKTIF",
      },
    });
  }

  // 12. Pending ServicePayment + BadgeApplication for Siti
  await ensurePrivateSample("payment-proofs/user_seller_siti/bukti-lencana.png");
  const sitiPay = await prisma.servicePayment.upsert({
    where: { id: "pay_seed_lencana" },
    update: {},
    create: {
      id: "pay_seed_lencana",
      userId: siti.id,
      serviceType: "LENCANA",
      packageTier: BADGE_PACKAGE.tier,
      amount: BADGE_PACKAGE.price,
      proofStoragePath: "payment-proofs/user_seller_siti/bukti-lencana.png",
      status: "MENUNGGU_VERIFIKASI",
    },
  });

  await prisma.badgeApplication.upsert({
    where: { servicePaymentId: sitiPay.id },
    update: {},
    create: {
      id: "badge_app_siti",
      sellerProfileId: sitiProfile.id,
      userId: siti.id,
      servicePaymentId: sitiPay.id,
      status: "MENUNGGU",
    },
  });

  // 13. Approved payment records for Admin KPI
  await ensurePrivateSample("payment-proofs/user_seller_raka/bukti-boost.png");
  await prisma.servicePayment.upsert({
    where: { id: "pay_seed_approved_1" },
    update: {},
    create: {
      id: "pay_seed_approved_1",
      userId: raka.id,
      serviceType: "BOOST",
      packageTier: "M1",
      amount: BOOST_PACKAGES.M1.price,
      proofStoragePath: "payment-proofs/user_seller_raka/bukti-boost.png",
      status: "DISETUJUI",
      verifiedById: admin.id,
      verifiedAt: now,
    },
  });

  await prisma.servicePayment.upsert({
    where: { id: "pay_seed_approved_2" },
    update: {},
    create: {
      id: "pay_seed_approved_2",
      userId: raka.id,
      serviceType: "IKLAN_SPONSOR",
      packageTier: "M1",
      amount: SPONSOR_PACKAGES.M1.price,
      proofStoragePath: "payment-proofs/user_seller_raka/bukti-boost.png",
      status: "DISETUJUI",
      verifiedById: admin.id,
      verifiedAt: now,
    },
  });

  // Sample spam report
  const reportExists = await prisma.postReport.findUnique({ where: { id: "rep_seed_1" } });
  if (!reportExists) {
    await prisma.postReport.create({
      data: {
        id: "rep_seed_1",
        targetType: "TIMELINE",
        timelinePostId: "tl_dicari_kipas",
        reporterId: raka.id,
        reason: "Contoh laporan moderasi (uji Admin)",
        detail: "Data contoh agar antrean /admin/moderasi siap diuji.",
        status: "BARU",
      },
    });
  }

  console.log(
    "Seed MarketLayo v2 selesai! (13 akun, 16 produk, 7 sponsor foto asli, 12 postingan linimasa + suka/komentar/bagikan)"
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
