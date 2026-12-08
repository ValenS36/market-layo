import React from "react";
import { requireAdminOrRedirect } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminPaymentQueueClient } from "@/components/admin/AdminPaymentQueueClient";

export const dynamic = "force-dynamic";

export default async function AdminPaymentsPage() {
  await requireAdminOrRedirect();
  const payments = await prisma.servicePayment.findMany({
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    include: {
      user: { select: { fullName: true, email: true } },
      postPromotion: { include: { product: { select: { title: true } } } },
      sponsorAd: { select: { businessName: true, placement: true } },
    },
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Verifikasi Bukti Bayar QR Jasa Platform</h1>
        <p className="mt-1 text-xs text-[#64748B]">
          Saat Admin klik Setujui &amp; Aktifkan, layanan Boost, Iklan Sponsor, atau Lencana aktif
          otomatis secara atomik.
        </p>
      </div>

      <AdminPaymentQueueClient
        rows={payments.map((p) => ({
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
            (p.sponsorAd
              ? `${p.sponsorAd.businessName} (${p.sponsorAd.placement})`
              : "Lencana Penjual Terverifikasi"),
          createdAt: p.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
