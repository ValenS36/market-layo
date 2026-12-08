import React from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { pickRotatingSponsors } from "@/lib/sponsor-rotation";
import { AppShell } from "@/components/layout/AppShell";
import { TimelineFeed } from "@/components/timeline/TimelineFeed";
import type { TimelineCardItem } from "@/components/timeline/TimelineCard";

export const metadata: Metadata = {
  title: "Linimasa Komunitas Indralaya (DIJUAL & DICARI)",
  description:
    "Feed kronologis penawaran DIJUAL dan permintaan DICARI barang bekas mahasiswa UNSRI & warga Indralaya.",
};

export const dynamic = "force-dynamic";

export default async function LinimasaPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const activeType = typeof sp.type === "string" ? sp.type : "semua";
  const activeCategory = typeof sp.category === "string" ? sp.category : "semua";
  const activeLocation = typeof sp.location === "string" ? sp.location : "semua";

  const user = await getCurrentUser();

  const [rows, sponsors] = await Promise.all([
    prisma.timelinePost.findMany({
      where: {
        status: "AKTIF",
        user: { isActive: true },
        ...(activeType === "DIJUAL" || activeType === "DICARI" ? { postType: activeType } : {}),
        ...(activeCategory !== "semua" ? { category: { slug: activeCategory } } : {}),
        ...(activeLocation !== "semua" ? { location: { slug: activeLocation } } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 40,
      include: {
        category: { select: { name: true } },
        location: { select: { name: true } },
        user: {
          select: {
            id: true,
            fullName: true,
            sellerProfile: { select: { displayName: true, hasPaidBadge: true } },
          },
        },
        product: {
          include: {
            images: { orderBy: { sortOrder: "asc" }, take: 1 },
          },
        },
        _count: {
          select: { likes: true, comments: true },
        },
        likes: user
          ? {
              where: { userId: user.id },
              select: { id: true },
            }
          : false,
        comments: {
          where: { user: { isActive: true } },
          orderBy: { createdAt: "asc" },
          take: 20,
          include: {
            user: {
              select: {
                id: true,
                fullName: true,
                sellerProfile: { select: { displayName: true, hasPaidBadge: true } },
              },
            },
          },
        },
      },
    }),
    prisma.sponsorAd.findMany({
      where: {
        status: "AKTIF",
        placement: { in: ["LINIMASA", "KEDUANYA"] },
        OR: [{ endAt: null }, { endAt: { gt: new Date() } }],
      },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  const posts: TimelineCardItem[] = rows.map((row) => ({
    id: row.id,
    postType: row.postType,
    title: row.title,
    description: row.description,
    budgetEstimate: row.budgetEstimate,
    backgroundStyle: row.backgroundStyle,
    shareCount: row.shareCount,
    likeCount: row._count.likes,
    likedByMe: Array.isArray(row.likes) && row.likes.length > 0,
    commentCount: row._count.comments,
    comments: row.comments.map((c) => ({
      id: c.id,
      body: c.body,
      createdAt: c.createdAt.toISOString(),
      authorId: c.user.id,
      authorName: c.user.sellerProfile?.displayName || c.user.fullName,
      authorVerifiedBadge: Boolean(c.user.sellerProfile?.hasPaidBadge),
    })),
    createdAt: row.createdAt.toISOString(),
    categoryName: row.category.name,
    locationName: row.location.name,
    authorId: row.user.id,
    authorName: row.user.sellerProfile?.displayName || row.user.fullName,
    authorVerifiedBadge: Boolean(row.user.sellerProfile?.hasPaidBadge),
    product: row.product
      ? {
          id: row.product.id,
          slug: row.product.slug,
          price: row.product.price,
          status: row.product.status,
          thumbnailUrl: row.product.images[0]?.imageUrl || "/images/seed/kasur-1.jpg",
        }
      : null,
  }));

  const rotatedSponsors = pickRotatingSponsors(sponsors, sponsors.length);

  return (
    <AppShell>
      <TimelineFeed
        posts={posts}
        sponsors={rotatedSponsors}
        currentUserId={user?.id}
        currentUserName={user?.fullName || null}
        activeType={activeType}
        activeCategory={activeCategory}
        activeLocation={activeLocation}
      />
    </AppShell>
  );
}
