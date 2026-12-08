import { describe, it, expect } from "vitest";
import { validateCreateP2PInput, P2PRuleError } from "@/lib/services/p2p";

describe("P2P Purchase Submission Rules (Ajukan Beli)", () => {
  const activeProduct = { id: "p_1", userId: "seller_1", status: "TERSEDIA" };

  it("blocks self-purchase and non-TERSEDIA products with 409/400", () => {
    expect(() =>
      validateCreateP2PInput({
        buyerId: "seller_1",
        product: activeProduct,
        paymentMethod: "COD",
        sellerHasQris: true,
      })
    ).toThrow(P2PRuleError);

    expect(() =>
      validateCreateP2PInput({
        buyerId: "buyer_1",
        product: { ...activeProduct, status: "TERJUAL" },
        paymentMethod: "COD",
        sellerHasQris: true,
      })
    ).toThrow(P2PRuleError);

    expect(() =>
      validateCreateP2PInput({
        buyerId: "buyer_1",
        product: activeProduct,
        paymentMethod: "COD",
        sellerHasQris: true,
        hasActiveRequestByBuyer: true,
      })
    ).toThrow(P2PRuleError);
  });

  it("sets COD -> MENUNGGU_COD and QR_PENJUAL (with proof) -> MENUNGGU_KONFIRMASI", () => {
    expect(
      validateCreateP2PInput({
        buyerId: "buyer_1",
        product: activeProduct,
        paymentMethod: "COD",
        sellerHasQris: false,
      }).initialStatus
    ).toBe("MENUNGGU_COD");

    expect(() =>
      validateCreateP2PInput({
        buyerId: "buyer_1",
        product: activeProduct,
        paymentMethod: "QR_PENJUAL",
        proofStoragePath: "",
        sellerHasQris: true,
      })
    ).toThrow(P2PRuleError);

    expect(
      validateCreateP2PInput({
        buyerId: "buyer_1",
        product: activeProduct,
        paymentMethod: "QR_PENJUAL",
        proofStoragePath: "payment-proofs/buyer_1/p.png",
        sellerHasQris: true,
      }).initialStatus
    ).toBe("MENUNGGU_KONFIRMASI");
  });
});
