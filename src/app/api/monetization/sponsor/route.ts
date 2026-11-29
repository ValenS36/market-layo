import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createSponsorSubmission, MonetizationError } from "@/lib/services/monetization";
import {
  isValidPrivateStoragePath,
  isValidPublicMediaUrl,
  sanitizeExternalOrLocalUrl,
} from "@/lib/validators/safe-paths";

const sponsorSchema = z.object({
  businessName: z.string().trim().min(2, "Nama usaha minimal 2 karakter").max(100),
  businessType: z.string().trim().min(2, "Jenis usaha wajib diisi").max(60),
  packageTier: z.enum(["W1", "M1", "M3"]),
  placement: z.enum(["BERANDA", "LINIMASA", "KEDUANYA"]),
  bannerImageUrl: z.string().refine(isValidPublicMediaUrl, "URL banner iklan tidak valid"),
  targetUrl: z.string().trim().min(1),
  proofStoragePath: z.string().min(1, "Bukti transfer QR platform wajib diunggah"),
});

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const json = await req.json();
    const parsed = sponsorSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data pengajuan sponsor tidak valid" },
        { status: 400 }
      );
    }

    let safeTargetUrl: string;
    try {
      safeTargetUrl = sanitizeExternalOrLocalUrl(parsed.data.targetUrl);
    } catch (e) {
      return NextResponse.json(
        { error: e instanceof Error ? e.message : "Tautan tujuan tidak valid" },
        { status: 400 }
      );
    }

    if (!isValidPrivateStoragePath(parsed.data.proofStoragePath, "payment-proofs", user.id)) {
      return NextResponse.json({ error: "Path bukti transfer tidak valid" }, { status: 400 });
    }

    const result = await createSponsorSubmission(prisma, {
      userId: user.id,
      ...parsed.data,
      targetUrl: safeTargetUrl,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError || err instanceof MonetizationError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Gagal mengirim pengajuan iklan sponsor" }, { status: 500 });
  }
}
