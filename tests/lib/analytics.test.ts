import { describe, it, expect } from "vitest";
import { buildSellerAnalyticsSummary } from "@/lib/services/analytics";

describe("Seller Analytics KPI & Time-Series Aggregation", () => {
  it("computes views, chat leads, completed deals, confirmed revenue, and 7-day buckets accurately", () => {
    const now = new Date("2026-11-29T10:00:00Z");
    const summary = buildSellerAnalyticsSummary({
      rangeDays: 7,
      now,
      products: [
        {
          id: "p1",
          title: "Kasur Inoac",
          price: 320000,
          status: "TERJUAL",
          isPromoted: true,
          thumbnailUrl: null,
        },
        {
          id: "p2",
          title: "Kipas Kos",
          price: 95000,
          status: "TERSEDIA",
          isPromoted: false,
          thumbnailUrl: null,
        },
      ],
      views: [
        { productId: "p1", viewedDate: "2026-11-29" },
        { productId: "p1", viewedDate: "2026-11-28" },
        { productId: "p2", viewedDate: "2026-11-29" },
      ],
      chats: [{ productId: "p1" }, { productId: "p1" }, { productId: "p2" }],
      completedTxs: [
        { productId: "p1", amount: 320000, confirmedAt: new Date("2026-11-29T05:00:00Z") },
      ],
    });

    expect(summary.kpi.totalViews).toBe(3);
    expect(summary.kpi.totalChats).toBe(3);
    expect(summary.kpi.completedSales).toBe(1);
    expect(summary.kpi.estimatedRevenue).toBe(320000);
    expect(summary.dailySeries).toHaveLength(7);
    expect(summary.perProduct).toHaveLength(2);
    expect(summary.perProduct[0].views).toBe(2);
    expect(summary.perProduct[0].chats).toBe(2);
  });
});
