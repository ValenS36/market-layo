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
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] md:text-3xl">
            Dashboard Admin — Skenario Dasar
          </h1>
          <p className="mt-0.5 text-xs text-[#64748B] md:text-sm">
            Pemantauan KPI monetisasi Opsi 1, verifikasi KTP/KTM privat, dan moderasi komunitas.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <BrutalBadge tone="mint">TARGET TH 1: Rp 6.750.000</BrutalBadge>
          <BrutalBadge tone="white">OPSI 1 • MYSQL</BrutalBadge>
        </div>
      </div>

      {/* 4 Clean KPI Cards (Figma 09 Clean Theme v2) */}
      <StaggerGrid animKey="admin-kpi" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 brutal-shadow-sm">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
            PENGGUNA AKTIF
          </p>
          <p className="mt-2 font-mono text-3xl font-bold text-[#0F172A]">
            <AnimatedNumber value={activeUsersCount} />
          </p>
          <p className="mt-2 text-xs font-medium text-[#64748B]">
            Target Skenario Dasar Th 1: 500 ({userPct >= 0 ? `+${userPct}%` : `${userPct}%`})
          </p>
        </div>

        <div className="rounded-2xl border border-[#2563EB] bg-[#2563EB] p-5 text-white brutal-shadow-md">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wide text-white/85">
            PENJUAL &amp; POSTINGAN
          </p>
          <p className="mt-2 font-mono text-3xl font-bold">
            <AnimatedNumber value={activeSellersCount} /> /{" "}
            <AnimatedNumber value={activeProductsCount} />
          </p>
          <p className="mt-2 text-xs font-medium text-white/85">
            Penjual KTP Valid / Barang Aktif (Target: ~181 penjual)
          </p>
        </div>

        <div className="rounded-2xl border border-[#FED7AA] bg-[#FFF7ED] p-5 text-[#9A3412] brutal-shadow-sm">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wide text-[#C2410C]">
            MITRA SPONSOR AKTIF
          </p>
          <p className="mt-2 font-mono text-3xl font-bold">
            <AnimatedNumber value={activeSponsorsCount} suffix=" Mitra" />
          </p>
          <p className="mt-2 text-xs font-medium text-[#C2410C]">
            Rotasi Merata Beranda &amp; Linimasa (Target: ≥7 mitra)
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 brutal-shadow-sm">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
            PENDAPATAN JASA BLN INI
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#0F172A]">
            <AnimatedNumber value={totalMonthRev} format="rupiah" />
          </p>
          <p className="mt-2 text-[11px] font-semibold text-[#64748B]">
            Boost {formatRupiah(boostRev)} • Sponsor {formatRupiah(sponsorRev)} • Lencana{" "}
            {formatRupiah(badgeRev)}
          </p>
        </div>
      </StaggerGrid>

      {/* Priority Queues */}
      <section className="space-y-3">
        <div className="flex items-center justify-between rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-4 py-2.5">
          <h2 className="text-sm font-bold text-[#0F172A] md:text-base">
            Antrean Verifikasi KTP/KTM Penjual Terbaru
          </h2>
          <Link
            href="/admin/penjual"
            className="text-xs font-semibold text-[#2563EB] hover:underline"
          >
            Buka Semua Penjual →
          </Link>
        </div>
        {pendingSellers.length === 0 ? (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 text-xs font-semibold text-[#64748B]">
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
        <div className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] px-4 py-2.5">
          <h2 className="text-sm font-bold text-[#0F172A] md:text-base">
            Antrean Verifikasi Bukti Bayar QR Jasa
          </h2>
          <Link
            href="/admin/pembayaran"
            className="text-xs font-semibold text-[#2563EB] hover:underline"
          >
            Buka Semua Pembayaran →
          </Link>
        </div>
        {pendingPayments.length === 0 ? (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 text-xs font-semibold text-[#64748B]">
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
