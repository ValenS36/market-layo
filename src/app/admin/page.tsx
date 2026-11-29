import React from "react";
import Link from "next/link";
import { requireAdminOrRedirect } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatRupiah } from "@/lib/format";
import { AnimatedNumber } from "@/components/motion/AnimatedNumber";
import { StaggerGrid } from "@/components/motion/StaggerGrid";
import { BrutalBadge } from "@/components/ui/BrutalBadge";
import { AdminSellerQueueClient } from "@/components/admin/AdminSellerQueueClient";
import { AdminPaymentQueueClient } from "@/components/admin/AdminPaymentQueueClient";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  await requireAdminOrRedirect();
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    activeUsersCount,
    activeSellersCount,
    activeProductsCount,
    activeSponsorsCount,
    monthlyPayments,
    pendingSellers,
    pendingPayments,
  ] = await Promise.all([
    prisma.user.count({ where: { isActive: true } }),
    prisma.user.count({ where: { isActive: true, isSeller: true } }),
    prisma.product.count({ where: { status: "TERSEDIA", user: { isActive: true } } }),
    prisma.sponsorAd.count({
      where: { status: "AKTIF", OR: [{ endAt: null }, { endAt: { gt: now } }] },
    }),
    prisma.servicePayment.findMany({
      where: { status: "DISETUJUI", verifiedAt: { gte: startOfMonth } },
      select: { serviceType: true, amount: true },
    }),
    prisma.sellerProfile.findMany({
      where: { verificationStatus: "PENDING" },
      orderBy: { createdAt: "desc" },
      take: 3,
      include: { user: { select: { fullName: true, email: true, isActive: true } } },
    }),
    prisma.servicePayment.findMany({
      where: { status: "MENUNGGU_VERIFIKASI" },
      orderBy: { createdAt: "desc" },
      take: 3,
      include: {
        user: { select: { fullName: true, email: true } },
        postPromotion: { include: { product: { select: { title: true } } } },
        sponsorAd: { select: { businessName: true, placement: true } },
      },
    }),
  ]);

  const totalMonthRev = monthlyPayments.reduce((sum, p) => sum + p.amount, 0);
  const boostRev = monthlyPayments
    .filter((p) => p.serviceType === "BOOST")
    .reduce((s, p) => s + p.amount, 0);
  const sponsorRev = monthlyPayments
    .filter((p) => p.serviceType === "IKLAN_SPONSOR")
    .reduce((s, p) => s + p.amount, 0);
  const badgeRev = monthlyPayments
    .filter((p) => p.serviceType === "LENCANA")
    .reduce((s, p) => s + p.amount, 0);

  const userPct = Math.round(((activeUsersCount - 500) / 500) * 100);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-black pb-4">
        <div>
          <h1 className="font-display text-2xl font-bold md:text-3xl">
            DASHBOARD ADMIN — SKENARIO DASAR
          </h1>
          <p className="text-xs text-[#52525B] md:text-sm">
            Pemantauan KPI monetisasi Opsi 1, verifikasi KTP/KTM privat, dan moderasi komunitas.
          </p>
        </div>
        <div className="flex gap-2">
          <BrutalBadge tone="yellow">TARGET TH 1: Rp 6.750.000</BrutalBadge>
          <BrutalBadge tone="white">OPSI 1 • MYSQL</BrutalBadge>
        </div>
      </div>

      {/* 4 KPI Cards (Verbatim Spec 10.2 & Figma 09) */}
      <StaggerGrid animKey="admin-kpi" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="border-2 md:border-[2.5px] border-black bg-[#C4B5FD] p-5 brutal-shadow-md">
          <p className="font-mono text-[11px] font-bold uppercase">PENGGUNA AKTIF</p>
          <p className="mt-2 font-mono text-3xl font-bold">
            <AnimatedNumber value={activeUsersCount} />
          </p>
          <p className="mt-2 text-xs font-medium">
            Target Skenario Dasar Th 1: 500 ({userPct >= 0 ? `+${userPct}%` : `${userPct}%`})
          </p>
        </div>

        <div className="border-2 md:border-[2.5px] border-black bg-[#88D498] p-5 brutal-shadow-md">
          <p className="font-mono text-[11px] font-bold uppercase">PENJUAL &amp; POSTINGAN</p>
          <p className="mt-2 font-mono text-3xl font-bold">
            <AnimatedNumber value={activeSellersCount} /> /{" "}
            <AnimatedNumber value={activeProductsCount} />
          </p>
          <p className="mt-2 text-xs font-medium">
            Penjual KTP Valid / Barang Aktif (Target: ~181 penjual)
          </p>
        </div>

        <div className="border-2 md:border-[2.5px] border-black bg-[#FFA552] p-5 brutal-shadow-md">
          <p className="font-mono text-[11px] font-bold uppercase">MITRA SPONSOR AKTIF</p>
          <p className="mt-2 font-mono text-3xl font-bold">
            <AnimatedNumber value={activeSponsorsCount} suffix=" MITRA" />
          </p>
          <p className="mt-2 text-xs font-medium">
            Rotasi Merata Beranda &amp; Linimasa (Target: ≥7 mitra)
          </p>
        </div>

        <div className="border-2 md:border-[2.5px] border-black bg-[#FFD23F] p-5 brutal-shadow-md">
          <p className="font-mono text-[11px] font-bold uppercase">PENDAPATAN JASA BLN INI</p>
          <p className="mt-2 font-mono text-2xl font-bold">
            <AnimatedNumber value={totalMonthRev} format="rupiah" />
          </p>
          <p className="mt-2 text-[11px] font-bold">
            Boost {formatRupiah(boostRev)} • Sponsor {formatRupiah(sponsorRev)} • Lencana{" "}
            {formatRupiah(badgeRev)}
          </p>
        </div>
      </StaggerGrid>

      {/* Priority Queues */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">
            Antrean Verifikasi KTP/KTM Penjual Terbaru
          </h2>
          <Link href="/admin/penjual" className="text-xs font-bold underline">
            Buka Semua Penjual →
          </Link>
        </div>
        {pendingSellers.length === 0 ? (
          <div className="border-2 border-black bg-white p-4 text-xs font-bold text-[#52525B]">
            Semua pengajuan penjual sudah ditinjau.
          </div>
        ) : (
          <AdminSellerQueueClient
            rows={pendingSellers.map((s) => ({
              userId: s.userId,
              fullName: s.user.fullName,
              email: s.user.email,
              isActive: s.user.isActive,
              displayName: s.displayName,
              codAreaNote: s.codAreaNote,
              identityDocPath: s.identityDocPath,
              verificationStatus: s.verificationStatus,
              createdAt: s.createdAt.toISOString(),
            }))}
          />
        )}
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">
            Antrean Verifikasi Bukti Bayar QR Jasa
          </h2>
          <Link href="/admin/pembayaran" className="text-xs font-bold underline">
            Buka Semua Pembayaran →
          </Link>
        </div>
        {pendingPayments.length === 0 ? (
          <div className="border-2 border-black bg-white p-4 text-xs font-bold text-[#52525B]">
            Tidak ada bukti transfer jasa menunggu verifikasi.
          </div>
        ) : (
          <AdminPaymentQueueClient
            rows={pendingPayments.map((p) => ({
              id: p.id,
              userName: p.user.fullName,
              userEmail: p.user.email,
              serviceType: p.serviceType,
              packageTier: p.packageTier,
              amount: p.amount,
              proofStoragePath: p.proofStoragePath,
              status: p.status,
              detailLabel:
                p.postPromotion?.product?.title ||
                p.sponsorAd?.businessName ||
                "Lencana Penjual Terverifikasi",
              createdAt: p.createdAt.toISOString(),
            }))}
          />
        )}
      </section>
    </div>
  );
}
