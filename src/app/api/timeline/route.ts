import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TimelineRuleError, validateTimelineCreation } from "@/lib/services/timeline";
import { TIMELINE_BG_KEYS } from "@/config/timeline-backgrounds";

const createTimelineSchema = z.object({
  postType: z.enum(["DIJUAL", "DICARI"]),
  productId: z.string().optional().nullable(),
  title: z.string().trim().max(120).optional(),
  description: z.string().trim().min(5, "Deskripsi minimal 5 karakter").max(1500),
  budgetEstimate: z.number().int().min(1000).max(500000000).optional().nullable(),
  backgroundStyle: z.enum(TIMELINE_BG_KEYS).optional().nullable(),
  categoryId: z.string().optional(),
  locationId: z.string().optional(),
});

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type");
    const category = searchParams.get("category");
    const location = searchParams.get("location");

    const posts = await prisma.timelinePost.findMany({
      where: {
        status: "AKTIF",
        user: { isActive: true },
        ...(type === "DIJUAL" || type === "DICARI" ? { postType: type } : {}),
        ...(category && category !== "semua" ? { category: { slug: category } } : {}),
        ...(location && location !== "semua" ? { location: { slug: location } } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 40,
      include: {
        category: true,
        location: true,
        user: {
          select: {
            id: true,
            fullName: true,
            sellerProfile: { select: { displayName: true, hasPaidBadge: true } },
          },
        },
        product: {
          include: {
            images: { orderBy: { sortOrder: "asc" }, take: 1 },
          },
        },
      },
    });

    return NextResponse.json({ posts });
  } catch (err) {
    console.error("Get timeline error:", err);
    return NextResponse.json({ error: "Gagal memuat linimasa" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const json = await req.json();
    const parsed = createTimelineSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data postingan tidak valid" },
        { status: 400 }
      );
    }

    const { postType, productId, description, budgetEstimate, backgroundStyle } = parsed.data;
    const resolvedBgStyle =
      backgroundStyle && backgroundStyle !== "none" ? backgroundStyle : null;

    if (postType === "DIJUAL") {
      const created = await prisma.$transaction(async (tx) => {
        const product = productId
          ? await tx.product.findUnique({
              where: { id: productId },
              select: {
                id: true,
                userId: true,
                status: true,
                title: true,
                categoryId: true,
                locationId: true,
              },
            })
          : null;

        const existingPost = product
          ? await tx.timelinePost.findFirst({
              where: { productId: product.id, postType: "DIJUAL", status: "AKTIF" },
              select: { id: true },
            })
          : null;

        validateTimelineCreation({
          userId: user.id,
          isSeller: user.isSeller,
          postType: "DIJUAL",
          product,
          hasExistingActiveDijualPost: Boolean(existingPost),
        });

        return tx.timelinePost.create({
          data: {
            userId: user.id,
            postType: "DIJUAL",
            productId: product!.id,
            title: parsed.data.title?.trim() || product!.title,
            description,
            backgroundStyle: resolvedBgStyle,
            categoryId: product!.categoryId,
            locationId: product!.locationId,
            status: "AKTIF",
          },
        });
      });
      return NextResponse.json({ post: created }, { status: 201 });
    }

    // DICARI flow (Pengguna Umum & Penjual)
    validateTimelineCreation({
      userId: user.id,
      isSeller: user.isSeller,
      postType: "DICARI",
      hasExistingActiveDijualPost: false,
    });

    if (!parsed.data.title?.trim() || !parsed.data.categoryId || !parsed.data.locationId) {
      return NextResponse.json(
        { error: "Judul, kategori, dan area kos wajib diisi untuk postingan DICARI" },
        { status: 400 }
      );
    }

    const [catExists, locExists] = await Promise.all([
      prisma.category.findUnique({ where: { id: parsed.data.categoryId }, select: { id: true } }),
      prisma.location.findUnique({ where: { id: parsed.data.locationId }, select: { id: true } }),
    ]);
    if (!catExists || !locExists) {
      return NextResponse.json({ error: "Kategori atau area kos tidak valid" }, { status: 400 });
    }

    const created = await prisma.timelinePost.create({
      data: {
        userId: user.id,
        postType: "DICARI",
        productId: null,
        title: parsed.data.title.trim(),
        description,
        budgetEstimate: budgetEstimate || null,
        backgroundStyle: resolvedBgStyle,
        categoryId: parsed.data.categoryId,
        locationId: parsed.data.locationId,
        status: "AKTIF",
      },
    });
    return NextResponse.json({ post: created }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError || err instanceof TimelineRuleError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Create timeline post error:", err);
    return NextResponse.json({ error: "Gagal menerbitkan postingan" }, { status: 500 });
  }
}
