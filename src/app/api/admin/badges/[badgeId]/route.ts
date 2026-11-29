import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminActionError, revokeSellerBadge } from "@/lib/services/admin";

const badgePatchSchema = z.object({
  action: z.literal("REVOKE"),
  adminNote: z.string().max(300).optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ badgeId: string }> }
) {
  try {
    await requireAdmin();
    const { badgeId } = await context.params;
    const json = await req.json();
    const parsed = badgePatchSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Aksi lencana tidak valid" }, { status: 400 });
    }

    await revokeSellerBadge(prisma, {
      badgeId,
      adminNote: parsed.data.adminNote,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError || err instanceof AdminActionError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Gagal mencabut lencana" }, { status: 500 });
  }
}
