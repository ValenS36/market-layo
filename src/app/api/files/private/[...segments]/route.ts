import fs from "node:fs/promises";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  canAccessPrivateFile,
  getMimeTypeFromFilename,
  resolveSafeStoragePath,
  StoragePathError,
} from "@/lib/storage";

export async function GET(
  _req: Request,
  context: { params: Promise<{ segments: string[] }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Harap login untuk mengakses file privat" }, { status: 401 });
    }

    const { segments } = await context.params;
    const absPath = resolveSafeStoragePath("private", segments);

    const allowed = await canAccessPrivateFile(
      { id: user.id, role: user.role },
      segments,
      async (relPath, userId) => {
        const tx = await prisma.p2PTransaction.findFirst({
          where: { proofStoragePath: relPath, sellerId: userId },
          select: { id: true },
        });
        return Boolean(tx);
      }
    );

    if (!allowed) {
      return NextResponse.json({ error: "Anda tidak memiliki izin mengakses dokumen ini" }, { status: 403 });
    }

    const bytes = await fs.readFile(absPath);
    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": getMimeTypeFromFilename(absPath),
        "Cache-Control": "private, no-store",
      },
    });
  } catch (err) {
    if (err instanceof StoragePathError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "File privat tidak ditemukan" }, { status: 404 });
  }
}
