import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatRelativeTimeId, formatRupiah } from "@/lib/format";
import { AppShell } from "@/components/layout/AppShell";
import { BrutalBadge } from "@/components/ui/BrutalBadge";
import { BrutalCard } from "@/components/ui/BrutalCard";

export const dynamic = "force-dynamic";

export default async function TransaksiJasaPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/transaksi-jasa");

  const payments = await prisma.servicePayment.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      postPromotion: { include: { product: { select: { title: true } } } },
      sponsorAd: { select: { businessName: true, placement: true } },
    },
  });

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl space-y-5">
        <div className="flex items-center justify-between">
          <Link
            href="/profil"
            className="inline-flex min-h-[44px] items-center gap-1.5 border-2 border-black bg-white px-3 text-sm font-bold brutal-shadow-sm"
          >
            <ArrowLeft className="h-4 w-4" /> Kembali ke Profil
          </Link>
        </div>

        <BrutalCard className="p-5">
          <h1 className="font-display text-2xl font-bold">Riwayat Pembayaran Jasa Platform</h1>
          <p className="mt-1 text-xs text-[#52525B]">
            Status verifikasi pengajuan Boost Postingan, Slot Iklan Sponsor, dan Lencana Penjual.
          </p>

          {payments.length === 0 ? (
            <p className="mt-6 text-sm text-[#52525B]">
              Belum ada pengajuan jasa berbayar dari akun kamu.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[580px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b-2 border-black bg-[#F4F1E8] text-xs uppercase">
                    <th className="p-2.5">Layanan &amp; Detail</th>
                    <th className="p-2.5 font-mono">Paket</th>
                    <th className="p-2.5 font-mono">Nominal</th>
                    <th className="p-2.5">Status</th>
                    <th className="p-2.5">Waktu</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p.id} className="border-b border-black/20">
                      <td className="p-2.5">
                        <p className="font-display font-bold">{p.serviceType}</p>
                        {p.postPromotion?.product && (
                          <p className="text-xs text-[#52525B]">{p.postPromotion.product.title}</p>
                        )}
                        {p.sponsorAd && (
                          <p className="text-xs text-[#52525B]">
                            {p.sponsorAd.businessName} ({p.sponsorAd.placement})
                          </p>
                        )}
                        {p.adminNote && (
                          <p className="mt-1 text-xs font-bold text-[#111111]">
                            Catatan Admin: {p.adminNote}
                          </p>
                        )}
                      </td>
                      <td className="p-2.5 font-mono text-xs">{p.packageTier}</td>
                      <td className="p-2.5 font-mono font-bold">{formatRupiah(p.amount)}</td>
                      <td className="p-2.5">
                        <BrutalBadge
                          tone={
                            p.status === "DISETUJUI"
                              ? "mint"
                              : p.status === "DITOLAK"
                              ? "coral"
                              : "yellow"
                          }
                        >
                          {p.status}
                        </BrutalBadge>
                      </td>
                      <td className="p-2.5 font-mono text-xs text-[#52525B]">
                        {formatRelativeTimeId(p.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </BrutalCard>
      </div>
    </AppShell>
  );
}
