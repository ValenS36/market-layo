import { describe, it, expect, vi } from "vitest";
import {
  createBoostSubmission,
  createBadgeSubmission,
  createSponsorSubmission,
  MonetizationError,
} from "@/lib/services/monetization";

describe("Server-Derived Opsi 1 Monetization Submissions", () => {
  it("always computes Boost & Sponsor amounts server-side from pricing.ts regardless of placement", async () => {
    const tx = {
      product: {
        findFirst: vi.fn().mockResolvedValue({ id: "p1", userId: "s1", status: "TERSEDIA" }),
      },
      servicePayment: {
        create: vi
          .fn()
          .mockResolvedValueOnce({ id: "pay_1", amount: 15000 })
          .mockResolvedValueOnce({ id: "pay_2", amount: 405000 }),
      },
      postPromotion: { create: vi.fn().mockResolvedValue({ id: "promo_1" }) },
      sponsorAd: { create: vi.fn().mockResolvedValue({ id: "ad_1" }) },
    };
    const db = { $transaction: (fn: (t: typeof tx) => Promise<unknown>) => fn(tx) } as any;

    const boostRes = await createBoostSubmission(db, {
      userId: "s1",
      productId: "p1",
      packageTier: "M1",
      proofStoragePath: "payment-proofs/s1/a.png",
    });
    expect(boostRes.amount).toBe(15000);
    expect(tx.servicePayment.create).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ amount: 15000 }) })
    );

    const adRes = await createSponsorSubmission(db, {
      userId: "u1",
      businessName: "Laundry UNSRI",
      businessType: "Jasa Laundry",
      packageTier: "M3",
      placement: "KEDUANYA",
      bannerImageUrl: "/api/files/public/banners/b.png",
      targetUrl: "https://wa.me/628123",
      proofStoragePath: "payment-proofs/u1/s.png",
    });
    expect(adRes.amount).toBe(405000);
    expect(tx.servicePayment.create).toHaveBeenLastCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ amount: 405000 }) })
    );
  });

  it("blocks duplicate verified badge submissions if seller already has paid badge", async () => {
    const tx = {
      sellerProfile: {
        findUnique: vi.fn().mockResolvedValue({ id: "sp1", verificationStatus: "APPROVED", hasPaidBadge: true }),
      },
      badgeApplication: { findFirst: vi.fn().mockResolvedValue(null) },
    };
    const db = { $transaction: (fn: (t: typeof tx) => Promise<unknown>) => fn(tx) } as any;
    await expect(
      createBadgeSubmission(db, { userId: "s1", proofStoragePath: "payment-proofs/s1/b.png" })
    ).rejects.toThrow(MonetizationError);
  });
});
