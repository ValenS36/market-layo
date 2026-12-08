import { prisma } from "@/lib/prisma";

export class P2PRuleError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = "P2PRuleError";
    this.status = status;
  }
}

export function validateCreateP2PInput(params: {
  buyerId: string;
  product: { id: string; userId: string; status: string };
  paymentMethod: "COD" | "QR_PENJUAL";
  proofStoragePath?: string | null;
  sellerHasQris: boolean;
  hasActiveRequestByBuyer?: boolean;
}): { initialStatus: "MENUNGGU_COD" | "MENUNGGU_KONFIRMASI" } {
  if (params.product.userId === params.buyerId) {
    throw new P2PRuleError("Tidak dapat mengajukan pembelian untuk barang milik sendiri", 400);
  }
  if (params.product.status !== "TERSEDIA") {
    throw new P2PRuleError("Barang ini sudah terjual atau tidak lagi tersedia", 409);
  }
  if (params.hasActiveRequestByBuyer) {
    throw new P2PRuleError(
      "Kamu sudah mengajukan pembelian untuk barang ini dan sedang menunggu konfirmasi penjual.",
      409
    );
  }

  if (params.paymentMethod === "COD") {
    return { initialStatus: "MENUNGGU_COD" };
  }

  if (!params.sellerHasQris) {
    throw new P2PRuleError("Penjual belum mengunggah QRIS pribadi. Gunakan metode COD atau chat penjual.", 400);
  }
  if (!params.proofStoragePath || !params.proofStoragePath.trim()) {
    throw new P2PRuleError("Bukti transfer QRIS wajib diunggah sebelum mengirim pengajuan", 400);
  }

  return { initialStatus: "MENUNGGU_KONFIRMASI" };
}

export async function recordUniqueProductView(
  productId: string,
  viewerKey: string,
  dateStr?: string
): Promise<void> {
  const viewedDate = dateStr || new Date().toISOString().slice(0, 10);
  try {
    await prisma.$transaction([
      prisma.productView.create({
        data: { productId, viewerKey, viewedDate },
      }),
      prisma.product.update({
        where: { id: productId },
        data: { viewCount: { increment: 1 } },
      }),
    ]);
  } catch {
    // Unique constraint (productId, viewerKey, viewedDate) already recorded today
  }
}
