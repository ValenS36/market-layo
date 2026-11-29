import React from "react";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/layout/AppShell";
import { ProductFormClient } from "@/components/seller/ProductFormClient";

export const dynamic = "force-dynamic";

export default async function EditBarangPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/barang-saya");
  if (!user.isSeller) redirect("/daftar-penjual");

  const { id } = await params;
  const product = await prisma.product.findFirst({
    where: { id, userId: user.id, status: { not: "DIHAPUS" } },
    include: { images: { orderBy: { sortOrder: "asc" } } },
  });
  if (!product) notFound();

  return (
    <AppShell>
      <ProductFormClient
        mode="edit"
        initialProduct={{
          id: product.id,
          title: product.title,
          description: product.description,
          price: product.price,
          categoryId: product.categoryId,
          locationId: product.locationId,
          condition: product.condition,
          images: product.images.map((i) => i.imageUrl),
        }}
      />
    </AppShell>
  );
}
