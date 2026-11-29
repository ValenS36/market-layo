import React from "react";
import { notFound } from "next/navigation";
import { BadgeCheck, Lock, MapPin } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/layout/AppShell";
import { BrutalBadge } from "@/components/ui/BrutalBadge";
import { BrutalCard } from "@/components/ui/BrutalCard";
import { ProductCard } from "@/components/catalog/ProductCard";

export const dynamic = "force-dynamic";

export default async function PublicSellerProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const seller = await prisma.user.findUnique({
    where: { id },
    include: {
      defaultLocation: true,
      sellerProfile: true,
      products: {
        where: { status: { in: ["TERSEDIA", "TERJUAL"] } },
        orderBy: [{ status: "asc" }, { createdAt: "desc" }],
        include: {
          category: { select: { name: true } },
          location: { select: { name: true } },
          images: { orderBy: { sortOrder: "asc" }, take: 1 },
        },
      },
    },
  });

  if (!seller || !seller.isActive || !seller.isSeller) {
    notFound();
  }

  const displayName = seller.sellerProfile?.displayName || seller.fullName;

  return (
    <AppShell>
      <div className="space-y-6">
        <BrutalCard className="p-5 md:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center border-2 border-black bg-[#74B9FF] font-display text-xl font-bold">
                {displayName.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-2xl font-bold">{displayName}</h1>
                  <BrutalBadge tone="mint">PENJUAL TERVERIFIKASI</BrutalBadge>
                  {seller.sellerProfile?.hasPaidBadge && (
                    <BrutalBadge tone="sky">
                      <BadgeCheck className="h-3.5 w-3.5" /> ✓ TERVERIFIKASI
                    </BrutalBadge>
                  )}
                </div>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-[#52525B]">
                  <MapPin className="h-4 w-4 text-black" />
                  Area COD: {seller.sellerProfile?.codAreaNote || seller.defaultLocation?.name || "Indralaya"}
                </p>
              </div>
            </div>
            <p className="inline-flex items-center gap-1.5 border-2 border-black bg-[#F4F1E8] px-3 py-2 text-xs font-bold">
              <Lock className="h-3.5 w-3.5" /> Kontak via Chat Sistem
            </p>
          </div>
        </BrutalCard>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">
            Etalase Barang ({seller.products.length})
          </h2>
          {seller.products.length === 0 ? (
            <BrutalCard className="p-6 text-center text-sm text-[#52525B]">
              Penjual ini belum memiliki barang di etalase.
            </BrutalCard>
          ) : (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
              {seller.products.map((item) => (
                <ProductCard
                  key={item.id}
                  item={{
                    id: item.id,
                    slug: item.slug,
                    title: item.title,
                    price: item.price,
                    status: item.status,
                    condition: item.condition,
                    isPromoted: item.isPromoted,
                    thumbnailUrl: item.images[0]?.imageUrl || "/images/seed/kasur-1.jpg",
                    locationName: item.location.name,
                    categoryName: item.category.name,
                    sellerName: displayName,
                    sellerVerifiedBadge: Boolean(seller.sellerProfile?.hasPaidBadge),
                  }}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
