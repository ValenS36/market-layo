import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  _req: Request,
  context: { params: Promise<{ postId: string }> }
) {
  try {
    const { postId } = await context.params;
    const post = await prisma.timelinePost.findUnique({
      where: { id: postId },
      select: { id: true, status: true },
    });
    if (!post || post.status !== "AKTIF") {
      return NextResponse.json({ error: "Postingan tidak ditemukan" }, { status: 404 });
    }

    const updated = await prisma.timelinePost.update({
      where: { id: postId },
      data: { shareCount: { increment: 1 } },
      select: { shareCount: true },
    });

    return NextResponse.json({ shareCount: updated.shareCount });
  } catch (err) {
    console.error("Increment timeline share error:", err);
    return NextResponse.json({ error: "Gagal mencatat bagikan" }, { status: 500 });
  }
}
