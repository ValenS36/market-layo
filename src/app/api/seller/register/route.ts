import { NextResponse } from "next/server";
import { AuthError, requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sellerRegisterSchema } from "@/lib/validators/auth";
import { isValidPrivateStoragePath, isValidPublicMediaUrl } from "@/lib/validators/safe-paths";

export async function GET() {
  try {
    const user = await requireUser();
    const profile = await prisma.sellerProfile.findUnique({
      where: { userId: user.id },
    });
    return NextResponse.json({ isSeller: user.isSeller, profile });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Gagal memuat status penjual" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    if (user.isSeller) {
      return NextResponse.json({ error: "Akun kamu sudah terdaftar sebagai Penjual" }, { status: 409 });
    }

    const existing = await prisma.sellerProfile.findUnique({ where: { userId: user.id } });
    if (existing && existing.verificationStatus === "PENDING") {
      return NextResponse.json(
        { error: "Pendaftaran penjual sebelumnya masih menunggu verifikasi Admin" },
        { status: 409 }
      );
    }

    const json = await req.json();
    const parsed = sellerRegisterSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data pendaftaran penjual tidak lengkap" },
        { status: 400 }
      );
    }

    if (!isValidPrivateStoragePath(parsed.data.identityDocPath, "seller-identities", user.id)) {
      return NextResponse.json({ error: "Path dokumen KTP/KTM tidak valid" }, { status: 400 });
    }
    if (parsed.data.qrisImageUrl && !isValidPublicMediaUrl(parsed.data.qrisImageUrl)) {
      return NextResponse.json({ error: "URL gambar QRIS tidak valid" }, { status: 400 });
    }

    const profile = existing
      ? await prisma.sellerProfile.update({
          where: { userId: user.id },
          data: {
            displayName: parsed.data.displayName,
            codAreaNote: parsed.data.codAreaNote,
            identityDocPath: parsed.data.identityDocPath,
            qrisImageUrl: parsed.data.qrisImageUrl || null,
            verificationStatus: "PENDING",
            rejectionReason: null,
          },
        })
      : await prisma.sellerProfile.create({
          data: {
            userId: user.id,
            displayName: parsed.data.displayName,
            codAreaNote: parsed.data.codAreaNote,
            identityDocPath: parsed.data.identityDocPath,
            qrisImageUrl: parsed.data.qrisImageUrl || null,
            verificationStatus: "PENDING",
          },
        });

    return NextResponse.json({ profile }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Seller register error:", err);
    return NextResponse.json({ error: "Gagal mengirim pendaftaran penjual" }, { status: 500 });
  }
}
