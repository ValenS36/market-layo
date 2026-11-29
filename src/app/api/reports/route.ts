import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const createReportSchema = z.object({
  targetType: z.enum(["PRODUCT", "TIMELINE", "CHAT_ROOM"]),
  targetId: z.string().min(1),
  reason: z.string().trim().min(3, "Pilih alasan pelaporan").max(120),
  detail: z.string().trim().max(1000).optional(),
});

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const json = await req.json();
    const parsed = createReportSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Laporan tidak valid" },
        { status: 400 }
      );
    }

    const { targetType, targetId, reason, detail } = parsed.data;

    if (targetType === "PRODUCT") {
      const exists = await prisma.product.findUnique({ where: { id: targetId }, select: { id: true } });
      if (!exists) return NextResponse.json({ error: "Produk tidak ditemukan" }, { status: 404 });
    } else if (targetType === "TIMELINE") {
      const exists = await prisma.timelinePost.findUnique({ where: { id: targetId }, select: { id: true } });
      if (!exists) return NextResponse.json({ error: "Postingan tidak ditemukan" }, { status: 404 });
    } else if (targetType === "CHAT_ROOM") {
      const room = await prisma.chatRoom.findUnique({
        where: { id: targetId },
        select: { id: true, buyerId: true, sellerId: true },
      });
      if (!room) return NextResponse.json({ error: "Ruang chat tidak ditemukan" }, { status: 404 });
      if (room.buyerId !== user.id && room.sellerId !== user.id) {
        return NextResponse.json({ error: "Anda bukan peserta ruang chat ini" }, { status: 403 });
      }
    }

    const report = await prisma.postReport.create({
      data: {
        targetType,
        productId: targetType === "PRODUCT" ? targetId : null,
        timelinePostId: targetType === "TIMELINE" ? targetId : null,
        chatRoomId: targetType === "CHAT_ROOM" ? targetId : null,
        reporterId: user.id,
        reason,
        detail: detail || null,
        status: "BARU",
      },
    });

    return NextResponse.json({ report }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Create report error:", err);
    return NextResponse.json({ error: "Gagal mengirim laporan" }, { status: 500 });
  }
}
