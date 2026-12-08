import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, BadgeCheck } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { BADGE_PACKAGE } from "@/config/pricing";
import { AppShell } from "@/components/layout/AppShell";
import { BrutalCard } from "@/components/ui/BrutalCard";
import { ServiceCheckoutForm } from "@/components/monetization/ServiceCheckoutForm";

export const dynamic = "force-dynamic";

export default async function VerifikasiLencanaPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/profil/verifikasi");
  if (!user.isSeller) redirect("/daftar-penjual");

  const sellerProfile = await prisma.sellerProfile.findUnique({
    where: { userId: user.id },
  });

  return (
    <AppShell>
      <div className="mx-auto max-w-2xl space-y-4">
        <Link
          href="/profil"
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-white px-4 text-sm font-semibold text-[#0F172A] shadow-xs hover:bg-[#F8FAFC]"
        >
          <ArrowLeft className="h-4 w-4" /> Kembali ke Profil
        </Link>

        {sellerProfile?.hasPaidBadge ? (
          <BrutalCard className="border-[#BFDBFE] bg-[#EFF6FF] p-6">
            <div className="flex items-center gap-2 text-xl font-bold text-[#1D4ED8]">
              <BadgeCheck className="h-6 w-6" /> Lencana Penjual Terverifikasi Aktif Permanen!
            </div>
            <p className="mt-2 text-sm text-[#1E3A8A]">
              Lencana biru tampil di profil toko dan setiap kartu barang yang kamu tayangkan di
              MarketLayo.
            </p>
          </BrutalCard>
        ) : (
          <ServiceCheckoutForm
            serviceKind="LENCANA"
            title="Ajukan Lencana Penjual Terverifikasi"
            subtitle="Tingkatkan kepercayaan pembeli Indralaya dengan centang biru permanen di profil & kartu produk (Opsi 1 — Rp15.000 sekali bayar)."
            platformQrisUrl={process.env.PLATFORM_QRIS_IMAGE || "/images/platform-qris.svg"}
            packages={[
              {
                tier: BADGE_PACKAGE.tier,
                label: BADGE_PACKAGE.label,
                price: BADGE_PACKAGE.price,
                note: "Aktif selamanya setelah verifikasi Admin",
              },
            ]}
          />
        )}
      </div>
    </AppShell>
  );
}
