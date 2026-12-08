import React from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isBoostCurrentlyActive } from "@/lib/services/catalog";
import { AppShell } from "@/components/layout/AppShell";
import {
  MyProductsClient,
  type IncomingP2PItem,
  type ManagedProductItem,
} from "@/components/seller/MyProductsClient";

export const dynamic = "force-dynamic";

export default async function BarangSayaPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/barang-saya");
  if (!user.isSeller) redirect("/daftar-penjual");

  const [incomingRows, productRows] = await Promise.all([
    prisma.p2PTransaction.findMany({
      where: {
        sellerId: user.id,
        paymentStatus: { in: ["MENUNGGU_COD", "MENUNGGU_KONFIRMASI"] },
      },
      orderBy: { createdAt: "desc" },
      include: {
        buyer: { select: { fullName: true } },
        product: { select: { id: true, title: true, price: true } },
      },
    }),
    prisma.product.findMany({
      where: { userId: user.id, status: { not: "DIHAPUS" } },
      orderBy: { createdAt: "desc" },
      include: {
        category: { select: { name: true } },
        location: { select: { name: true } },
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
      },
    }),
  ]);

  const incomingP2P: IncomingP2PItem[] = incomingRows.map((row) => ({
    id: row.id,
    productId: row.productId,
    productTitle: row.product.title,
    productPrice: row.product.price,
    buyerId: row.buyerId,
    buyerName: row.buyer.fullName,
    paymentMethod: row.paymentMethod,
    paymentStatus: row.paymentStatus,
    proofStoragePath: row.proofStoragePath,
    buyerNote: row.buyerNote,
    createdAt: row.createdAt.toISOString(),
  }));

  const products: ManagedProductItem[] = productRows.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    price: p.price,
    status: p.status,
    isPromoted: isBoostCurrentlyActive(p),
    thumbnailUrl: p.images[0]?.imageUrl || "/images/seed/kasur-1.jpg",
    locationName: p.location.name,
    categoryName: p.category.name,
  }));

  return (
    <AppShell>
      <MyProductsClient incomingP2P={incomingP2P} products={products} />
    </AppShell>
  );
}
