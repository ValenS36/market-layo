import { describe, it, expect, vi } from "vitest";
import {
  resolveP2PConfirmation,
  toggleProductStatusDb,
  deleteProductDb,
} from "@/lib/services/product-mutations";

describe("P2P Confirmation & Product Status Coupling", () => {
  it("resolves Konfirmasi Terjual -> Product TERJUAL + cancel competing pending txs, and Batal -> keep product", () => {
    expect(resolveP2PConfirmation("TERJUAL", "MENUNGGU_KONFIRMASI")).toEqual({
      nextTxStatus: "TERJUAL",
      nextProductStatus: "TERJUAL",
      cancelCompetingPending: true,
    });
    expect(resolveP2PConfirmation("BATAL", "MENUNGGU_COD")).toEqual({
      nextTxStatus: "DIBATALKAN",
      cancelCompetingPending: false,
    });
    expect(() => resolveP2PConfirmation("TERJUAL", "TERJUAL")).toThrow();
  });

  it("auto-cancels competing pending P2P transactions when seller toggles product to TERJUAL, and allows reopen to TERSEDIA", async () => {
    const mockTx = {
      product: {
        findFirst: vi.fn().mockResolvedValue({ id: "p1", userId: "s1", status: "TERSEDIA" }),
        update: vi.fn().mockResolvedValue({}),
      },
      p2PTransaction: { updateMany: vi.fn().mockResolvedValue({ count: 2 }) },
    };
    const mockDb = { $transaction: (fn: (tx: typeof mockTx) => Promise<void>) => fn(mockTx) } as any;
    await toggleProductStatusDb(mockDb, {
      productId: "p1",
      sellerId: "s1",
      targetStatus: "TERJUAL",
    });
    expect(mockTx.p2PTransaction.updateMany).toHaveBeenCalledWith({
      where: {
        productId: "p1",
        paymentStatus: { in: ["MENUNGGU_COD", "MENUNGGU_KONFIRMASI"] },
      },
      data: { paymentStatus: "DIBATALKAN" },
    });

    mockTx.p2PTransaction.updateMany.mockClear();
    await toggleProductStatusDb(mockDb, {
      productId: "p1",
      sellerId: "s1",
      targetStatus: "TERSEDIA",
    });
    expect(mockTx.product.update).toHaveBeenCalledWith({
      where: { id: "p1" },
      data: { status: "TERSEDIA" },
    });
    expect(mockTx.p2PTransaction.updateMany).not.toHaveBeenCalled();
  });

  it("cascades DIHAPUS to linked TimelinePosts when seller deletes product", async () => {
    const mockTx = {
      product: {
        findFirst: vi.fn().mockResolvedValue({ id: "p1", userId: "s1", status: "TERSEDIA" }),
        update: vi.fn().mockResolvedValue({}),
      },
      timelinePost: { updateMany: vi.fn().mockResolvedValue({ count: 1 }) },
      p2PTransaction: { updateMany: vi.fn().mockResolvedValue({ count: 0 }) },
    };
    const mockDb = { $transaction: (fn: (tx: typeof mockTx) => Promise<void>) => fn(mockTx) } as any;
    await deleteProductDb(mockDb, { productId: "p1", sellerId: "s1" });
    expect(mockTx.product.update).toHaveBeenCalledWith({
      where: { id: "p1" },
      data: { status: "DIHAPUS" },
    });
    expect(mockTx.timelinePost.updateMany).toHaveBeenCalledWith({
      where: { productId: "p1" },
      data: { status: "DIHAPUS" },
    });
  });
});
