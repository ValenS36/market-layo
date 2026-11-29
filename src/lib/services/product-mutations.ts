import type { PrismaClient } from "@prisma/client";

export class ProductMutationError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = "ProductMutationError";
    this.status = status;
  }
}

export function resolveP2PConfirmation(
  action: "TERJUAL" | "BATAL",
  currentStatus: "MENUNGGU_COD" | "MENUNGGU_KONFIRMASI" | "TERJUAL" | "DIBATALKAN"
): {
  nextTxStatus: "TERJUAL" | "DIBATALKAN";
  nextProductStatus?: "TERJUAL";
  cancelCompetingPending: boolean;
} {
  if (currentStatus !== "MENUNGGU_COD" && currentStatus !== "MENUNGGU_KONFIRMASI") {
    throw new ProductMutationError("Transaksi P2P ini sudah dikonfirmasi sebelumnya", 409);
  }
  if (action === "TERJUAL") {
    return {
      nextTxStatus: "TERJUAL",
      nextProductStatus: "TERJUAL",
      cancelCompetingPending: true,
    };
  }
  return {
    nextTxStatus: "DIBATALKAN",
    cancelCompetingPending: false,
  };
}

export async function confirmP2PTransactionDb(
  db: PrismaClient,
  params: { txId: string; sellerId: string; action: "TERJUAL" | "BATAL" }
): Promise<void> {
  await db.$transaction(async (tx) => {
    const p2p = await tx.p2PTransaction.findUnique({
      where: { id: params.txId },
    });
    if (!p2p || p2p.sellerId !== params.sellerId) {
      throw new ProductMutationError("Transaksi P2P tidak ditemukan", 404);
    }

    const decision = resolveP2PConfirmation(params.action, p2p.paymentStatus);

    const updatedTx = await tx.p2PTransaction.updateMany({
      where: {
        id: p2p.id,
        sellerId: params.sellerId,
        paymentStatus: { in: ["MENUNGGU_COD", "MENUNGGU_KONFIRMASI"] },
      },
      data: {
        paymentStatus: decision.nextTxStatus,
        confirmedAt: decision.nextTxStatus === "TERJUAL" ? new Date() : null,
      },
    });
    if (updatedTx.count !== 1) {
      throw new ProductMutationError("Transaksi P2P ini sudah diproses oleh permintaan lain", 409);
    }

    if (decision.nextProductStatus) {
      const updatedProd = await tx.product.updateMany({
        where: { id: p2p.productId, userId: params.sellerId, status: "TERSEDIA" },
        data: { status: decision.nextProductStatus },
      });
      if (updatedProd.count !== 1) {
        throw new ProductMutationError("Produk ini sudah terjual atau dihapus sebelumnya", 409);
      }
    }

    if (decision.cancelCompetingPending) {
      await tx.p2PTransaction.updateMany({
        where: {
          productId: p2p.productId,
          id: { not: p2p.id },
          paymentStatus: { in: ["MENUNGGU_COD", "MENUNGGU_KONFIRMASI"] },
        },
        data: { paymentStatus: "DIBATALKAN" },
      });
    }
  });
}

export async function toggleProductStatusDb(
  db: PrismaClient,
  params: { productId: string; sellerId: string; targetStatus: "TERSEDIA" | "TERJUAL" }
): Promise<void> {
  await db.$transaction(async (tx) => {
    const product = await tx.product.findFirst({
      where: { id: params.productId, userId: params.sellerId, status: { not: "DIHAPUS" } },
    });
    if (!product) {
      throw new ProductMutationError("Produk tidak ditemukan", 404);
    }

    await tx.product.update({
      where: { id: product.id },
      data: { status: params.targetStatus },
    });

    if (params.targetStatus === "TERJUAL") {
      await tx.p2PTransaction.updateMany({
        where: {
          productId: product.id,
          paymentStatus: { in: ["MENUNGGU_COD", "MENUNGGU_KONFIRMASI"] },
        },
        data: { paymentStatus: "DIBATALKAN" },
      });
    }
  });
}

export async function deleteProductDb(
  db: PrismaClient,
  params: { productId: string; sellerId: string }
): Promise<void> {
  await db.$transaction(async (tx) => {
    const product = await tx.product.findFirst({
      where: { id: params.productId, userId: params.sellerId, status: { not: "DIHAPUS" } },
    });
    if (!product) {
      throw new ProductMutationError("Produk tidak ditemukan", 404);
    }

    await tx.product.update({
      where: { id: product.id },
      data: { status: "DIHAPUS" },
    });

    await tx.timelinePost.updateMany({
      where: { productId: product.id },
      data: { status: "DIHAPUS" },
    });

    await tx.p2PTransaction.updateMany({
      where: {
        productId: product.id,
        paymentStatus: { in: ["MENUNGGU_COD", "MENUNGGU_KONFIRMASI"] },
      },
      data: { paymentStatus: "DIBATALKAN" },
    });
  });
}
