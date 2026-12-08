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
import { SponsorHeroBanner } from "@/components/catalog/SponsorHeroBanner";
import {
  BottomSponsorCtaBanner,
  CategoryShowcaseStrip,
  CommunityTimelineBanner,
  SellerSpotlightBanner,
  TrustValueStrip,
} from "@/components/catalog/HomePromoBanners";
import { HomeFilterBar } from "@/components/catalog/HomeFilterBar";
import { StaggerGrid } from "@/components/motion/StaggerGrid";
import { BrutalButton } from "@/components/ui/BrutalButton";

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

  const splitCatalogForBanner = !hasFilter && products.length > 4;
  const firstBatchProducts = splitCatalogForBanner ? products.slice(0, 4) : products;
  const restBatchProducts = splitCatalogForBanner ? products.slice(4) : [];

  return (
    <AppShell initialQuery={q || ""}>
      <div className="space-y-8">
        {/* 1. Wide Immersive Hero Banner (Sponsor Lokal Carousel) */}
        <SponsorHeroBanner ads={rotatedSponsors} />

        {/* 2. Clean 4-Column Trust & P2P Value Strip */}
        <TrustValueStrip />

        {/* 3. Filter Chips & Criteria Bar */}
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

        {/* 4. Airy Featured / Dipromosikan (Boost) Catalog Row */}
        {!hasFilter && promotedProducts.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-end justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#0F172A] md:text-xl">
                  Pilihan Dipromosikan
                </h2>
                <p className="text-xs text-[#64748B]">
                  Barang pilihan mahasiswa UNSRI yang paling banyak dicari minggu ini
                </p>
              </div>
              <Link
                href="/barang-saya"
                className="shrink-0 text-xs font-semibold text-[#2563EB] hover:underline"
              >
                Promosikan Barangmu →
              </Link>
            </div>
            <StaggerGrid animKey="boost-strip" className="grid grid-cols-2 gap-3.5 md:grid-cols-4 md:gap-4">
              {promotedProducts.map((item) => (
                <ProductCard key={`boost-${item.id}`} item={mapProductToCard(item)} />
              ))}
            </StaggerGrid>
          </section>
        )}

        {/* 5. Mid-Scroll Banner #1 — Linimasa Komunitas & Request DICARI */}
        {!hasFilter && <CommunityTimelineBanner />}

        {/* 6. Visual Category Icon Strip */}
        {!hasFilter && <CategoryShowcaseStrip activeCategory={category} />}

        {/* 7. Main Katalog Grid (interleaved mid-scroll Seller Banner when > 4 items) */}
        <section className="space-y-4">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold tracking-[-0.015em] text-[#0F172A] md:text-xl">
                {hasFilter ? `Hasil Pencarian (${products.length})` : "Katalog Terbaru"}
              </h2>
              {!hasFilter && (
                <p className="text-xs text-[#64748B]">
                  Listing terbaru perabotan kos, laptop, dan kebutuhan kuliah sekitar Indralaya
                </p>
              )}
            </div>
            <span className="shrink-0 font-mono text-xs font-semibold text-[#64748B]">
              {products.length} barang
            </span>
          </div>

          {products.length === 0 ? (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center brutal-shadow-md">
              <h3 className="text-lg font-bold text-[#0F172A]">
                Barang yang kamu cari belum ada di katalog
              </h3>
              <p className="mt-1 text-sm text-[#64748B]">
                Coba ubah filter atau buat postingan <strong>Dicari</strong> di Linimasa agar
                penjual Indralaya bisa langsung menawarkan ke kamu!
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-3">
                <Link href="/">
                  <BrutalButton variant="white">Reset Pencarian</BrutalButton>
                </Link>
                <Link href="/posting/baru?type=dicari">
                  <BrutalButton variant="yellow">+ Buat Postingan Dicari</BrutalButton>
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-7">
              <StaggerGrid animKey={filterKey} className="grid grid-cols-2 gap-3.5 md:grid-cols-4 md:gap-4">
                {firstBatchProducts.map((item) => (
                  <ProductCard key={item.id} item={mapProductToCard(item)} />
                ))}
              </StaggerGrid>

              {splitCatalogForBanner && restBatchProducts.length > 0 && (
                <>
                  {/* 8. Mid-Scroll Banner #2 — Seller Verification & 0% Commission */}
                  <SellerSpotlightBanner />

                  <StaggerGrid animKey={`${filterKey}-rest`} className="grid grid-cols-2 gap-3.5 md:grid-cols-4 md:gap-4">
                    {restBatchProducts.map((item) => (
                      <ProductCard key={item.id} item={mapProductToCard(item)} />
                    ))}
                  </StaggerGrid>
                </>
              )}
            </div>
          )}
        </section>

        {/* 9. Closing Sponsor CTA Banner right above Footer */}
        <BottomSponsorCtaBanner />
      </div>
    </AppShell>
  );
}
