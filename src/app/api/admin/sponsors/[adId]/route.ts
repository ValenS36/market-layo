import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const patchAdSchema = z.object({
  status: z.enum(["AKTIF", "NONAKTIF"]).optional(),
  placement: z.enum(["BERANDA", "LINIMASA", "KEDUANYA"]).optional(),
  rotationWeight: z.number().int().min(1).max(10).optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ adId: string }> }
) {
  try {
    await requireAdmin();
    const { adId } = await context.params;
    const json = await req.json();
    const parsed = patchAdSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Data sponsor tidak valid" }, { status: 400 });
    }

    await prisma.sponsorAd.update({
      where: { id: adId },
      data: parsed.data,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Gagal memperbarui iklan" }, { status: 500 });
  }
}
