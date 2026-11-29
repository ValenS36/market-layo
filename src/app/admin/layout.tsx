import React from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  if (user.role !== "ADMIN") redirect("/");

  const [pendingSellers, openReports, pendingPayments, activeSponsors, pendingBadges] =
    await Promise.all([
      prisma.sellerProfile.count({ where: { verificationStatus: "PENDING" } }),
      prisma.postReport.count({ where: { status: "BARU" } }),
      prisma.servicePayment.count({ where: { status: "MENUNGGU_VERIFIKASI" } }),
      prisma.sponsorAd.count({ where: { status: "AKTIF" } }),
      prisma.badgeApplication.count({ where: { status: "MENUNGGU" } }),
    ]);

  return (
    <AdminShell
      adminName={user.fullName}
      counts={{ pendingSellers, openReports, pendingPayments, activeSponsors, pendingBadges }}
    >
      {children}
    </AdminShell>
  );
}
