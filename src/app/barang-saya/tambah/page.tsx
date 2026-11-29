import React from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AppShell } from "@/components/layout/AppShell";
import { ProductFormClient } from "@/components/seller/ProductFormClient";

export const dynamic = "force-dynamic";

export default async function TambahBarangPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/barang-saya/tambah");
  if (!user.isSeller) redirect("/daftar-penjual");

  return (
    <AppShell>
      <ProductFormClient mode="create" />
    </AppShell>
  );
}
