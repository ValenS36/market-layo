import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ProfileRuleError, sanitizeProfileUpdateForRole } from "@/lib/services/profile";
import { isValidPublicMediaUrl } from "@/lib/validators/safe-paths";

const phoneRegex = /^[+]?[\d\s-]{9,20}$/;

const patchProfileSchema = z.object({
  fullName: z.string().trim().min(2, "Nama lengkap minimal 2 karakter").max(80).optional(),
  email: z.string().trim().email("Format email tidak valid").max(120).optional(),
  phoneNumber: z
    .string()
    .trim()
    .max(25, "Nomor telepon maksimal 25 karakter")
    .refine((val) => val === "" || phoneRegex.test(val), "Format nomor telepon tidak valid (contoh: 0812-3456-7890)")
    .nullable()
    .optional(),
  defaultLocationId: z.string().nullable().optional(),
  avatarUrl: z
    .string()
    .refine(isValidPublicMediaUrl, "URL avatar tidak valid")
    .nullable()
    .optional(),
  displayName: z.string().trim().min(2).max(80).optional(),
  codAreaNote: z.string().trim().min(3).max(160).optional(),
  qrisImageUrl: z
    .string()
    .refine(isValidPublicMediaUrl, "URL QRIS tidak valid")
    .nullable()
    .optional(),
});

export async function GET() {
  try {
    const user = await requireUser();
    const profile = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        fullName: true,
        email: true,
        phoneNumber: true,
        avatarUrl: true,
        defaultLocationId: true,
        role: true,
        isSeller: true,
        createdAt: true,
        sellerProfile: true,
      },
    });
    return NextResponse.json({ profile });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Gagal memuat profil" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const user = await requireUser();
    const json = await req.json();
    const parsed = patchProfileSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data profil tidak valid" },
        { status: 400 }
      );
    }

    const { userPatch, sellerPatch } = sanitizeProfileUpdateForRole(user.isSeller, parsed.data);

    if (userPatch.email && userPatch.email !== user.email.toLowerCase()) {
      const existingEmail = await prisma.user.findUnique({
        where: { email: userPatch.email },
        select: { id: true },
      });
      if (existingEmail && existingEmail.id !== user.id) {
        return NextResponse.json(
          { error: "Alamat email tersebut sudah digunakan oleh akun lain" },
          { status: 409 }
        );
      }
    }

    if (userPatch.defaultLocationId) {
      const loc = await prisma.location.findUnique({
        where: { id: userPatch.defaultLocationId },
        select: { id: true },
      });
      if (!loc) {
        return NextResponse.json({ error: "Area kos tidak valid" }, { status: 400 });
      }
    }

    await prisma.$transaction(async (tx) => {
      if (Object.keys(userPatch).length > 0) {
        await tx.user.update({ where: { id: user.id }, data: userPatch });
      }
      if (sellerPatch && Object.keys(sellerPatch).length > 0) {
        await tx.sellerProfile.update({
          where: { userId: user.id },
          data: sellerPatch,
        });
      }
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError || err instanceof ProfileRuleError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Patch profile error:", err);
    return NextResponse.json({ error: "Gagal menyimpan profil" }, { status: 500 });
  }
}
