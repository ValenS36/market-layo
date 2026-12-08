import React from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { LOCATIONS_MASTER } from "@/config/master-data";
import { AppShell } from "@/components/layout/AppShell";
import { EditProfileClient } from "@/components/profile/EditProfileClient";

export const dynamic = "force-dynamic";

export default async function EditProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/profil/edit");

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    include: { sellerProfile: true },
  });
  if (!dbUser) redirect("/login");

  return (
    <AppShell>
      <EditProfileClient
        isSeller={dbUser.isSeller}
        initialData={{
          fullName: dbUser.fullName,
          email: dbUser.email,
          phoneNumber: dbUser.phoneNumber || "",
          defaultLocationId: dbUser.defaultLocationId || LOCATIONS_MASTER[0].id,
          displayName: dbUser.sellerProfile?.displayName || dbUser.fullName,
          codAreaNote: dbUser.sellerProfile?.codAreaNote || "Indralaya",
          qrisImageUrl: dbUser.sellerProfile?.qrisImageUrl || "",
        }}
      />
    </AppShell>
  );
}
