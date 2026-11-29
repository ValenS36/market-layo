import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireSeller } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createBadgeSubmission, MonetizationError } from "@/lib/services/monetization";
import { isValidPrivateStoragePath } from "@/lib/validators/safe-paths";

const badgeSchema = z.object({
  proofStoragePath: z.string().min(1, "Bukti pembayaran Rp15.000 wajib diunggah"),
});

export async function POST(req: Request) {
  try {
    const seller = await requireSeller();
    const json = await req.json();
    const parsed = badgeSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Bukti pembayaran tidak valid" },
        { status: 400 }
      );
    }

    if (!isValidPrivateStoragePath(parsed.data.proofStoragePath, "payment-proofs", seller.id)) {
      return NextResponse.json({ error: "Path bukti transfer tidak valid" }, { status: 400 });
    }

    const result = await createBadgeSubmission(prisma, {
      userId: seller.id,
      proofStoragePath: parsed.data.proofStoragePath,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError || err instanceof MonetizationError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Gagal mengajukan Lencana Terverifikasi" }, { status: 500 });
  }
}
