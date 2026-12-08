import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { P2PRuleError, validateCreateP2PInput } from "@/lib/services/p2p";
import { isValidPrivateStoragePath } from "@/lib/validators/safe-paths";

const createP2PSchema = z.object({
  productId: z.string().min(1),
  paymentMethod: z.enum(["COD", "QR_PENJUAL"]),
  proofStoragePath: z.string().optional().nullable(),
  buyerNote: z.string().max(400).optional(),
});

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const json = await req.json();
    const parsed = createP2PSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data pengajuan beli tidak valid" },
        { status: 400 }
      );
    }

    const { productId, paymentMethod, proofStoragePath, buyerNote } = parsed.data;
    if (
      proofStoragePath &&
      !isValidPrivateStoragePath(proofStoragePath, "payment-proofs", user.id)
    ) {
      return NextResponse.json({ error: "Path bukti pembayaran tidak valid" }, { status: 400 });
    }

    const txRecord = await prisma.$transaction(async (tx) => {
      const product = await tx.product.findUnique({
        where: { id: productId },
        include: {
          user: {
            select: {
              id: true,
              isActive: true,
              sellerProfile: { select: { qrisImageUrl: true } },
            },
          },
        },
      });

      if (!product || !product.user.isActive) {
        throw new P2PRuleError("Produk tidak ditemukan", 404);
      }

      const existingActive = await tx.p2PTransaction.findFirst({
        where: {
          productId: product.id,
          buyerId: user.id,
          paymentStatus: { in: ["MENUNGGU_COD", "MENUNGGU_KONFIRMASI"] },
        },
        select: { id: true },
      });

      const { initialStatus } = validateCreateP2PInput({
        buyerId: user.id,
        product: { id: product.id, userId: product.userId, status: product.status },
        paymentMethod,
        proofStoragePath,
        sellerHasQris: Boolean(product.user.sellerProfile?.qrisImageUrl),
        hasActiveRequestByBuyer: Boolean(existingActive),
      });

      return tx.p2PTransaction.create({
        data: {
          productId: product.id,
          buyerId: user.id,
          sellerId: product.userId,
          paymentMethod,
          proofStoragePath: paymentMethod === "QR_PENJUAL" ? proofStoragePath || null : null,
          buyerNote: buyerNote?.trim() || null,
          paymentStatus: initialStatus,
        },
      });
    });

    return NextResponse.json({ transaction: txRecord }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError || err instanceof P2PRuleError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Create P2P tx error:", err);
    return NextResponse.json({ error: "Gagal mengirim pengajuan beli" }, { status: 500 });
  }
}
