import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getPackageDurationDays } from "@/config/pricing";
import { isValidPublicMediaUrl, sanitizeExternalOrLocalUrl } from "@/lib/validators/safe-paths";

const createManualAdSchema = z.object({
  businessName: z.string().trim().min(2).max(100),
  businessType: z.string().trim().min(2).max(60),
  packageTier: z.enum(["W1", "M1", "M3"]),
  placement: z.enum(["BERANDA", "LINIMASA", "KEDUANYA"]),
  bannerImageUrl: z.string().refine(isValidPublicMediaUrl, "URL banner tidak valid"),
  targetUrl: z.string().trim().min(1),
  rotationWeight: z.number().int().min(1).max(10).default(1),
});

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const json = await req.json();
    const parsed = createManualAdSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data sponsor tidak valid" },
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

    const now = new Date();
    const days = getPackageDurationDays(parsed.data.packageTier);
    const endAt = new Date(now.getTime() + days * 86400000);

    const ad = await prisma.sponsorAd.create({
      data: {
        ...parsed.data,
        targetUrl: safeTargetUrl,
        submissionSource: "WA_ADMIN",
        startAt: now,
        endAt,
        status: "AKTIF",
      },
    });

    return NextResponse.json({ ad }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: 403 });
    }
    return NextResponse.json({ error: "Gagal menambahkan iklan sponsor" }, { status: 500 });
  }
}
