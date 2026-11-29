import type { PrismaClient } from "@prisma/client";
import { getPackageDurationDays, type BoostOrSponsorTier } from "@/config/pricing";

export class AdminActionError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = "AdminActionError";
    this.status = status;
  }
}

export async function processServicePaymentDecision(
  db: PrismaClient,
  params: {
    payId: string;
    adminId: string;
    decision: "DISETUJUI" | "DITOLAK";
    adminNote?: string;
    now?: Date;
  }
): Promise<void> {
  const now = params.now || new Date();

  await db.$transaction(async (tx) => {
    const payment = await tx.servicePayment.findUnique({ where: { id: params.payId } });
    if (!payment) {
      throw new AdminActionError("Pembayaran jasa tidak ditemukan", 404);
    }
    if (payment.status !== "MENUNGGU_VERIFIKASI") {
      throw new AdminActionError("Pembayaran ini sudah diverifikasi sebelumnya", 409);
    }

    const claimed = await tx.servicePayment.updateMany({
      where: { id: payment.id, status: "MENUNGGU_VERIFIKASI" },
      data: {
        status: params.decision,
        adminNote: params.adminNote?.trim() || null,
        verifiedById: params.adminId,
        verifiedAt: now,
      },
    });
    if (claimed.count !== 1) {
      throw new AdminActionError("Pembayaran ini sudah diproses oleh permintaan lain", 409);
    }

    if (payment.serviceType === "BOOST") {
      const promo = await tx.postPromotion.findUnique({ where: { servicePaymentId: payment.id } });
      if (!promo) return;

      if (params.decision === "DISETUJUI") {
        const days = getPackageDurationDays(promo.packageTier as BoostOrSponsorTier);
        const endAt = new Date(now.getTime() + days * 86400000);
        await tx.postPromotion.update({
          where: { id: promo.id },
          data: { status: "AKTIF", startAt: now, endAt },
        });
        await tx.product.update({
          where: { id: promo.productId },
          data: { isPromoted: true, promotedUntil: endAt },
        });
      } else {
        await tx.postPromotion.update({
          where: { id: promo.id },
          data: { status: "DITOLAK" },
        });
      }
      return;
    }

    if (payment.serviceType === "IKLAN_SPONSOR") {
      const ad = await tx.sponsorAd.findUnique({ where: { servicePaymentId: payment.id } });
      if (!ad) return;

      if (params.decision === "DISETUJUI") {
        const days = getPackageDurationDays(ad.packageTier as BoostOrSponsorTier);
        const endAt = new Date(now.getTime() + days * 86400000);
        await tx.sponsorAd.update({
          where: { id: ad.id },
          data: { status: "AKTIF", startAt: now, endAt },
        });
      } else {
        await tx.sponsorAd.update({
          where: { id: ad.id },
          data: { status: "DITOLAK" },
        });
      }
      return;
    }

    if (payment.serviceType === "LENCANA") {
      const app = await tx.badgeApplication.findUnique({ where: { servicePaymentId: payment.id } });
      if (!app) return;

      if (params.decision === "DISETUJUI") {
        await tx.badgeApplication.update({
          where: { id: app.id },
          data: { status: "DISETUJUI", adminNote: params.adminNote || null },
        });
        await tx.sellerProfile.update({
          where: { id: app.sellerProfileId },
          data: { hasPaidBadge: true, badgeGrantedAt: now },
        });
      } else {
        await tx.badgeApplication.update({
          where: { id: app.id },
          data: { status: "DITOLAK", adminNote: params.adminNote || null },
        });
      }
    }
  });
}

