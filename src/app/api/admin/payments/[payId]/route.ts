import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminActionError, processServicePaymentDecision } from "@/lib/services/admin";

const paymentDecisionSchema = z.object({
  decision: z.enum(["DISETUJUI", "DITOLAK"]),
  adminNote: z.string().max(400).optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ payId: string }> }
) {
  try {
    const admin = await requireAdmin();
    const { payId } = await context.params;
    const json = await req.json();
    const parsed = paymentDecisionSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Keputusan verifikasi tidak valid" }, { status: 400 });
    }

    await processServicePaymentDecision(prisma, {
      payId,
      adminId: admin.id,
      decision: parsed.data.decision,
      adminNote: parsed.data.adminNote,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError || err instanceof AdminActionError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Gagal memverifikasi pembayaran" }, { status: 500 });
  }
}
