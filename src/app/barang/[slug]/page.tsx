import React from "react";
import crypto from "node:crypto";
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgeCheck, Lock, MapPin } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { recordUniqueProductView } from "@/lib/services/p2p";
import { isBoostCurrentlyActive } from "@/lib/services/catalog";
import { getConditionLabel } from "@/config/master-data";
import { formatRelativeTimeId, formatRupiah } from "@/lib/format";
import { AppShell } from "@/components/layout/AppShell";
import { BrutalBadge } from "@/components/ui/BrutalBadge";
import { BrutalCard } from "@/components/ui/BrutalCard";
import { ProductGallery } from "@/components/catalog/ProductGallery";
import { ProductDetailActions } from "@/components/catalog/ProductDetailActions";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      location: { select: { name: true } },
      images: { orderBy: { sortOrder: "asc" }, take: 1 },
      user: { select: { isActive: true } },
    },
  });

  if (!product || product.status === "DIHAPUS" || !product.user.isActive) {
    return { title: "Barang Tidak Ditemukan" };
  }

  const priceStr = formatRupiah(product.price);
  const title = `${product.title} (${priceStr}) — ${product.location.name}`;
  const description = product.description.slice(0, 155);
  const imageUrl = product.images[0]?.imageUrl || "/images/seed/kasur.svg";

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      images: [{ url: imageUrl }],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await getCurrentUser();

  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      category: true,
      location: true,
      images: { orderBy: { sortOrder: "asc" } },
      user: {
        select: {
          id: true,
          fullName: true,
          isActive: true,
          sellerProfile: {
            select: {
              displayName: true,
              codAreaNote: true,
              hasPaidBadge: true,
              qrisImageUrl: true,
            },
          },
        },
      },
    },
  });

  if (!product || product.status === "DIHAPUS" || !product.user.isActive) {
    notFound();
  }

  let viewerKey = user?.id;
  if (!viewerKey) {
    const h = await headers();
    const rawVisitor = `${h.get("x-forwarded-for") || "local"}:${h.get("user-agent") || "ua"}`;
    viewerKey = `anon_${crypto.createHash("sha256").update(rawVisitor).digest("hex").slice(0, 20)}`;
  }
  await recordUniqueProductView(product.id, viewerKey);

  const isSold = product.status === "TERJUAL";
  const sellerName = product.user.sellerProfile?.displayName || product.user.fullName;
  const codArea = product.user.sellerProfile?.codAreaNote || product.location.name;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description.slice(0, 300),
    image: product.images.map((i) =>
      i.imageUrl.startsWith("http") ? i.imageUrl : `${siteUrl}${i.imageUrl}`
    ),
    offers: {
      "@type": "Offer",
      priceCurrency: "IDR",
      price: product.price,
      availability: isSold
        ? "https://schema.org/OutOfStock"
        : "https://schema.org/InStock",
      url: `${siteUrl}/barang/${product.slug}`,
    },
  };

  return (
    <AppShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#52525B]">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-1 border-2 border-black bg-white px-3 text-black brutal-shadow-sm"
          >
            <ArrowLeft className="h-4 w-4" /> Kembali
          </Link>
          <span>/</span>
          <Link href="/" className="hover:underline">
            Beranda
          </Link>
          <span>/</span>
          <span>{product.category.name}</span>
          <span>/</span>
          <span className="truncate text-black">{product.title}</span>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Column: Gallery & Description */}
          <div className="space-y-6 lg:col-span-7">
            <ProductGallery
              title={product.title}
              images={product.images.map((i) => i.imageUrl)}
              isSold={isSold}
              isPromoted={isBoostCurrentlyActive(product)}
            />

            <BrutalCard className="p-5">
              <h2 className="font-display text-lg font-bold">DESKRIPSI LENGKAP &amp; KONDISI</h2>
              <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#111111]">
                {product.description}
              </div>
            </BrutalCard>
          </div>

          {/* Right Column: Price, Metadata, Actions, Seller, P2P Info */}
          <div className="space-y-5 lg:col-span-5">
            <BrutalCard className="p-5">
              <div className="flex items-center justify-between gap-2 border-2 border-black bg-[#FFD23F] px-4 py-3">
                <span className="font-mono text-2xl font-bold md:text-3xl">
                  {formatRupiah(product.price)}
                </span>
                <BrutalBadge tone={isSold ? "concrete" : "mint"}>{product.status}</BrutalBadge>
              </div>

              <h1 className="mt-4 font-display text-xl font-bold leading-snug md:text-2xl">
                {product.title}
              </h1>

              <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                <div className="border-2 border-black bg-[#FFFDF5] p-2.5">
                  <p className="font-bold uppercase text-[#52525B]">Kategori</p>
                  <p className="mt-0.5 font-bold text-black">{product.category.name}</p>
                </div>
                <div className="border-2 border-black bg-[#FFFDF5] p-2.5">
                  <p className="font-bold uppercase text-[#52525B]">Kondisi</p>
                  <p className="mt-0.5 font-bold text-black">
                    {getConditionLabel(product.condition)}
                  </p>
                </div>
                <div className="border-2 border-black bg-[#FFFDF5] p-2.5">
                  <p className="font-bold uppercase text-[#52525B]">Area Kos</p>
                  <p className="mt-0.5 font-bold text-black">{product.location.name}</p>
                </div>
                <div className="border-2 border-black bg-[#FFFDF5] p-2.5">
                  <p className="font-bold uppercase text-[#52525B]">Ditayangkan</p>
                  <p className="mt-0.5 font-bold text-black">
                    {formatRelativeTimeId(product.createdAt)}
                  </p>
                </div>
              </div>

              <div className="mt-5">
                <ProductDetailActions
                  productId={product.id}
                  productSlug={product.slug}
                  productTitle={product.title}
                  price={product.price}
                  isSold={isSold}
                  isOwner={user?.id === product.userId}
                  isLoggedIn={Boolean(user)}
                  sellerName={sellerName}
                  sellerQrisUrl={user ? product.user.sellerProfile?.qrisImageUrl || null : null}
                />
              </div>
            </BrutalCard>

            {/* Seller Card — No Phone Exposed */}
            <BrutalCard className="p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center border-2 border-black bg-[#74B9FF] font-display text-base font-bold">
                    {sellerName.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="font-display text-base font-bold">{sellerName}</p>
                      {product.user.sellerProfile?.hasPaidBadge && (
                        <BrutalBadge tone="sky">
                          <BadgeCheck className="h-3.5 w-3.5" /> TERVERIFIKASI
                        </BrutalBadge>
                      )}
                    </div>
                    <p className="mt-1 flex items-center gap-1 text-xs text-[#52525B]">
                      <MapPin className="h-3.5 w-3.5 text-black" />
                      {codArea}
                    </p>
                  </div>
                </div>
                <Link
                  href={`/penjual/${product.user.id}`}
                  className="inline-flex min-h-[44px] shrink-0 items-center border-2 border-black bg-white px-3 text-xs font-bold brutal-shadow-sm"
                >
                  Lihat Profil
                </Link>
              </div>
              <p className="mt-3 flex items-center gap-1.5 border-t border-black/15 pt-2.5 text-xs text-[#52525B]">
                <Lock className="h-3.5 w-3.5 shrink-0 text-black" />
                Nomor HP tidak dipublikasikan demi privasi — negosiasi lewat Chat sistem.
              </p>
            </BrutalCard>

            {/* P2P Info Block */}
            <BrutalCard className="p-4">
              <h3 className="font-display text-sm font-bold uppercase">
                Pembayaran P2P (COD / QR Penjual)
              </h3>
              <div className="mt-2.5 flex flex-wrap gap-2">
                <BrutalBadge tone="mint">Tunai COD Kampus</BrutalBadge>
                <BrutalBadge tone={product.user.sellerProfile?.qrisImageUrl ? "sky" : "concrete"}>
                  {product.user.sellerProfile?.qrisImageUrl
                    ? "QRIS Pribadi Penjual"
                    : "Belum Ada QRIS Penjual"}
                </BrutalBadge>
              </div>
              <p className="mt-3 border-2 border-black bg-[#F4F1E8] p-2.5 text-xs text-[#111111]">
                <strong>Disclaimer Non-Escrow:</strong> MarketLayo tidak menahan dana transaksi.
                Tanya penjual lewat chat terlebih dahulu jika masih ragu, lalu klik{" "}
                <strong>Ajukan Beli →</strong> saat siap bertransaksi.
              </p>
            </BrutalCard>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
