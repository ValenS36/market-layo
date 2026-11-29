import type { PrismaClient } from "@prisma/client";
import { getServicePrice, type BoostOrSponsorTier } from "@/config/pricing";

export class MonetizationError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = "MonetizationError";
    this.status = status;
  }
}

export async function createBoostSubmission(
  db: PrismaClient,
  params: {
    userId: string;
    productId: string;
    packageTier: BoostOrSponsorTier;
    proofStoragePath: string;
  }
): Promise<{ servicePaymentId: string; amount: number }> {
  const amount = getServicePrice("BOOST", params.packageTier);

  return db.$transaction(async (tx) => {
    const product = await tx.product.findFirst({
      where: { id: params.productId, userId: params.userId, status: "TERSEDIA" },
      select: { id: true },
    });
    if (!product) {
      throw new MonetizationError(
        "Hanya barang milikmu yang berstatus TERSEDIA yang dapat dipromosikan",
        404
      );
    }

    const payment = await tx.servicePayment.create({
      data: {
        userId: params.userId,
        serviceType: "BOOST",
        packageTier: params.packageTier,
        amount,
        proofStoragePath: params.proofStoragePath,
        status: "MENUNGGU_VERIFIKASI",
      },
    });

    await tx.postPromotion.create({
      data: {
        productId: params.productId,
        userId: params.userId,
        servicePaymentId: payment.id,
        packageTier: params.packageTier,
        status: "MENUNGGU",
      },
    });

    return { servicePaymentId: payment.id, amount };
  });
}

export async function createBadgeSubmission(
  db: PrismaClient,
  params: { userId: string; proofStoragePath: string }
): Promise<{ servicePaymentId: string; amount: number }> {
  const amount = getServicePrice("LENCANA", "ONE_TIME");

  return db.$transaction(async (tx) => {
    const sellerProfile = await tx.sellerProfile.findUnique({
      where: { userId: params.userId },
      select: { id: true, verificationStatus: true, hasPaidBadge: true },
    });
    if (!sellerProfile || sellerProfile.verificationStatus !== "APPROVED") {
      throw new MonetizationError(
        "Verifikasi KTP/KTM penjual wajib disetujui Admin terlebih dahulu",
        403
      );
    }
    if (sellerProfile.hasPaidBadge) {
      throw new MonetizationError("Lencana Penjual Terverifikasi kamu sudah aktif permanen", 409);
    }

    const pending = await tx.badgeApplication.findFirst({
      where: { userId: params.userId, status: "MENUNGGU" },
      select: { id: true },
    });
    if (pending) {
      throw new MonetizationError(
        "Pengajuan Lencana sebelumnya masih menunggu verifikasi Admin",
        409
      );
    }

    const payment = await tx.servicePayment.create({
      data: {
        userId: params.userId,
        serviceType: "LENCANA",
        packageTier: "ONE_TIME",
        amount,
        proofStoragePath: params.proofStoragePath,
        status: "MENUNGGU_VERIFIKASI",
      },
    });

    await tx.badgeApplication.create({
      data: {
        sellerProfileId: sellerProfile.id,
        userId: params.userId,
        servicePaymentId: payment.id,
        status: "MENUNGGU",
      },
    });

    return { servicePaymentId: payment.id, amount };
  });
}

export async function createSponsorSubmission(
  db: PrismaClient,
  params: {
    userId: string;
    businessName: string;
    businessType: string;
    packageTier: BoostOrSponsorTier;
    placement: "BERANDA" | "LINIMASA" | "KEDUANYA";
    bannerImageUrl: string;
    targetUrl: string;
    proofStoragePath: string;
  }
): Promise<{ servicePaymentId: string; sponsorAdId: string; amount: number }> {
  const amount = getServicePrice("IKLAN_SPONSOR", params.packageTier);

  return db.$transaction(async (tx) => {
    const payment = await tx.servicePayment.create({
      data: {
        userId: params.userId,
        serviceType: "IKLAN_SPONSOR",
        packageTier: params.packageTier,
        amount,
        proofStoragePath: params.proofStoragePath,
        status: "MENUNGGU_VERIFIKASI",
      },
    });

    const sponsorAd = await tx.sponsorAd.create({
      data: {
        userId: params.userId,
        servicePaymentId: payment.id,
        businessName: params.businessName.trim(),
        businessType: params.businessType.trim(),
        packageTier: params.packageTier,
        placement: params.placement,
        submissionSource: "WEB_FORM",
        bannerImageUrl: params.bannerImageUrl,
        targetUrl: params.targetUrl.trim(),
        status: "MENUNGGU",
      },
    });

    return { servicePaymentId: payment.id, sponsorAdId: sponsorAd.id, amount };
  });
}
