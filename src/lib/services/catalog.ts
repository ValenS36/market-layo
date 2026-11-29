import type { Prisma } from "@prisma/client";
import type { ConditionCode } from "@/config/master-data";

export interface CatalogQueryInput {
  q?: string;
  category?: string;
  location?: string;
  condition?: ConditionCode | string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "terbaru" | "termurah" | "terpromosi" | string;
  page?: number;
  pageSize?: number;
}

export function buildCatalogWhere(input: CatalogQueryInput): Prisma.ProductWhereInput {
  const where: Prisma.ProductWhereInput = {
    status: { notIn: ["DIHAPUS", "DITUTUP"] },
    user: { isActive: true },
  };

  if (input.q && input.q.trim()) {
    const keyword = input.q.trim();
    where.OR = [
      { title: { contains: keyword } },
      { description: { contains: keyword } },
    ];
  }

  if (input.category && input.category !== "semua") {
    where.category = { slug: input.category };
  }

  if (input.location && input.location !== "semua") {
    where.location = { slug: input.location };
  }

  if (
    input.condition === "BARU" ||
    input.condition === "BEKAS_90" ||
    input.condition === "BEKAS_80" ||
    input.condition === "BEKAS_MINUS"
  ) {
    where.condition = input.condition;
  }

  const priceFilter: Prisma.IntFilter = {};
  if (typeof input.minPrice === "number" && !Number.isNaN(input.minPrice) && input.minPrice >= 0) {
    priceFilter.gte = input.minPrice;
  }
  if (typeof input.maxPrice === "number" && !Number.isNaN(input.maxPrice) && input.maxPrice > 0) {
    priceFilter.lte = input.maxPrice;
  }
  if (Object.keys(priceFilter).length > 0) {
    where.price = priceFilter;
  }

  return where;
}

export function buildCatalogOrderBy(
  sort?: CatalogQueryInput["sort"]
): Prisma.ProductOrderByWithRelationInput[] {
  if (sort === "termurah") {
    return [{ price: "asc" }, { createdAt: "desc" }];
  }
  if (sort === "terpromosi") {
    return [{ isPromoted: "desc" }, { createdAt: "desc" }];
  }
  return [{ isPromoted: "desc" }, { createdAt: "desc" }];
}
