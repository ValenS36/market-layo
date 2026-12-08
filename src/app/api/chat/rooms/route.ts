import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  buildChatRoomKey,
  ChatRuleError,
  validateStartChat,
} from "@/lib/services/chat";

const startRoomSchema = z.object({
  productId: z.string().optional(),
  buyerId: z.string().optional(),
  timelinePostId: z.string().optional(),
});

export async function GET() {
  try {
    const user = await requireUser();
    const rooms = await prisma.chatRoom.findMany({
      where: {
        OR: [{ buyerId: user.id }, { sellerId: user.id }],
      },
      orderBy: { lastMessageAt: "desc" },
      include: {
        product: {
          select: {
            id: true,
            slug: true,
            title: true,
            price: true,
            status: true,
            images: { orderBy: { sortOrder: "asc" }, take: 1 },
          },
        },
        timelinePost: {
          select: {
            id: true,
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
            sellerProfile: { select: { displayName: true, hasPaidBadge: true } },
          },
        },
        messages: {
          where: { isRead: false, senderId: { not: user.id } },
          select: { id: true },
        },
      },
    });

    return NextResponse.json({ rooms });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Get chat rooms error:", err);
    return NextResponse.json({ error: "Gagal memuat inbox chat" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const json = await req.json();
    const parsed = startRoomSchema.safeParse(json);
    if (!parsed.success || (!parsed.data.productId && !parsed.data.timelinePostId)) {
      return NextResponse.json(
        { error: "Tentukan productId atau timelinePostId" },
        { status: 400 }
      );
    }

    if (parsed.data.productId) {
      const product = await prisma.product.findUnique({
        where: { id: parsed.data.productId },
        select: { id: true, userId: true, status: true, user: { select: { isActive: true } } },
      });
      if (!product || product.status === "DIHAPUS" || !product.user.isActive) {
        return NextResponse.json({ error: "Produk tidak tersedia" }, { status: 404 });
      }

      let buyerId: string;
      const sellerId = product.userId;

      if (parsed.data.buyerId && user.id === product.userId) {
        validateStartChat({ currentUserId: user.id, targetOwnerId: parsed.data.buyerId });
        const targetBuyer = await prisma.user.findUnique({
          where: { id: parsed.data.buyerId },
          select: { id: true, isActive: true },
        });
        if (!targetBuyer || !targetBuyer.isActive) {
          return NextResponse.json({ error: "Pembeli tidak tersedia" }, { status: 404 });
        }
        buyerId = targetBuyer.id;
      } else {
        validateStartChat({ currentUserId: user.id, targetOwnerId: product.userId });
        buyerId = user.id;
      }

      const roomKey = buildChatRoomKey({
        kind: "PRODUCT",
        productId: product.id,
        buyerId,
        sellerId,
      });

      const room = await prisma.chatRoom.upsert({
        where: { roomKey },
        update: {},
        create: {
          roomKey,
          productId: product.id,
          buyerId,
          sellerId,
        },
      });
      return NextResponse.json({ room });
    }

    const timeline = await prisma.timelinePost.findUnique({
      where: { id: parsed.data.timelinePostId! },
      select: {
        id: true,
        userId: true,
        postType: true,
        productId: true,
        status: true,
        user: { select: { isActive: true } },
      },
    });
    if (!timeline || timeline.status !== "AKTIF" || !timeline.user.isActive) {
      return NextResponse.json({ error: "Postingan linimasa tidak tersedia" }, { status: 404 });
    }

    validateStartChat({ currentUserId: user.id, targetOwnerId: timeline.userId });

    // For DICARI post: timeline.userId is the requester (buyerId), current user is offering (sellerId)
    const isDicari = timeline.postType === "DICARI";
    const buyerId = isDicari ? timeline.userId : user.id;
    const sellerId = isDicari ? user.id : timeline.userId;

    const roomKey = isDicari
      ? buildChatRoomKey({
          kind: "DICARI",
          timelinePostId: timeline.id,
          buyerId,
          sellerId,
        })
      : buildChatRoomKey({
          kind: "PRODUCT",
          productId: timeline.productId || timeline.id,
          buyerId,
          sellerId,
        });

    const room = await prisma.chatRoom.upsert({
      where: { roomKey },
      update: {},
      create: {
        roomKey,
        timelinePostId: timeline.id,
        productId: timeline.productId,
        buyerId,
        sellerId,
      },
    });
    return NextResponse.json({ room });
  } catch (err) {
    if (err instanceof AuthError || err instanceof ChatRuleError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Start chat room error:", err);
    return NextResponse.json({ error: "Gagal memulai ruang chat" }, { status: 500 });
  }
}
