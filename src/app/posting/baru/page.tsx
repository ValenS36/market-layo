import React from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/layout/AppShell";
import {
  CreatePostClient,
  type SellerSelectableProduct,
} from "@/components/timeline/CreatePostClient";

export const dynamic = "force-dynamic";

export default async function PostingBaruPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/posting/baru");
  }

  const sp = await searchParams;
  const rawType = typeof sp.type === "string" ? sp.type.toUpperCase() : "DICARI";
  const initialTab = rawType === "DIJUAL" ? "DIJUAL" : "DICARI";
  const initialProductId = typeof sp.productId === "string" ? sp.productId : undefined;
  const initialBg = typeof sp.bg === "string" ? sp.bg : undefined;

  const sellerProfile = await prisma.sellerProfile.findUnique({
    where: { userId: user.id },
    select: { verificationStatus: true },
  });

  let sellerProducts: SellerSelectableProduct[] = [];
  if (user.isSeller) {
    const owned = await prisma.product.findMany({
      where: { userId: user.id, status: "TERSEDIA" },
      orderBy: { createdAt: "desc" },
      include: {
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
        timelinePosts: {
          where: { postType: "DIJUAL", status: "AKTIF" },
          select: { id: true },
        },
      },
    });
    sellerProducts = owned.map((p) => ({
      id: p.id,
      title: p.title,
      price: p.price,
      thumbnailUrl: p.images[0]?.imageUrl || "/images/seed/kasur-1.jpg",
      hasActiveTimelinePost: p.timelinePosts.length > 0,
    }));
  }

  return (
    <AppShell>
      <CreatePostClient
        initialTab={initialTab}
        initialProductId={initialProductId}
        initialBg={initialBg}
        isSeller={user.isSeller}
        sellerVerificationStatus={sellerProfile?.verificationStatus || null}
        sellerProducts={sellerProducts}
      />
    </AppShell>
  );
}
