import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { pickRotatingSponsors } from "@/lib/sponsor-rotation";
import {
  buildCatalogOrderBy,
  buildCatalogWhere,
  isBoostCurrentlyActive,
} from "@/lib/services/catalog";
import { AppShell } from "@/components/layout/AppShell";
import { ProductCard, type ProductCardData } from "@/components/catalog/ProductCard";
import { SponsorCarousel } from "@/components/catalog/SponsorCarousel";
import { HomeFilterBar } from "@/components/catalog/HomeFilterBar";
import { StaggerGrid } from "@/components/motion/StaggerGrid";
import { BrutalButton } from "@/components/ui/BrutalButton";
import { BrutalBadge } from "@/components/ui/BrutalBadge";

export const dynamic = "force-dynamic";

function mapProductToCard(p: {
  id: string;
  slug: string;
  title: string;
  price: number;
  status: string;
  condition: string;
  isPromoted: boolean;
  promotedUntil: Date | null;
  images: Array<{ imageUrl: string }>;
  location: { name: string };
  category: { name: string };
  user: { fullName: string; sellerProfile: { displayName: string; hasPaidBadge: boolean } | null };
}): ProductCardData {
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    price: p.price,
    status: p.status,
    condition: p.condition,
    isPromoted: isBoostCurrentlyActive(p),
    thumbnailUrl: p.images[0]?.imageUrl || "/images/seed/kasur-1.jpg",
    locationName: p.location.name,
    categoryName: p.category.name,
    sellerName: p.user.sellerProfile?.displayName || p.user.fullName,
    sellerVerifiedBadge: Boolean(p.user.sellerProfile?.hasPaidBadge),
  };
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : undefined;
  const category = typeof sp.category === "string" ? sp.category : "semua";
  const location = typeof sp.location === "string" ? sp.location : "semua";
  const condition = typeof sp.condition === "string" ? sp.condition : "semua";
  const minParsed = typeof sp.minPrice === "string" && sp.minPrice ? Number(sp.minPrice) : undefined;
  const maxParsed = typeof sp.maxPrice === "string" && sp.maxPrice ? Number(sp.maxPrice) : undefined;
  const minPrice = minParsed !== undefined && Number.isFinite(minParsed) ? minParsed : undefined;
  const maxPrice = maxParsed !== undefined && Number.isFinite(maxParsed) ? maxParsed : undefined;
  const sort = typeof sp.sort === "string" ? sp.sort : "terpromosi";

  const where = buildCatalogWhere({ q, category, location, condition, minPrice, maxPrice, sort });
  const now = new Date();

  const [products, promotedProducts, activeSponsors] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: buildCatalogOrderBy(sort),
      take: 24,
      include: {
        category: { select: { name: true } },
        location: { select: { name: true } },
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
        user: {
          select: {
            fullName: true,
            sellerProfile: { select: { displayName: true, hasPaidBadge: true } },
          },
        },
      },
    }),
    prisma.product.findMany({
      where: {
        status: "TERSEDIA",
        isPromoted: true,
        OR: [{ promotedUntil: null }, { promotedUntil: { gt: now } }],
        user: { isActive: true },
      },
      orderBy: { createdAt: "desc" },
      take: 4,
      include: {
        category: { select: { name: true } },
        location: { select: { name: true } },
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
        user: {
          select: {
            fullName: true,
            sellerProfile: { select: { displayName: true, hasPaidBadge: true } },
          },
        },
      },
    }),
    prisma.sponsorAd.findMany({
      where: {
        status: "AKTIF",
        placement: { in: ["BERANDA", "KEDUANYA"] },
        OR: [{ endAt: null }, { endAt: { gt: new Date() } }],
      },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  const rotatedSponsors = pickRotatingSponsors(activeSponsors, activeSponsors.length);
  const hasFilter =
    Boolean(q) ||
    category !== "semua" ||
    location !== "semua" ||
    condition !== "semua" ||
    Boolean(minPrice || maxPrice);
  const filterKey = `${q || ""}-${category}-${location}-${condition}-${minPrice ?? ""}-${maxPrice ?? ""}-${sort}`;

  return (
    <AppShell initialQuery={q || ""}>
      <div className="space-y-6">
        {/* Top Hero & Sponsor Strip */}
        <section className="flex flex-col justify-between gap-4 border-2 md:border-[2.5px] border-black bg-[#FFFDF5] p-4 md:flex-row md:items-center md:p-5 brutal-shadow-sm">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <BrutalBadge tone="mint">WILAYAH INDRALAYA • UNSRI</BrutalBadge>
              <BrutalBadge tone="sky">P2P COD / QRIS LANGSUNG</BrutalBadge>
            </div>
            <h1 className="mt-2 font-display text-2xl font-bold leading-tight md:text-3xl">
              Katalog Barang Bekas Kos &amp; Kampus
            </h1>
            <p className="mt-1 text-sm text-[#52525B]">
              Cari perabotan kos, laptop, buku kuliah &amp; perlengkapan di sekitar Indralaya
              dengan status jelas tanpa nomor HP terbuka.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Link href="/linimasa">
              <BrutalButton variant="orange">Buka Linimasa</BrutalButton>
            </Link>
            <Link href="/posting/baru">
              <BrutalButton variant="yellow">+ Posting</BrutalButton>
            </Link>
          </div>
        </section>

        {rotatedSponsors.length > 0 && <SponsorCarousel ads={rotatedSponsors} />}

        <HomeFilterBar
          q={q}
          initialFilters={{
            category,
            location,
            condition,
            minPrice: typeof sp.minPrice === "string" ? sp.minPrice : "",
            maxPrice: typeof sp.maxPrice === "string" ? sp.maxPrice : "",
            sort,
          }}
        />

        {/* Strip Dipromosikan (Boost) */}
        {!hasFilter && promotedProducts.length > 0 && (
          <section className="space-y-3 border-2 md:border-[2.5px] border-black bg-[#FFD23F]/25 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BrutalBadge tone="yellow">★ DIPROMOSIKAN (BOOST)</BrutalBadge>
                <span className="text-xs font-bold text-[#52525B]">Tampil Prioritas</span>
              </div>
              <Link href="/barang-saya" className="text-xs font-bold underline">
                Promosikan Barangmu →
              </Link>
            </div>
            <StaggerGrid animKey="boost-strip" className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
              {promotedProducts.map((item) => (
                <ProductCard key={`boost-${item.id}`} item={mapProductToCard(item)} />
              ))}
            </StaggerGrid>
          </section>
        )}

        {/* Main Katalog Grid */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">
              {hasFilter ? `Hasil Pencarian (${products.length})` : "Katalog Terbaru"}
            </h2>
            <span className="font-mono text-xs font-bold text-[#52525B]">
              {products.length} barang ditampilkan
            </span>
          </div>

          {products.length === 0 ? (
            <div className="border-2 md:border-[2.5px] border-black bg-white p-8 text-center brutal-shadow-md">
              <h3 className="font-display text-lg font-bold">
                Barang yang kamu cari belum ada di katalog
              </h3>
              <p className="mt-1 text-sm text-[#52525B]">
                Coba ubah filter atau buat postingan <strong>DICARI</strong> di Linimasa agar
                penjual Indralaya bisa langsung menawarkan ke kamu!
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-3">
                <Link href="/">
                  <BrutalButton variant="white">Reset Pencarian</BrutalButton>
                </Link>
                <Link href="/posting/baru?type=dicari">
                  <BrutalButton variant="orange">+ Buat Postingan DICARI</BrutalButton>
                </Link>
              </div>
            </div>
          ) : (
            <StaggerGrid animKey={filterKey} className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
              {products.map((item) => (
                <ProductCard key={item.id} item={mapProductToCard(item)} />
              ))}
            </StaggerGrid>
          )}
        </section>
      </div>
    </AppShell>
  );
}
