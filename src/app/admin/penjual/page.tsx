import React from "react";
import { requireAdminOrRedirect } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminSellerQueueClient } from "@/components/admin/AdminSellerQueueClient";

export const dynamic = "force-dynamic";

export default async function AdminSellersPage() {
  await requireAdminOrRedirect();
  const sellers = await prisma.sellerProfile.findMany({
    orderBy: [{ verificationStatus: "asc" }, { createdAt: "desc" }],
    include: {
      user: { select: { fullName: true, email: true, isActive: true } },
    },
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Verifikasi KTP/KTM &amp; Kelola Penjual</h1>
        <p className="mt-1 text-xs text-[#64748B]">
          Tinjau dokumen KTP/KTM dari penyimpanan privat, setujui/tolak penjual, hapus permanen foto
          KTP pasca persetujuan, atau nonaktifkan akun bermasalah.
        </p>
      </div>

      <AdminSellerQueueClient
        rows={sellers.map((s) => ({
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
    </div>
  );
}
