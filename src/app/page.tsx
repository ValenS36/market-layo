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
        <section className="flex flex-col justify-between gap-5 rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB] p-6 text-white shadow-md md:flex-row md:items-center md:p-8">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full border border-white/20 bg-white/15 px-3 py-1 text-[11px] font-semibold tracking-wide text-white backdrop-blur-xs">
                Wilayah Indralaya • UNSRI
              </span>
              <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-wide text-[#DBEAFE] backdrop-blur-xs">
                P2P COD / QRIS Langsung
              </span>
            </div>
            <h1 className="mt-3 text-2xl font-bold leading-tight tracking-[-0.02em] text-white md:text-3xl">
              Katalog Barang Bekas Kos &amp; Kampus
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#CBD5E1]">
              Cari perabotan kos, laptop, buku kuliah &amp; perlengkapan di sekitar Indralaya
              dengan status jelas tanpa nomor HP terbuka.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2.5">
            <Link
              href="/linimasa"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-white/25 bg-white/15 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-xs brutal-interactive hover:bg-white/25 brutal-press"
            >
              Buka Linimasa
            </Link>
            <Link
              href="/posting/baru"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#0F172A] shadow-sm brutal-interactive hover:bg-[#F8FAFC] brutal-hover-lift brutal-press"
            >
              + Posting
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
          <section className="space-y-3 rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF]/70 p-4 md:p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BrutalBadge tone="sky">★ Dipromosikan (Boost)</BrutalBadge>
                <span className="text-xs font-semibold text-[#475569]">Tampil Prioritas</span>
              </div>
              <Link
                href="/barang-saya"
                className="text-xs font-semibold text-[#2563EB] hover:underline"
              >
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
            <h2 className="text-xl font-bold tracking-[-0.015em] text-[#0F172A]">
              {hasFilter ? `Hasil Pencarian (${products.length})` : "Katalog Terbaru"}
            </h2>
            <span className="font-mono text-xs font-semibold text-[#64748B]">
              {products.length} barang ditampilkan
            </span>
          </div>

          {products.length === 0 ? (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center brutal-shadow-md">
              <h3 className="text-lg font-bold text-[#0F172A]">
                Barang yang kamu cari belum ada di katalog
              </h3>
              <p className="mt-1 text-sm text-[#64748B]">
                Coba ubah filter atau buat postingan <strong>DICARI</strong> di Linimasa agar
                penjual Indralaya bisa langsung menawarkan ke kamu!
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-3">
                <Link href="/">
                  <BrutalButton variant="white">Reset Pencarian</BrutalButton>
                </Link>
                <Link href="/posting/baru?type=dicari">
                  <BrutalButton variant="yellow">+ Buat Postingan DICARI</BrutalButton>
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
