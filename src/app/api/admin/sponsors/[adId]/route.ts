import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getPackageDurationDays, type BoostOrSponsorTier } from "@/config/pricing";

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

    const existing = await prisma.sponsorAd.findUnique({ where: { id: adId } });
    if (!existing) {
      return NextResponse.json({ error: "Iklan sponsor tidak ditemukan" }, { status: 404 });
    }

    if (
      parsed.data.status === "AKTIF" &&
      (existing.status === "MENUNGGU" || existing.status === "DITOLAK")
    ) {
      return NextResponse.json(
        {
          error:
            "Pengajuan iklan web harus disetujui lewat halaman Verifikasi Bayar QR agar pembayaran ikut tercatat",
        },
        { status: 400 }
      );
    }

    const now = new Date();
    const needsWindow =
      parsed.data.status === "AKTIF" && (!existing.startAt || !existing.endAt || existing.endAt < now);
    const days = getPackageDurationDays(existing.packageTier as BoostOrSponsorTier);

    await prisma.sponsorAd.update({
      where: { id: adId },
      data: {
        ...parsed.data,
        ...(needsWindow
          ? {
              startAt: existing.startAt || now,
              endAt: new Date(now.getTime() + days * 86400000),
            }
          : {}),
      },
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Gagal memperbarui iklan" }, { status: 500 });
  }
}
