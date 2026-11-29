import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createSponsorSubmission, MonetizationError } from "@/lib/services/monetization";

const sponsorSchema = z.object({
  businessName: z.string().trim().min(2, "Nama usaha minimal 2 karakter").max(100),
  businessType: z.string().trim().min(2, "Jenis usaha wajib diisi").max(60),
  packageTier: z.enum(["W1", "M1", "M3"]),
  placement: z.enum(["BERANDA", "LINIMASA", "KEDUANYA"]),
  bannerImageUrl: z.string().min(1, "Banner iklan wajib diunggah"),
  targetUrl: z
    .string()
    .trim()
    .refine((u) => u.startsWith("https://") || u.startsWith("http://") || u.startsWith("/"), {
      message: "Tautan tujuan harus diawali https://, http://, atau /",
    }),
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

    if (!parsed.data.proofStoragePath.startsWith(`payment-proofs/${user.id}/`)) {
      return NextResponse.json({ error: "Path bukti transfer tidak valid" }, { status: 400 });
    }

    const result = await createSponsorSubmission(prisma, {
      userId: user.id,
      ...parsed.data,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError || err instanceof MonetizationError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Gagal mengirim pengajuan iklan sponsor" }, { status: 500 });
  }
}
