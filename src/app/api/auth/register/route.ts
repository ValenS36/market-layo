import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE_NAME, signSessionToken } from "@/lib/auth";
import { registerSchema } from "@/lib/validators/auth";

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parsed = registerSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data pendaftaran tidak valid" },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
    if (existing) {
      return NextResponse.json({ error: "Email ini sudah terdaftar" }, { status: 409 });
    }

    const locExists = await prisma.location.findUnique({
      where: { id: parsed.data.defaultLocationId },
    });
    if (!locExists) {
      return NextResponse.json({ error: "Area kos Indralaya tidak valid" }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const user = await prisma.user.create({
      data: {
        fullName: parsed.data.fullName,
        email: parsed.data.email,
        passwordHash,
        defaultLocationId: parsed.data.defaultLocationId,
        role: "USER",
        isSeller: false,
        isActive: true,
      },
      select: { id: true, fullName: true, email: true, role: true, isSeller: true },
    });

    const token = await signSessionToken({
      sub: user.id,
      role: user.role,
      isSeller: user.isSeller,
    });

    const res = NextResponse.json({ user }, { status: 201 });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
      secure: process.env.NODE_ENV === "production",
    });
    return res;
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json({ error: "Gagal mendaftar akun" }, { status: 500 });
  }
}
