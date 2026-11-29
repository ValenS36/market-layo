import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireSeller } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  deleteProductDb,
  ProductMutationError,
  toggleProductStatusDb,
} from "@/lib/services/product-mutations";
import { isValidPublicMediaUrl } from "@/lib/validators/safe-paths";

const patchProductSchema = z.object({
  statusToggle: z.enum(["TERSEDIA", "TERJUAL"]).optional(),
  title: z.string().trim().min(3).max(120).optional(),
  description: z.string().trim().min(10).max(3000).optional(),
  price: z.number().int().min(1000).max(500000000).optional(),
  categoryId: z.string().min(1).optional(),
  locationId: z.string().min(1).optional(),
  condition: z.enum(["BARU", "BEKAS_90", "BEKAS_80", "BEKAS_MINUS"]).optional(),
  images: z
    .array(z.string().refine(isValidPublicMediaUrl, "URL foto produk tidak valid"))
    .min(1)
    .max(8)
    .optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const seller = await requireSeller();
    const { id } = await context.params;
    const json = await req.json();
    const parsed = patchProductSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Input edit tidak valid" },
        { status: 400 }
      );
    }

    if (parsed.data.statusToggle) {
      await toggleProductStatusDb(prisma, {
        productId: id,
        sellerId: seller.id,
        targetStatus: parsed.data.statusToggle,
      });
      return NextResponse.json({ ok: true });
    }

    const existing = await prisma.product.findFirst({
      where: { id, userId: seller.id, status: { not: "DIHAPUS" } },
    });
    if (!existing) {
      return NextResponse.json({ error: "Produk tidak ditemukan" }, { status: 404 });
    }

    if (parsed.data.categoryId) {
      const cat = await prisma.category.findUnique({ where: { id: parsed.data.categoryId }, select: { id: true } });
      if (!cat) return NextResponse.json({ error: "Kategori tidak valid" }, { status: 400 });
    }
    if (parsed.data.locationId) {
      const loc = await prisma.location.findUnique({ where: { id: parsed.data.locationId }, select: { id: true } });
      if (!loc) return NextResponse.json({ error: "Area kos tidak valid" }, { status: 400 });
    }

    await prisma.$transaction(async (tx) => {
      await tx.product.update({
        where: { id },
        data: {
          ...(parsed.data.title ? { title: parsed.data.title } : {}),
          ...(parsed.data.description ? { description: parsed.data.description } : {}),
          ...(parsed.data.price ? { price: parsed.data.price } : {}),
          ...(parsed.data.categoryId ? { categoryId: parsed.data.categoryId } : {}),
          ...(parsed.data.locationId ? { locationId: parsed.data.locationId } : {}),
          ...(parsed.data.condition ? { condition: parsed.data.condition } : {}),
        },
      });
      if (parsed.data.images) {
        await tx.productImage.deleteMany({ where: { productId: id } });
        await tx.productImage.createMany({
          data: parsed.data.images.map((url, idx) => ({
            productId: id,
            imageUrl: url,
            sortOrder: idx,
          })),
        });
      }
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError || err instanceof ProductMutationError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Update product error:", err);
    return NextResponse.json({ error: "Gagal memperbarui produk" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const seller = await requireSeller();
    const { id } = await context.params;
    await deleteProductDb(prisma, { productId: id, sellerId: seller.id });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError || err instanceof ProductMutationError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Delete product error:", err);
    return NextResponse.json({ error: "Gagal menghapus produk" }, { status: 500 });
  }
}
