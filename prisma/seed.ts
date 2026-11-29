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

  const admin = await prisma.user.upsert({
    where: { email: "admin@marketlayo.id" },
    update: { role: "ADMIN", isActive: true, passwordHash: demoPasswordHash },
    create: {
      id: "user_admin_1",
      fullName: "Admin MarketLayo",
      email: "admin@marketlayo.id",
      passwordHash: demoPasswordHash,
      role: "ADMIN",
      isSeller: true,
      isActive: true,
      defaultLocationId: "loc_timbangan",
    },
  });

  const raka = await prisma.user.upsert({
    where: { email: "raka@unsri.ac.id" },
    update: { isSeller: true, isActive: true, passwordHash: demoPasswordHash },
    create: {
      id: "user_seller_raka",
      fullName: "Raka Pratama",
      email: "raka@unsri.ac.id",
      passwordHash: demoPasswordHash,
      role: "USER",
      isSeller: true,
      isActive: true,
      defaultLocationId: "loc_gang_lampung",
    },
  });

  await ensurePrivateSample("seller-identities/user_seller_raka/ktm-raka.png");
  const rakaProfile = await prisma.sellerProfile.upsert({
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
    update: { isSeller: true, isActive: true, passwordHash: demoPasswordHash },
    create: {
      id: "user_seller_siti",
      fullName: "Siti Rahma",
      email: "siti@unsri.ac.id",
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

  const budi = await prisma.user.upsert({
    where: { email: "budi@unsri.ac.id" },
    update: { isSeller: false, isActive: true, passwordHash: demoPasswordHash },
    create: {
      id: "user_general_budi",
      fullName: "Budi Santoso",
      email: "budi@unsri.ac.id",
      passwordHash: demoPasswordHash,
      role: "USER",
      isSeller: false,
      isActive: true,
      defaultLocationId: "loc_palem_raya",
    },
  });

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

  const now = new Date();
  const future30 = new Date(now.getTime() + 30 * 86400000);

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

  // Daily analytics sample views for Raka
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

  // Timeline Posts (DIJUAL linked to 1 product & DICARI from general user)
  await prisma.timelinePost.upsert({
    where: { id: "tl_dijual_kasur" },
    update: {},
    create: {
      id: "tl_dijual_kasur",
      userId: raka.id,
      postType: "DIJUAL",
      productId: "prod_kasur_inoac",
      title: "Kasur Busa Inoac 120x200 + 2 Bantal",
      description:
        "Mau pindahan kos akhir bulan! Kasur Inoac empuk 15cm bonus 2 bantal + sprei bersih. Minat langsung chat ya, harga mahasiswa!",
      categoryId: "cat_perabotan",
      locationId: "loc_gang_lampung",
      status: "AKTIF",
    },
  });

  await prisma.timelinePost.upsert({
    where: { id: "tl_dicari_kipas" },
    update: {},
    create: {
      id: "tl_dicari_kipas",
      userId: budi.id,
      postType: "DICARI",
      productId: null,
      title: "Dicari Kipas Angin Berdiri / Meja Kosan Normal",
      description:
        "Butuh kipas angin bekas yang masih dingin dan tidak berisik untuk kos di Palem Raya. Budget 100rb–150rb, bisa COD sore ini.",
      budgetEstimate: 150000,
      categoryId: "cat_elektronik",
      locationId: "loc_palem_raya",
      status: "AKTIF",
    },
  });

  // Sample ChatRoom + Messages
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

  // Incoming P2P Transaction so Seller Profil & Barang Saya immediately show "1 USER INGIN TRANSAKSI"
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

  // >= 7 Active Rotating Sponsor Partners (per spec PDF & Figma)
  const sponsorNames = [
    { id: "ad_1", name: "Laundry Express Timbangan", type: "Jasa Laundry Kos", tier: "M1" as const },
    { id: "ad_2", name: "Fotokopi & Print UNSRI 24 Jam", type: "Percetakan & ATK", tier: "M1" as const },
    { id: "ad_3", name: "Angkutan Pindahan Layo", type: "Jasa Angkut Kos", tier: "W1" as const },
    { id: "ad_4", name: "Servis Laptop Fasilkom Jaya", type: "Servis Elektronik", tier: "M3" as const },
    { id: "ad_5", name: "Warung Geprek Gang Lampung", type: "Kuliner Mahasiswa", tier: "W1" as const },
    { id: "ad_6", name: "Kos Putri Harmoni Palem Raya", type: "Hunian Mahasiswa", tier: "M1" as const },
    { id: "ad_7", name: "Galon & Gas Antar Cepat Layo", type: "Kebutuhan Kos", tier: "W1" as const },
  ];

  for (let i = 0; i < sponsorNames.length; i++) {
    const ad = sponsorNames[i];
    await prisma.sponsorAd.upsert({
      where: { id: ad.id },
      update: { status: "AKTIF", endAt: future30 },
      create: {
        id: ad.id,
        businessName: ad.name,
        businessType: ad.type,
        packageTier: ad.tier,
        placement: "KEDUANYA",
        submissionSource: "WA_ADMIN",
        bannerImageUrl: "/images/seed/sponsor-banner.svg",
        targetUrl: "/sponsor",
        rotationWeight: 1,
        startAt: now,
        endAt: future30,
        status: "AKTIF",
      },
    });
  }

  // Pending ServicePayment + BadgeApplication for Siti so Admin queues have realistic items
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

  // Approved payment record so Admin KPI "PENDAPATAN JASA BLN INI" has baseline revenue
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

  console.log("Seed MarketLayo selesai! Akun demo: admin@marketlayo.id / raka@unsri.ac.id / budi@unsri.ac.id (password: MarketLayo2026!)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
