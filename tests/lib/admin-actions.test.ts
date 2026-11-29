import { describe, it, expect, vi } from "vitest";
import { processServicePaymentDecision, revokeSellerBadge } from "@/lib/services/admin";

describe("Admin Atomic Approvals & Badge Revocation", () => {
  it("activates Product Boost dates and flag atomically when ServicePayment is approved", async () => {
    const tx = {
      servicePayment: {
        findUnique: vi.fn().mockResolvedValue({
          id: "pay_1",
          userId: "s1",
          serviceType: "BOOST",
          packageTier: "M1",
          status: "MENUNGGU_VERIFIKASI",
        }),
        updateMany: vi.fn().mockResolvedValue({ count: 1 }),
      },
      postPromotion: {
        findUnique: vi.fn().mockResolvedValue({ id: "pr_1", productId: "p1", packageTier: "M1" }),
        update: vi.fn().mockResolvedValue({}),
      },
      product: { update: vi.fn().mockResolvedValue({}) },
    };
    const db = { $transaction: (fn: (t: typeof tx) => Promise<void>) => fn(tx) } as any;
    await processServicePaymentDecision(db, {
      payId: "pay_1",
      adminId: "adm_1",
      decision: "DISETUJUI",
      now: new Date("2026-11-29T00:00:00Z"),
    });
    expect(tx.product.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "p1" },
        data: expect.objectContaining({ isPromoted: true }),
      })
    );
  });

  it("revokes SellerProfile.hasPaidBadge when Admin revokes badge", async () => {
    const tx = {
      badgeApplication: {
        findUnique: vi.fn().mockResolvedValue({ id: "b1", sellerProfileId: "sp1" }),
        update: vi.fn().mockResolvedValue({}),
      },
      sellerProfile: { update: vi.fn().mockResolvedValue({}) },
    };
    const db = { $transaction: (fn: (t: typeof tx) => Promise<void>) => fn(tx) } as any;
    await revokeSellerBadge(db, { badgeId: "b1", adminNote: "Melanggar aturan" });
    expect(tx.sellerProfile.update).toHaveBeenCalledWith({
      where: { id: "sp1" },
      data: { hasPaidBadge: false },
    });
  });
});
