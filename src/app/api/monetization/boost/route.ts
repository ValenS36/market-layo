import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireSeller } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createBoostSubmission, MonetizationError } from "@/lib/services/monetization";
import { isValidPrivateStoragePath } from "@/lib/validators/safe-paths";

const boostSchema = z.object({
  productId: z.string().min(1),
  packageTier: z.enum(["W1", "M1", "M3"]),
  proofStoragePath: z.string().min(1, "Bukti transfer QR platform wajib diunggah"),
});

export async function POST(req: Request) {
  try {
    const seller = await requireSeller();
    const json = await req.json();
    const parsed = boostSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data pengajuan Boost tidak valid" },
        { status: 400 }
      );
    }

    if (!isValidPrivateStoragePath(parsed.data.proofStoragePath, "payment-proofs", seller.id)) {
      return NextResponse.json({ error: "Path bukti transfer tidak valid" }, { status: 400 });
    }

    const result = await createBoostSubmission(prisma, {
      userId: seller.id,
      productId: parsed.data.productId,
      packageTier: parsed.data.packageTier,
      proofStoragePath: parsed.data.proofStoragePath,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError || err instanceof MonetizationError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Gagal mengajukan Boost" }, { status: 500 });
  }
}
