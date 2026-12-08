import React from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { sanitizeRedirectNextUrl } from "@/lib/url-safety";
import { AppShell } from "@/components/layout/AppShell";
import { ProductFormClient } from "@/components/seller/ProductFormClient";

export const dynamic = "force-dynamic";

export default async function TambahBarangPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/barang-saya/tambah");
  if (!user.isSeller) redirect("/daftar-penjual");

  const sp = await searchParams;
  const rawReturnTo = typeof sp.returnTo === "string" ? sp.returnTo : "";
  const returnTo = rawReturnTo ? sanitizeRedirectNextUrl(rawReturnTo) : undefined;

  return (
    <AppShell>
      <ProductFormClient mode="create" returnTo={returnTo} />
    </AppShell>
  );
}
