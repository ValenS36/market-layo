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
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-white px-4 text-sm font-semibold text-[#0F172A] shadow-xs hover:bg-[#F8FAFC]"
          >
            <ArrowLeft className="h-4 w-4" /> Kembali ke Profil
          </Link>
        </div>

        <BrutalCard className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-gradient-to-r from-[#0F172A] to-[#1E3A8A] px-6 py-4 text-white">
            <div>
              <h1 className="text-xl font-bold text-white md:text-2xl">
                Riwayat Pembayaran Jasa Platform
              </h1>
              <p className="mt-0.5 text-xs text-[#CBD5E1]">
                Status verifikasi pengajuan Boost Postingan, Slot Iklan Sponsor, dan Lencana Penjual.
              </p>
            </div>
            <span className="rounded-full border border-white/25 bg-white/15 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wide text-white">
              Boost • Lencana • Sponsor
            </span>
          </div>

          <div className="p-5 md:p-6">
            {payments.length === 0 ? (
              <p className="py-4 text-sm text-[#64748B]">
                Belum ada pengajuan jasa berbayar dari akun kamu.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[580px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wide text-[#475569]">
                      <th className="p-3">Layanan &amp; Detail</th>
                      <th className="p-3 font-mono">Paket</th>
                      <th className="p-3 font-mono">Nominal</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Waktu</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((p) => (
                      <tr key={p.id} className="border-b border-[#F1F5F9]">
                        <td className="p-3">
                          <p className="font-bold text-[#0F172A]">{p.serviceType}</p>
                          {p.postPromotion?.product && (
                            <p className="text-xs text-[#64748B]">{p.postPromotion.product.title}</p>
                          )}
                          {p.sponsorAd && (
                            <p className="text-xs text-[#64748B]">
                              {p.sponsorAd.businessName} ({p.sponsorAd.placement})
                            </p>
                          )}
                          {p.adminNote && (
                            <p className="mt-1 text-xs font-semibold text-[#1E3A8A]">
                              Catatan Admin: {p.adminNote}
                            </p>
                          )}
                        </td>
                        <td className="p-3 font-mono text-xs text-[#475569]">{p.packageTier}</td>
                        <td className="p-3 font-mono font-bold text-[#0F172A]">
                          {formatRupiah(p.amount)}
                        </td>
                        <td className="p-3">
                          <BrutalBadge
                            tone={
                              p.status === "DISETUJUI"
                                ? "mint"
                                : p.status === "DITOLAK"
                                ? "coral"
                                : "sky"
                            }
                          >
                            {p.status}
                          </BrutalBadge>
                        </td>
                        <td className="p-3 font-mono text-xs text-[#64748B]">
                          {formatRelativeTimeId(p.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </BrutalCard>
      </div>
    </AppShell>
  );
}
