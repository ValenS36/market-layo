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
