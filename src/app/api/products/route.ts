import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { buildCatalogOrderBy, buildCatalogWhere } from "@/lib/services/catalog";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q") || undefined;
    const category = searchParams.get("category") || undefined;
    const location = searchParams.get("location") || undefined;
    const condition = searchParams.get("condition") || undefined;
    const minPriceRaw = searchParams.get("minPrice");
    const maxPriceRaw = searchParams.get("maxPrice");
    const sort = searchParams.get("sort") || "terpromosi";
    const page = Math.max(1, Number(searchParams.get("page") || "1"));
    const pageSize = Math.min(24, Math.max(4, Number(searchParams.get("pageSize") || "12")));

    const where = buildCatalogWhere({
      q,
      category,
      location,
      condition,
      minPrice: minPriceRaw ? Number(minPriceRaw) : undefined,
      maxPrice: maxPriceRaw ? Number(maxPriceRaw) : undefined,
      sort,
    });

    const [items, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy: buildCatalogOrderBy(sort),
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: {
          category: { select: { name: true, slug: true } },
          location: { select: { name: true, slug: true } },
          images: { orderBy: { sortOrder: "asc" }, take: 1 },
          user: {
            select: {
              id: true,
              fullName: true,
              sellerProfile: { select: { displayName: true, hasPaidBadge: true } },
            },
          },
        },
      }),
      prisma.product.count({ where }),
    ]);

    return NextResponse.json({ items, total, page, pageSize });
  } catch (err) {
    console.error("Catalog API error:", err);
    return NextResponse.json({ error: "Gagal memuat katalog produk" }, { status: 500 });
  }
}
