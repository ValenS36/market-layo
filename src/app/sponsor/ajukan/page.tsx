import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { SPONSOR_PACKAGES } from "@/config/pricing";
import { AppShell } from "@/components/layout/AppShell";
import { ServiceCheckoutForm } from "@/components/monetization/ServiceCheckoutForm";

export const dynamic = "force-dynamic";

export default async function AjukanSponsorPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/sponsor/ajukan");
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-2xl space-y-4">
        <Link
          href="/sponsor"
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-white px-4 text-sm font-semibold text-[#0F172A] shadow-xs hover:bg-[#F8FAFC]"
        >
          <ArrowLeft className="h-4 w-4" /> Kembali ke Paket Sponsor
        </Link>

        <ServiceCheckoutForm
          serviceKind="IKLAN_SPONSOR"
          title="Formulir Pengajuan Iklan Sponsor Lokal"
          subtitle="Pilih paket durasi & posisi slot, unggah banner iklan, dan kirim bukti bayar QR platform."
          platformQrisUrl={process.env.PLATFORM_QRIS_IMAGE || "/images/platform-qris.svg"}
          packages={[SPONSOR_PACKAGES.W1, SPONSOR_PACKAGES.M1, SPONSOR_PACKAGES.M3]}
        />
      </div>
    </AppShell>
  );
}
