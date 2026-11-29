import React from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/layout/AppShell";
import { ChatInboxClient, type InboxRoomItem } from "@/components/chat/ChatInboxClient";

export const dynamic = "force-dynamic";

export default async function ChatInboxPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/chat");
  }

  const rows = await prisma.chatRoom.findMany({
    where: {
      OR: [{ buyerId: user.id }, { sellerId: user.id }],
    },
    orderBy: { lastMessageAt: "desc" },
    include: {
      product: {
        select: {
          title: true,
          price: true,
          images: { orderBy: { sortOrder: "asc" }, take: 1 },
        },
      },
      timelinePost: {
        select: {
          postType: true,
          title: true,
          budgetEstimate: true,
        },
      },
      buyer: { select: { id: true, fullName: true } },
      seller: {
        select: {
          id: true,
          fullName: true,
          sellerProfile: { select: { displayName: true, hasPaidBadge: true } },
        },
      },
      messages: {
        where: { isRead: false, senderId: { not: user.id } },
        select: { id: true },
      },
    },
  });

  const rooms: InboxRoomItem[] = rows.map((r) => {
    const iAmBuyer = r.buyerId === user.id;
    const peerName = iAmBuyer
      ? r.seller.sellerProfile?.displayName || r.seller.fullName
      : r.buyer.fullName;
    const isDicari = r.timelinePost?.postType === "DICARI" && !r.product;

    return {
      id: r.id,
      peerName,
      peerHasBadge: iAmBuyer ? Boolean(r.seller.sellerProfile?.hasPaidBadge) : false,
      contextTitle: r.product?.title || r.timelinePost?.title || "Percakapan MarketLayo",
      contextPriceOrBudget: r.product?.price ?? r.timelinePost?.budgetEstimate ?? null,
      contextType: isDicari ? "DICARI" : "DIJUAL",
      thumbnailUrl: r.product?.images[0]?.imageUrl || null,
      lastMessage: r.lastMessage,
      lastMessageAt: r.lastMessageAt.toISOString(),
      unreadCount: r.messages.length,
    };
  });

  return (
    <AppShell>
      <ChatInboxClient rooms={rooms} />
    </AppShell>
  );
}
