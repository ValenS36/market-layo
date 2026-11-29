import { describe, it, expect } from "vitest";
import { pickRotatingSponsors, stepCarouselIndex } from "@/lib/sponsor-rotation";
import { buildCatalogWhere, buildCatalogOrderBy } from "@/lib/services/catalog";

describe("Sponsor Rotation (>=7 Partners) & 4-Criteria Catalog Filter", () => {
  it("rotates fairly across 8 active sponsor partners over consecutive slots", () => {
    const partners = Array.from({ length: 8 }, (_, i) => ({
      id: `ad_${i + 1}`,
      rotationWeight: 1,
    }));
    const seen = new Set<string>();
    for (let slot = 0; slot < 8; slot++) {
      const picked = pickRotatingSponsors(partners, 2, slot);
      expect(picked).toHaveLength(2);
      picked.forEach((p) => seen.add(p.id));
    }
    expect(seen.size).toBe(8);
  });

  it("builds 4-criteria filter forcing active sellers and prioritizes promoted listings first", () => {
    const where = buildCatalogWhere({
      q: "kasur",
      category: "perabotan-kos",
      location: "gang-lampung",
      condition: "BEKAS_90",
      minPrice: 100000,
      maxPrice: 500000,
    });
    expect(where.user).toEqual({ isActive: true });
    expect(where.price).toEqual({ gte: 100000, lte: 500000 });
    const order = buildCatalogOrderBy("terpromosi");
    expect(order[0]).toEqual({ isPromoted: "desc" });
  });

  it("wraps horizontal SponsorCarousel indices cleanly forward and backward", () => {
    expect(stepCarouselIndex(0, 7, 1)).toBe(1);
    expect(stepCarouselIndex(6, 7, 1)).toBe(0);
    expect(stepCarouselIndex(0, 7, -1)).toBe(6);
    expect(stepCarouselIndex(1, 7, -3)).toBe(5);
    expect(stepCarouselIndex(0, 1, 1)).toBe(0);
    expect(stepCarouselIndex(2, 0, 1)).toBe(0);
  });
});
