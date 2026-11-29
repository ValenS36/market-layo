import { describe, it, expect, vi } from "vitest";
import { sanitizeRedirectNextUrl } from "@/lib/url-safety";
import {
  isValidPrivateStoragePath,
  isValidPublicMediaUrl,
  sanitizeExternalOrLocalUrl,
} from "@/lib/validators/safe-paths";
import { parsePositiveInt, isBoostCurrentlyActive } from "@/lib/services/catalog";
import { confirmP2PTransactionDb, ProductMutationError } from "@/lib/services/product-mutations";
import { processServicePaymentDecision, AdminActionError } from "@/lib/services/admin";
import { buildSellerAnalyticsSummary } from "@/lib/services/analytics";

describe("Final Review Critical & Important Fixes", () => {
  it("blocks open redirects in login next param and unsafe sponsor target URLs", () => {
    expect(sanitizeRedirectNextUrl("/profil")).toBe("/profil");
    expect(sanitizeRedirectNextUrl("//evil.com")).toBe("/");
    expect(sanitizeRedirectNextUrl("https://evil.com")).toBe("/");
    expect(sanitizeRedirectNextUrl("/\\evil.com")).toBe("/");

    expect(sanitizeExternalOrLocalUrl("https://wa.me/628123")).toBe("https://wa.me/628123");
    expect(sanitizeExternalOrLocalUrl("/sponsor")).toBe("/sponsor");
    expect(() => sanitizeExternalOrLocalUrl("javascript:alert(1)")).toThrow();
    expect(() => sanitizeExternalOrLocalUrl("//evil.com")).toThrow();
  });

  it("validates private storage paths & public media URLs strictly", () => {
    expect(isValidPrivateStoragePath("seller-identities/u1/550e8400-e29b-41d4-a716-446655440000.png", "seller-identities", "u1")).toBe(true);
    expect(isValidPrivateStoragePath("seller-identities/u1/../evil.png", "seller-identities", "u1")).toBe(false);
    expect(isValidPrivateStoragePath("payment-proofs/u2/ktp.png", "payment-proofs", "u1")).toBe(false);

    expect(isValidPublicMediaUrl("/api/files/public/products/a.jpg")).toBe(true);
    expect(isValidPublicMediaUrl("/images/seed/kasur.svg")).toBe(true);
    expect(isValidPublicMediaUrl("https://evil.com/xss.svg")).toBe(false);
  });

  it("handles non-numeric catalog pagination params and enforces Boost promotedUntil expiry", () => {
    expect(parsePositiveInt("abc", 1, 1, 100)).toBe(1);
    expect(parsePositiveInt("-5", 12, 4, 24)).toBe(4);
    expect(parsePositiveInt("2", 1, 1, 100)).toBe(2);

    const now = new Date("2026-11-29T12:00:00Z");
    expect(isBoostCurrentlyActive({ isPromoted: true, promotedUntil: new Date("2026-11-30T00:00:00Z") }, now)).toBe(true);
    expect(isBoostCurrentlyActive({ isPromoted: true, promotedUntil: new Date("2026-11-28T00:00:00Z") }, now)).toBe(false);
  });

  it("prevents concurrent double-confirmation of P2P transactions via atomic updateMany count", async () => {
    const tx = {
      p2PTransaction: {
        findUnique: vi.fn().mockResolvedValue({
          id: "tx1",
          productId: "p1",
          sellerId: "s1",
          paymentStatus: "MENUNGGU_COD",
        }),
        updateMany: vi.fn().mockResolvedValue({ count: 0 }),
      },
      product: { updateMany: vi.fn().mockResolvedValue({ count: 1 }) },
    };
    const db = { $transaction: (fn: (t: typeof tx) => Promise<void>) => fn(tx) } as any;
    await expect(
      confirmP2PTransactionDb(db, { txId: "tx1", sellerId: "s1", action: "TERJUAL" })
    ).rejects.toThrow(ProductMutationError);
  });

  it("prevents concurrent double-approval of ServicePayment via atomic updateMany count", async () => {
    const tx = {
      servicePayment: {
        findUnique: vi.fn().mockResolvedValue({
          id: "pay1",
          userId: "s1",
          serviceType: "BOOST",
          packageTier: "M1",
          status: "MENUNGGU_VERIFIKASI",
        }),
        updateMany: vi.fn().mockResolvedValue({ count: 0 }),
      },
    };
    const db = { $transaction: (fn: (t: typeof tx) => Promise<void>) => fn(tx) } as any;
    await expect(
      processServicePaymentDecision(db, { payId: "pay1", adminId: "adm1", decision: "DISETUJUI" })
    ).rejects.toThrow(AdminActionError);
  });

  it("filters analytics chats and completed sales strictly by selected rangeDays", () => {
    const now = new Date("2026-11-29T10:00:00Z");
    const summary = buildSellerAnalyticsSummary({
      rangeDays: 7,
      now,
      products: [
        { id: "p1", title: "Kasur", price: 300000, status: "TERJUAL", isPromoted: false, thumbnailUrl: null },
      ],
      views: [{ productId: "p1", viewedDate: "2026-11-28" }],
      chats: [
        { productId: "p1", createdAt: new Date("2026-11-28T05:00:00Z") },
        { productId: "p1", createdAt: new Date("2026-10-01T05:00:00Z") }, // outside 7 days
      ],
      completedTxs: [
        { productId: "p1", amount: 300000, confirmedAt: new Date("2026-11-28T05:00:00Z") },
        { productId: "p1", amount: 500000, confirmedAt: new Date("2026-10-01T05:00:00Z") }, // outside 7 days
      ],
    });
    expect(summary.kpi.totalChats).toBe(1);
    expect(summary.kpi.completedSales).toBe(1);
    expect(summary.kpi.estimatedRevenue).toBe(300000);
  });
});