export async function processSellerVerificationDecision(
  db: PrismaClient,
  params: {
    sellerUserId: string;
    adminId: string;
    action: "APPROVE" | "REJECT" | "DELETE_KTP" | "TOGGLE_ACTIVE";
    reason?: string;
  }
): Promise<{ deletedDocPath?: string | null }> {
  return db.$transaction(async (tx) => {
    const user = await tx.user.findUnique({
      where: { id: params.sellerUserId },
      include: { sellerProfile: true },
    });
    if (!user) throw new AdminActionError("Pengguna tidak ditemukan", 404);

    if (params.action === "TOGGLE_ACTIVE") {
      await tx.user.update({
        where: { id: user.id },
        data: { isActive: !user.isActive },
      });
      return {};
    }

    if (!user.sellerProfile) {
      throw new AdminActionError("Profil penjual tidak ditemukan", 404);
    }

    if (params.action === "APPROVE") {
      await tx.sellerProfile.update({
        where: { userId: user.id },
        data: {
          verificationStatus: "APPROVED",
          rejectionReason: null,
          verifiedById: params.adminId,
          verifiedAt: new Date(),
        },
      });
      await tx.user.update({
        where: { id: user.id },
        data: { isSeller: true },
      });
      return {};
    }

    if (params.action === "REJECT") {
      await tx.sellerProfile.update({
        where: { userId: user.id },
        data: {
          verificationStatus: "REJECTED",
          rejectionReason: params.reason?.trim() || "Dokumen identitas kurang jelas",
          verifiedById: params.adminId,
          verifiedAt: new Date(),
        },
      });
      await tx.user.update({
        where: { id: user.id },
        data: { isSeller: false },
      });
      return {};
    }

    if (params.action === "DELETE_KTP") {
      if (user.sellerProfile.verificationStatus !== "APPROVED") {
        throw new AdminActionError("Foto KTP hanya dapat dihapus setelah penjual disetujui", 400);
      }
      const prevPath = user.sellerProfile.identityDocPath;
      await tx.sellerProfile.update({
        where: { userId: user.id },
        data: { identityDocPath: null },
      });
      return { deletedDocPath: prevPath };
    }

    return {};
  });
}

export async function processModerationDecision(
  db: PrismaClient,
  params: {
    reportId: string;
    adminId: string;
    action: "DELETE_CONTENT" | "IGNORE" | "DEACTIVATE_USER";
  }
): Promise<void> {
  await db.$transaction(async (tx) => {
    const report = await tx.postReport.findUnique({
      where: { id: params.reportId },
      include: {
        product: { select: { id: true, userId: true } },
        timelinePost: { select: { id: true, userId: true } },
        chatRoom: { select: { id: true, buyerId: true, sellerId: true } },
      },
    });
    if (!report) throw new AdminActionError("Laporan tidak ditemukan", 404);

    if (params.action === "IGNORE") {
      await tx.postReport.update({
        where: { id: report.id },
        data: { status: "DIABAIKAN", reviewedById: params.adminId, reviewedAt: new Date() },
      });
      return;
    }

    if (params.action === "DELETE_CONTENT") {
      if (report.targetType === "PRODUCT" && report.productId) {
        await tx.product.update({ where: { id: report.productId }, data: { status: "DIHAPUS" } });
        await tx.timelinePost.updateMany({
          where: { productId: report.productId },
          data: { status: "DIHAPUS" },
        });
      } else if (report.targetType === "TIMELINE" && report.timelinePostId) {
        await tx.timelinePost.update({
          where: { id: report.timelinePostId },
          data: { status: "DIHAPUS" },
        });
      }
      await tx.postReport.update({
        where: { id: report.id },
        data: { status: "DIHAPUS", reviewedById: params.adminId, reviewedAt: new Date() },
      });
      return;
    }

    if (params.action === "DEACTIVATE_USER") {
      const targetUserId =
        report.product?.userId ||
        report.timelinePost?.userId ||
        (report.chatRoom
          ? report.chatRoom.buyerId === report.reporterId
            ? report.chatRoom.sellerId
            : report.chatRoom.buyerId
          : null);
      if (targetUserId) {
        await tx.user.update({ where: { id: targetUserId }, data: { isActive: false } });
      }
      await tx.postReport.update({
        where: { id: report.id },
        data: { status: "DIHAPUS", reviewedById: params.adminId, reviewedAt: new Date() },
      });
    }
  });
}

export async function revokeSellerBadge(
  db: PrismaClient,
  params: { badgeId: string; adminNote?: string }
): Promise<void> {
  await db.$transaction(async (tx) => {
    const badge = await tx.badgeApplication.findUnique({ where: { id: params.badgeId } });
    if (!badge) throw new AdminActionError("Data lencana tidak ditemukan", 404);

    await tx.badgeApplication.update({
      where: { id: badge.id },
      data: {
        status: "DICABUT",
        adminNote: params.adminNote?.trim() || "Dicabut oleh Admin",
      },
    });

    await tx.sellerProfile.update({
      where: { id: badge.sellerProfileId },
      data: { hasPaidBadge: false },
    });
  });
}
