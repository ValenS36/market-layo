import React from "react";
import { requireAdminOrRedirect } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminModerationClient } from "@/components/admin/AdminModerationClient";

export const dynamic = "force-dynamic";

export default async function AdminModerationPage() {
  await requireAdminOrRedirect();
  const reports = await prisma.postReport.findMany({
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    include: {
      reporter: { select: { fullName: true } },
      product: { select: { title: true } },
      timelinePost: { select: { title: true } },
      chatRoom: { select: { id: true } },
    },
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Moderasi Laporan Spam &amp; Pelanggaran</h1>
        <p className="mt-1 text-xs text-[#64748B]">
          Menangani laporan produk, postingan linimasa, maupun ruang chat antar pengguna.
        </p>
      </div>

      <AdminModerationClient
        rows={reports.map((r) => ({
          id: r.id,
          targetType: r.targetType,
          targetLabel:
            r.product?.title ||
            r.timelinePost?.title ||
            (r.chatRoom ? `Chat Room #${r.chatRoom.id.slice(-6)}` : "Target Terhapus"),
          reporterName: r.reporter.fullName,
          reason: r.reason,
          detail: r.detail,
          status: r.status,
          createdAt: r.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
