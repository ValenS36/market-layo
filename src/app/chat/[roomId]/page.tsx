import React from "react";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/layout/AppShell";
import { ChatRoomClient } from "@/components/chat/ChatRoomClient";

export const dynamic = "force-dynamic";

export default async function ChatRoomPage({
  params,
}: {
  params: Promise<{ roomId: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/chat");
  }

  const { roomId } = await params;
  const room = await prisma.chatRoom.findUnique({
    where: { id: roomId },
    include: {
      product: {
        select: {
          slug: true,
          title: true,
          price: true,
          status: true,
          images: { orderBy: { sortOrder: "asc" }, take: 1 },
        },
      },
      timelinePost: {
        select: {
          postType: true,
          title: true,
          budgetEstimate: true,
          status: true,
        },
      },
      buyer: { select: { id: true, fullName: true } },
      seller: {
        select: {
          id: true,
          fullName: true,
          sellerProfile: { select: { displayName: true } },
        },
      },
    },
  });

  if (!room || (room.buyerId !== user.id && room.sellerId !== user.id)) {
    notFound();
  }

  await prisma.chatMessage.updateMany({
    where: { roomId, senderId: { not: user.id }, isRead: false },
    data: { isRead: true },
  });

  const latestDesc = await prisma.chatMessage.findMany({
    where: { roomId },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  const messages = latestDesc.reverse();

  const peerName =
    room.buyerId === user.id
      ? room.seller.sellerProfile?.displayName || room.seller.fullName
      : room.buyer.fullName;

  const isDicari = room.timelinePost?.postType === "DICARI" && !room.product;

  return (
    <AppShell>
      <ChatRoomClient
        roomId={room.id}
        currentUserId={user.id}
        peerName={peerName}
        contextBanner={{
          type: isDicari ? "DICARI" : "DIJUAL",
          title: room.product?.title || room.timelinePost?.title || "Percakapan MarketLayo",
          priceOrBudget: room.product?.price ?? room.timelinePost?.budgetEstimate ?? null,
          statusLabel: room.product?.status || room.timelinePost?.status || "AKTIF",
          linkHref: room.product ? `/barang/${room.product.slug}` : "/linimasa",
          thumbnailUrl: room.product?.images[0]?.imageUrl || null,
        }}
        initialMessages={messages.map((m) => ({
          id: m.id,
          senderId: m.senderId,
          body: m.body,
          createdAt: m.createdAt.toISOString(),
        }))}
      />
    </AppShell>
  );
}
