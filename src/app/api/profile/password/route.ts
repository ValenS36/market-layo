import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Kata sandi saat ini wajib diisi"),
    newPassword: z
      .string()
      .min(6, "Kata sandi baru minimal 6 karakter")
      .max(100, "Kata sandi terlalu panjang"),
    confirmPassword: z.string().min(1, "Konfirmasi kata sandi baru wajib diisi"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Konfirmasi kata sandi baru tidak cocok",
    path: ["confirmPassword"],
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: "Kata sandi baru harus berbeda dari kata sandi saat ini",
    path: ["newPassword"],
  });

export async function POST(req: Request) {
  try {
    const sessionUser = await requireUser();
    const json = await req.json();
    const parsed = changePasswordSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Input kata sandi tidak valid" },
        { status: 400 }
      );
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: sessionUser.id },
      select: { id: true, passwordHash: true, isActive: true },
    });

    if (!dbUser || !dbUser.isActive) {
      return NextResponse.json({ error: "Akun tidak ditemukan" }, { status: 404 });
    }

    const validCurrent = await bcrypt.compare(parsed.data.currentPassword, dbUser.passwordHash);
    if (!validCurrent) {
      return NextResponse.json(
        { error: "Kata sandi saat ini tidak sesuai" },
        { status: 400 }
      );
    }

    const newHash = await bcrypt.hash(parsed.data.newPassword, 10);
    await prisma.user.update({
      where: { id: dbUser.id },
      data: {
        passwordHash: newHash,
        resetTokenHash: null,
        resetTokenExpiresAt: null,
      },
    });

    return NextResponse.json({
      ok: true,
      message: "Kata sandi berhasil diperbarui!",
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Change password error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui kata sandi" },
      { status: 500 }
    );
  }
}
