import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  buildCatalogOrderBy,
  buildCatalogWhere,
  isBoostCurrentlyActive,
  parsePositiveInt,
} from "@/lib/services/catalog";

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
    const page = parsePositiveInt(searchParams.get("page"), 1, 1, 1000);
    const pageSize = parsePositiveInt(searchParams.get("pageSize"), 12, 4, 24);

    const minParsed = minPriceRaw ? Number(minPriceRaw) : undefined;
    const maxParsed = maxPriceRaw ? Number(maxPriceRaw) : undefined;

    const where = buildCatalogWhere({
      q,
      category,
      location,
      condition,
      minPrice: Number.isFinite(minParsed) ? minParsed : undefined,
      maxPrice: Number.isFinite(maxParsed) ? maxParsed : undefined,
      sort,
    });

    const [rawItems, total] = await Promise.all([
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

    const now = new Date();
    const items = rawItems.map((item) => ({
      ...item,
      isPromoted: isBoostCurrentlyActive(item, now),
    }));

    return NextResponse.json({ items, total, page, pageSize });
  } catch (err) {
    console.error("Catalog API error:", err);
    return NextResponse.json({ error: "Gagal memuat katalog produk" }, { status: 500 });
  }
}
