import React from "react";
import { requireAdminOrRedirect } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminBadgeClient } from "@/components/admin/AdminBadgeClient";

export const dynamic = "force-dynamic";

export default async function AdminBadgesPage() {
  await requireAdminOrRedirect();
  const apps = await prisma.badgeApplication.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      sellerProfile: { select: { displayName: true } },
      user: { select: { email: true } },
      servicePayment: { select: { status: true } },
    },
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">
          Kelola Lencana Penjual Terverifikasi (Rp15.000)
        </h1>
        <p className="mt-1 text-xs text-[#64748B]">
          Persetujuan awal diproses lewat antrean Verifikasi Bayar QR; cabut lencana di sini bila
          penjual melanggar aturan komunitas.
        </p>
      </div>

      <AdminBadgeClient
        rows={apps.map((a) => ({
          id: a.id,
          sellerDisplayName: a.sellerProfile.displayName,
          sellerEmail: a.user.email,
          status: a.status,
          paymentStatus: a.servicePayment.status,
          createdAt: a.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
