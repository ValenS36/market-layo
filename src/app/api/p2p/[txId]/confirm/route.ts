import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireSeller } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  confirmP2PTransactionDb,
  ProductMutationError,
} from "@/lib/services/product-mutations";

const confirmSchema = z.object({
  action: z.enum(["TERJUAL", "BATAL"]),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ txId: string }> }
) {
  try {
    const seller = await requireSeller();
    const { txId } = await context.params;
    const json = await req.json();
    const parsed = confirmSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Aksi konfirmasi tidak valid" }, { status: 400 });
    }

    await confirmP2PTransactionDb(prisma, {
      txId,
      sellerId: seller.id,
      action: parsed.data.action,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError || err instanceof ProductMutationError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Confirm P2P error:", err);
    return NextResponse.json({ error: "Gagal memproses konfirmasi transaksi" }, { status: 500 });
  }
}
