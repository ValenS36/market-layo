import { NextResponse } from "next/server";
import { AuthError, requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  _req: Request,
  context: { params: Promise<{ postId: string }> }
) {
  try {
    const user = await requireUser();
    const { postId } = await context.params;

    const post = await prisma.timelinePost.findUnique({
      where: { id: postId },
      select: { id: true, status: true },
    });
    if (!post || post.status !== "AKTIF") {
      return NextResponse.json({ error: "Postingan tidak ditemukan" }, { status: 404 });
    }

    const result = await prisma.$transaction(async (tx) => {
      const existing = await tx.timelineLike.findUnique({
        where: { postId_userId: { postId, userId: user.id } },
        select: { id: true },
      });

      let liked: boolean;
      if (existing) {
        await tx.timelineLike.delete({ where: { id: existing.id } });
        liked = false;
      } else {
        await tx.timelineLike.create({ data: { postId, userId: user.id } });
        liked = true;
      }

      const likeCount = await tx.timelineLike.count({ where: { postId } });
      return { liked, likeCount };
    });

    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Toggle timeline like error:", err);
    return NextResponse.json({ error: "Gagal memproses suka" }, { status: 500 });
  }
}
