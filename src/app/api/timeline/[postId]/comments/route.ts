import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const createCommentSchema = z.object({
  body: z.string().trim().min(1, "Komentar tidak boleh kosong").max(500, "Komentar maksimal 500 karakter"),
});

export async function GET(
  _req: Request,
  context: { params: Promise<{ postId: string }> }
) {
  try {
    const { postId } = await context.params;
    const rows = await prisma.timelineComment.findMany({
      where: { postId, user: { isActive: true } },
      orderBy: { createdAt: "asc" },
      take: 50,
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            sellerProfile: { select: { displayName: true, hasPaidBadge: true } },
          },
        },
      },
    });

    const comments = rows.map((c) => ({
      id: c.id,
      body: c.body,
      createdAt: c.createdAt.toISOString(),
      authorId: c.user.id,
      authorName: c.user.sellerProfile?.displayName || c.user.fullName,
      authorVerifiedBadge: Boolean(c.user.sellerProfile?.hasPaidBadge),
    }));

    return NextResponse.json({ comments });
  } catch (err) {
    console.error("List timeline comments error:", err);
    return NextResponse.json({ error: "Gagal memuat komentar" }, { status: 500 });
  }
}

export async function POST(
  req: Request,
  context: { params: Promise<{ postId: string }> }
) {
  try {
    const user = await requireUser();
    const { postId } = await context.params;

    const json = await req.json();
    const parsed = createCommentSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Komentar tidak valid" },
        { status: 400 }
      );
    }

    const post = await prisma.timelinePost.findUnique({
      where: { id: postId },
      select: { id: true, status: true },
    });
    if (!post || post.status !== "AKTIF") {
      return NextResponse.json({ error: "Postingan tidak ditemukan" }, { status: 404 });
    }

    const created = await prisma.timelineComment.create({
      data: {
        postId,
        userId: user.id,
        body: parsed.data.body,
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            sellerProfile: { select: { displayName: true, hasPaidBadge: true } },
          },
        },
      },
    });

    const commentCount = await prisma.timelineComment.count({ where: { postId } });

    return NextResponse.json(
      {
        comment: {
          id: created.id,
          body: created.body,
          createdAt: created.createdAt.toISOString(),
          authorId: created.user.id,
          authorName: created.user.sellerProfile?.displayName || created.user.fullName,
          authorVerifiedBadge: Boolean(created.user.sellerProfile?.hasPaidBadge),
        },
        commentCount,
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Create timeline comment error:", err);
    return NextResponse.json({ error: "Gagal mengirim komentar" }, { status: 500 });
  }
}
