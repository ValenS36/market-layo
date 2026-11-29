import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminActionError, processModerationDecision } from "@/lib/services/admin";

const moderationSchema = z.object({
  action: z.enum(["DELETE_CONTENT", "IGNORE", "DEACTIVATE_USER"]),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ reportId: string }> }
) {
  try {
    const admin = await requireAdmin();
    const { reportId } = await context.params;
    const json = await req.json();
    const parsed = moderationSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Aksi moderasi tidak valid" }, { status: 400 });
    }

    await processModerationDecision(prisma, {
      reportId,
      adminId: admin.id,
      action: parsed.data.action,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError || err instanceof AdminActionError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Gagal memproses laporan" }, { status: 500 });
  }
}
