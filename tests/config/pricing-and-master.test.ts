import { describe, it, expect } from "vitest";
import { BOOST_PACKAGES, SPONSOR_PACKAGES, BADGE_PACKAGE, getServicePrice } from "@/config/pricing";
import { CATEGORIES_MASTER, LOCATIONS_MASTER, CONDITIONS_MASTER } from "@/config/master-data";

describe("Monetization Opsi 1 & Indralaya Master Data", () => {
  it("locks Boost, Sponsor, and Badge prices strictly to Opsi 1", () => {
    expect(BOOST_PACKAGES.W1.price).toBe(5000);
    expect(BOOST_PACKAGES.M1.price).toBe(15000);
    expect(BOOST_PACKAGES.M3.price).toBe(40000);
    expect(SPONSOR_PACKAGES.W1.price).toBe(45000);
    expect(SPONSOR_PACKAGES.M1.price).toBe(150000);
    expect(SPONSOR_PACKAGES.M3.price).toBe(405000);
    expect(BADGE_PACKAGE.price).toBe(15000);
    expect(getServicePrice("LENCANA", "ONE_TIME")).toBe(15000);
    expect(() => getServicePrice("BOOST", "ONE_TIME")).toThrow();
  });

  it("contains exact 7 categories, 8 Indralaya locations, and 4 conditions", () => {
    expect(CATEGORIES_MASTER).toHaveLength(7);
    expect(LOCATIONS_MASTER).toHaveLength(8);
    expect(LOCATIONS_MASTER.map((l) => l.name)).toContain("Gang Lampung");
    expect(CONDITIONS_MASTER).toHaveLength(4);
  });
});
