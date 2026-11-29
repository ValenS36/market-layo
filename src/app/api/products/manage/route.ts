import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireSeller } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { slugifyTitle } from "@/lib/format";
import { isValidPublicMediaUrl } from "@/lib/validators/safe-paths";

const createProductSchema = z.object({
  title: z.string().trim().min(3, "Judul barang minimal 3 karakter").max(120),
  description: z.string().trim().min(10, "Deskripsi minimal 10 karakter").max(3000),
  price: z.number().int().min(1000, "Harga minimal Rp 1.000").max(500000000),
  categoryId: z.string().min(1),
  locationId: z.string().min(1),
  condition: z.enum(["BARU", "BEKAS_90", "BEKAS_80", "BEKAS_MINUS"]),
  images: z
    .array(z.string().refine(isValidPublicMediaUrl, "URL foto produk tidak valid"))
    .min(1, "Minimal 1 foto produk")
    .max(8, "Maksimal 8 foto"),
});

export async function POST(req: Request) {
  try {
    const seller = await requireSeller();
    const json = await req.json();
    const parsed = createProductSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data produk tidak valid" },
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

    const slug = slugifyTitle(parsed.data.title);
    const created = await prisma.product.create({
      data: {
        userId: seller.id,
        title: parsed.data.title,
        slug,
        description: parsed.data.description,
        price: parsed.data.price,
        categoryId: parsed.data.categoryId,
        locationId: parsed.data.locationId,
        condition: parsed.data.condition,
        status: "TERSEDIA",
        images: {
          create: parsed.data.images.map((url, idx) => ({
            imageUrl: url,
            sortOrder: idx,
          })),
        },
      },
      include: { images: true },
    });

    return NextResponse.json({ product: created }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Create product error:", err);
    return NextResponse.json({ error: "Gagal menambahkan barang" }, { status: 500 });
  }
}
