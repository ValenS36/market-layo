import React from "react";
import { requireAdminOrRedirect } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminSponsorClient } from "@/components/admin/AdminSponsorClient";

export const dynamic = "force-dynamic";

export default async function AdminSponsorsPage() {
  await requireAdminOrRedirect();
  const ads = await prisma.sponsorAd.findMany({
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">
          Kelola Slot &amp; Rotasi Iklan Sponsor Lokal
        </h1>
        <p className="mt-1 text-xs text-[#64748B]">
          Tambahkan mitra sponsor dari jalur WhatsApp Admin atau kelola status mitra yang mendaftar
          lewat website (rotasi ≥7 mitra).
        </p>
      </div>

      <AdminSponsorClient
        rows={ads.map((a) => ({
          id: a.id,
          businessName: a.businessName,
          businessType: a.businessType,
          packageTier: a.packageTier,
          placement: a.placement,
          submissionSource: a.submissionSource,
          status: a.status,
          rotationWeight: a.rotationWeight,
          endAt: a.endAt ? a.endAt.toISOString() : null,
        }))}
      />
    </div>
  );
}
