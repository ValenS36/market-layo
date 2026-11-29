import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteStoredFile } from "@/lib/storage";
import {
  AdminActionError,
  processSellerVerificationDecision,
} from "@/lib/services/admin";

const sellerDecisionSchema = z.object({
  action: z.enum(["APPROVE", "REJECT", "DELETE_KTP", "TOGGLE_ACTIVE"]),
  reason: z.string().max(300).optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ userId: string }> }
) {
  try {
    const admin = await requireAdmin();
    const { userId } = await context.params;
    const json = await req.json();
    const parsed = sellerDecisionSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Aksi tidak valid" }, { status: 400 });
    }

    const res = await processSellerVerificationDecision(prisma, {
      sellerUserId: userId,
      adminId: admin.id,
      action: parsed.data.action,
      reason: parsed.data.reason,
    });

    if (res.deletedDocPath) {
      await deleteStoredFile("private", res.deletedDocPath).catch(() => {});
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError || err instanceof AdminActionError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Gagal memproses penjual" }, { status: 500 });
  }
}
