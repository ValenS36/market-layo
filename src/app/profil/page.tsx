import React from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/layout/AppShell";
import { GeneralUserProfile } from "@/components/profile/GeneralUserProfile";
import { SellerProfileDashboard } from "@/components/profile/SellerProfileDashboard";

export const dynamic = "force-dynamic";

export default async function ProfilPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/profil");
  }

  const [dbUser, dicariPosts, buyerTransactions] = await Promise.all([
    prisma.user.findUnique({
      where: { id: user.id },
      include: {
        defaultLocation: true,
        sellerProfile: true,
      },
    }),
    prisma.timelinePost.findMany({
      where: { userId: user.id, postType: "DICARI", status: "AKTIF" },
      orderBy: { createdAt: "desc" },
      take: 10,
      select: { id: true, title: true, budgetEstimate: true, createdAt: true },
    }),
    prisma.p2PTransaction.findMany({
      where: { buyerId: user.id },
      orderBy: { createdAt: "desc" },
      take: 10,
      include: { product: { select: { slug: true, title: true, price: true } } },
    }),
  ]);

  if (!dbUser) redirect("/login");
  const locationName = dbUser.defaultLocation?.name || "Indralaya";

  if (!dbUser.isSeller) {
    return (
      <AppShell>
        <GeneralUserProfile
          user={{
            id: dbUser.id,
            fullName: dbUser.fullName,
            email: dbUser.email,
            phoneNumber: dbUser.phoneNumber,
            avatarUrl: dbUser.avatarUrl,
            createdAt: dbUser.createdAt.toISOString(),
          }}
          locationName={locationName}
          sellerApplicationStatus={dbUser.sellerProfile?.verificationStatus || null}
          sellerRejectionReason={dbUser.sellerProfile?.rejectionReason || null}
          dicariPosts={dicariPosts}
          buyerTransactions={buyerTransactions}
        />
      </AppShell>
    );
  }

  const [incomingP2P, tersediaCount, terjualCount, boostedCount] = await Promise.all([
    prisma.p2PTransaction.findMany({
      where: {
        sellerId: dbUser.id,
        paymentStatus: { in: ["MENUNGGU_COD", "MENUNGGU_KONFIRMASI"] },
      },
      orderBy: { createdAt: "desc" },
      include: {
        buyer: { select: { fullName: true } },
        product: { select: { id: true, title: true, price: true } },
      },
    }),
    prisma.product.count({ where: { userId: dbUser.id, status: "TERSEDIA" } }),
    prisma.product.count({ where: { userId: dbUser.id, status: "TERJUAL" } }),
    prisma.product.count({
      where: {
        userId: dbUser.id,
        status: "TERSEDIA",
        isPromoted: true,
        OR: [{ promotedUntil: null }, { promotedUntil: { gt: new Date() } }],
      },
    }),
  ]);

  return (
    <AppShell>
      <SellerProfileDashboard
        user={{
          id: dbUser.id,
          fullName: dbUser.fullName,
          email: dbUser.email,
          phoneNumber: dbUser.phoneNumber,
          createdAt: dbUser.createdAt.toISOString(),
        }}
        sellerProfile={
          dbUser.sellerProfile
            ? {
                displayName: dbUser.sellerProfile.displayName,
                codAreaNote: dbUser.sellerProfile.codAreaNote,
                hasPaidBadge: dbUser.sellerProfile.hasPaidBadge,
              }
            : null
        }
        locationName={locationName}
        incomingP2P={incomingP2P}
        productStats={{ tersedia: tersediaCount, terjual: terjualCount, boosted: boostedCount }}
        dicariPosts={dicariPosts}
        buyerTransactions={buyerTransactions}
      />
    </AppShell>
  );
}
