import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { assertChatParticipant, ChatRuleError } from "@/lib/services/chat";

const sendMessageSchema = z.object({
  body: z.string().trim().min(1, "Pesan tidak boleh kosong").max(2000),
});

export async function GET(
  _req: Request,
  context: { params: Promise<{ roomId: string }> }
) {
  try {
    const user = await requireUser();
    const { roomId } = await context.params;

    const room = await prisma.chatRoom.findUnique({
      where: { id: roomId },
      select: { id: true, buyerId: true, sellerId: true },
    });
    if (!room) {
      return NextResponse.json({ error: "Ruang chat tidak ditemukan" }, { status: 404 });
    }
    assertChatParticipant(room, user.id);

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

    return NextResponse.json({ messages });
  } catch (err) {
    if (err instanceof AuthError || err instanceof ChatRuleError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Fetch messages error:", err);
    return NextResponse.json({ error: "Gagal memuat pesan" }, { status: 500 });
  }
}

export async function POST(
  req: Request,
  context: { params: Promise<{ roomId: string }> }
) {
  try {
    const user = await requireUser();
    const { roomId } = await context.params;

    const room = await prisma.chatRoom.findUnique({
      where: { id: roomId },
      select: { id: true, buyerId: true, sellerId: true },
    });
    if (!room) {
      return NextResponse.json({ error: "Ruang chat tidak ditemukan" }, { status: 404 });
    }
    assertChatParticipant(room, user.id);

    const json = await req.json();
    const parsed = sendMessageSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Pesan tidak valid" },
        { status: 400 }
      );
    }

    const message = await prisma.$transaction(async (tx) => {
      const created = await tx.chatMessage.create({
        data: {
          roomId,
          senderId: user.id,
          body: parsed.data.body,
          isRead: false,
        },
      });
      await tx.chatRoom.update({
        where: { id: roomId },
        data: {
          lastMessage: parsed.data.body.slice(0, 160),
          lastMessageAt: new Date(),
        },
      });
      return created;
    });

    return NextResponse.json({ message }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError || err instanceof ChatRuleError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Send message error:", err);
    return NextResponse.json({ error: "Gagal mengirim pesan" }, { status: 500 });
  }
}
