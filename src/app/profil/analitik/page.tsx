import React from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { buildSellerAnalyticsSummary } from "@/lib/services/analytics";
import { isBoostCurrentlyActive } from "@/lib/services/catalog";
import { AppShell } from "@/components/layout/AppShell";
import { SellerAnalyticsClient } from "@/components/seller/SellerAnalyticsClient";

export const dynamic = "force-dynamic";

export default async function SellerAnalyticsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/profil/analitik");
  if (!user.isSeller) redirect("/profil");

  const products = await prisma.product.findMany({
    where: { userId: user.id, status: { not: "DIHAPUS" } },
    orderBy: { createdAt: "desc" },
    include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } },
  });

  const productIds = products.map((p) => p.id);
  const since30 = new Date(Date.now() - 30 * 86400000);

  const [views, chats, completedTxs] = productIds.length
    ? await Promise.all([
        prisma.productView.findMany({
          where: { productId: { in: productIds }, createdAt: { gte: since30 } },
          select: { productId: true, viewedDate: true },
        }),
        prisma.chatRoom.findMany({
          where: { sellerId: user.id, productId: { in: productIds } },
          select: { productId: true, createdAt: true },
        }),
        prisma.p2PTransaction.findMany({
          where: {
            sellerId: user.id,
            paymentStatus: "TERJUAL",
            confirmedAt: { not: null },
          },
          include: { product: { select: { price: true } } },
        }),
      ])
    : [[], [], []];

  const mappedProducts = products.map((p) => ({
    id: p.id,
    title: p.title,
    price: p.price,
    status: p.status,
    isPromoted: isBoostCurrentlyActive(p),
    thumbnailUrl: p.images[0]?.imageUrl || "/images/seed/kasur-1.jpg",
  }));

  const mappedTxs = completedTxs.map((t) => ({
    productId: t.productId,
    amount: t.product.price,
    confirmedAt: t.confirmedAt!,
  }));

  const summary7 = buildSellerAnalyticsSummary({
    rangeDays: 7,
    products: mappedProducts,
    views,
    chats,
    completedTxs: mappedTxs,
  });

  const summary30 = buildSellerAnalyticsSummary({
    rangeDays: 30,
    products: mappedProducts,
    views,
    chats,
    completedTxs: mappedTxs,
  });

  return (
    <AppShell>
      <SellerAnalyticsClient summary7={summary7} summary30={summary30} />
    </AppShell>
  );
}
