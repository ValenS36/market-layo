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
  const imageUrl = product.images[0]?.imageUrl || "/images/seed/kasur-1.jpg";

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

  const existingBuyerTx = user
    ? await prisma.p2PTransaction.findFirst({
        where: {
          productId: product.id,
          buyerId: user.id,
          paymentStatus: { in: ["MENUNGGU_COD", "MENUNGGU_KONFIRMASI"] },
        },
        select: { id: true, paymentStatus: true },
      })
    : null;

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
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#64748B]">
          <Link
            href="/"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-white px-3.5 text-[#0F172A] shadow-xs transition-colors hover:bg-[#F8FAFC]"
          >
            <ArrowLeft className="h-4 w-4" /> Kembali
          </Link>
          <span>/</span>
          <Link href="/" className="hover:text-[#2563EB] hover:underline">
            Beranda
          </Link>
          <span>/</span>
          <span>{product.category.name}</span>
          <span>/</span>
          <span className="truncate text-[#0F172A]">{product.title}</span>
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

            <BrutalCard className="p-5 md:p-6">
              <h2 className="text-base font-bold text-[#0F172A] md:text-lg">
                Deskripsi Lengkap &amp; Kondisi
              </h2>
              <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#334155]">
                {product.description}
              </div>
            </BrutalCard>
          </div>

          {/* Right Column: Price, Metadata, Actions, Seller, P2P Info */}
          <div className="space-y-5 lg:col-span-5">
            <BrutalCard className="p-5 md:p-6">
              <div className="flex items-center justify-between gap-2 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-4 py-3">
                <span className="font-mono text-2xl font-bold text-[#0F172A] md:text-3xl">
                  {formatRupiah(product.price)}
                </span>
                <BrutalBadge tone={isSold ? "concrete" : "mint"}>{product.status}</BrutalBadge>
              </div>

              <h1 className="mt-4 text-xl font-bold leading-snug text-[#0F172A] md:text-2xl">
                {product.title}
              </h1>

              <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                    Kategori
                  </p>
                  <p className="mt-0.5 font-semibold text-[#0F172A]">{product.category.name}</p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                    Kondisi
                  </p>
                  <p className="mt-0.5 font-semibold text-[#0F172A]">
                    {getConditionLabel(product.condition)}
                  </p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                    Area Kos
                  </p>
                  <p className="mt-0.5 font-semibold text-[#0F172A]">{product.location.name}</p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                    Ditayangkan
                  </p>
                  <p className="mt-0.5 font-semibold text-[#0F172A]">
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
                  existingPurchaseStatus={
                    existingBuyerTx?.paymentStatus === "MENUNGGU_COD" ||
                    existingBuyerTx?.paymentStatus === "MENUNGGU_KONFIRMASI"
                      ? existingBuyerTx.paymentStatus
                      : null
                  }
                />
              </div>
            </BrutalCard>

            {/* Seller Card — No Phone Exposed */}
            <BrutalCard className="p-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-sm font-bold text-white shadow-xs">
                    {sellerName.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="text-base font-bold text-[#0F172A]">{sellerName}</p>
                      {product.user.sellerProfile?.hasPaidBadge && (
                        <BrutalBadge tone="sky">
                          <BadgeCheck className="h-3.5 w-3.5" /> Terverifikasi
                        </BrutalBadge>
                      )}
                    </div>
                    <p className="mt-1 flex items-center gap-1 text-xs text-[#64748B]">
                      <MapPin className="h-3.5 w-3.5 text-[#2563EB]" />
                      {codArea}
                    </p>
                  </div>
                </div>
                <Link
                  href={`/penjual/${product.user.id}`}
                  className="inline-flex min-h-[40px] shrink-0 items-center rounded-full border border-[#E2E8F0] bg-white px-3.5 text-xs font-semibold text-[#0F172A] shadow-xs transition-colors hover:bg-[#F8FAFC]"
                >
                  Lihat Profil
                </Link>
              </div>
              <p className="mt-3.5 flex items-center gap-1.5 border-t border-[#F1F5F9] pt-3 text-xs text-[#64748B]">
                <Lock className="h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
                Nomor HP tidak dipublikasikan demi privasi — negosiasi lewat Chat sistem.
              </p>
            </BrutalCard>

            {/* P2P Info Block */}
            <BrutalCard className="p-5">
              <h3 className="text-sm font-bold text-[#0F172A]">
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
              <p className="mt-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs leading-relaxed text-[#334155]">
                <strong className="text-[#0F172A]">Disclaimer Non-Escrow:</strong> MarketLayo tidak
                menahan dana transaksi. Tanya penjual lewat chat terlebih dahulu jika masih ragu,
                lalu klik <strong className="text-[#0F172A]">Ajukan Beli →</strong> saat siap
                bertransaksi.
              </p>
            </BrutalCard>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
