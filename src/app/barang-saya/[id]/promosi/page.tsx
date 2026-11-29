import React from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { BOOST_PACKAGES } from "@/config/pricing";
import { AppShell } from "@/components/layout/AppShell";
import { ServiceCheckoutForm } from "@/components/monetization/ServiceCheckoutForm";

export const dynamic = "force-dynamic";

export default async function PromosiBarangPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/barang-saya");
  if (!user.isSeller) redirect("/daftar-penjual");

  const { id } = await params;
  const product = await prisma.product.findFirst({
    where: { id, userId: user.id, status: "TERSEDIA" },
  });
  if (!product) notFound();

  return (
    <AppShell>
      <div className="mx-auto max-w-2xl space-y-4">
        <Link
          href="/barang-saya"
          className="inline-flex min-h-[44px] items-center gap-1.5 border-2 border-black bg-white px-3 text-sm font-bold brutal-shadow-sm"
        >
          <ArrowLeft className="h-4 w-4" /> Kembali ke Barang Saya
        </Link>

        <ServiceCheckoutForm
          serviceKind="BOOST"
          title={`Promosikan (Boost): ${product.title}`}
          subtitle="Tampilkan barangmu di Strip Dipromosikan halaman Beranda dan urutan paling atas katalog."
          platformQrisUrl={process.env.PLATFORM_QRIS_IMAGE || "/images/platform-qris.svg"}
          productId={product.id}
          packages={[BOOST_PACKAGES.W1, BOOST_PACKAGES.M1, BOOST_PACKAGES.M3]}
        />
      </div>
    </AppShell>
  );
}
