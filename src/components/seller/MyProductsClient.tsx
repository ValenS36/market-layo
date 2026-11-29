"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, Check, Edit, Eye, Plus, Rocket, Trash2, X } from "lucide-react";
import { formatRelativeTimeId, formatRupiah } from "@/lib/format";
import { BrutalBadge } from "@/components/ui/BrutalBadge";
import { BrutalButton } from "@/components/ui/BrutalButton";
import { BrutalCard } from "@/components/ui/BrutalCard";

export interface IncomingP2PItem {
  id: string;
  productId: string;
  productTitle: string;
  productPrice: number;
  buyerName: string;
  paymentMethod: "COD" | "QR_PENJUAL";
  paymentStatus: string;
  proofStoragePath: string | null;
  buyerNote: string | null;
  createdAt: string;
}

export interface ManagedProductItem {
  id: string;
  slug: string;
  title: string;
  price: number;
  status: string;
  isPromoted: boolean;
  thumbnailUrl: string;
  locationName: string;
  categoryName: string;
}

export function MyProductsClient({
  incomingP2P,
  products,
}: {
  incomingP2P: IncomingP2PItem[];
  products: ManagedProductItem[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"ALL" | "TERSEDIA" | "TERJUAL" | "BOOST">("ALL");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [proofPreviewUrl, setProofPreviewUrl] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ManagedProductItem | null>(null);

  const filtered = products.filter((p) => {
    if (tab === "TERSEDIA") return p.status === "TERSEDIA";
    if (tab === "TERJUAL") return p.status === "TERJUAL";
    if (tab === "BOOST") return p.isPromoted;
    return true;
  });

  async function handleConfirmP2P(txId: string, action: "TERJUAL" | "BATAL") {
    setBusyId(txId);
    try {
      const res = await fetch(`/api/p2p/${txId}/confirm`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (res.ok) router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleStatus(product: ManagedProductItem) {
    const next = product.status === "TERJUAL" ? "TERSEDIA" : "TERJUAL";
    setBusyId(product.id);
    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ statusToggle: next }),
      });
      if (res.ok) router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteProduct() {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    try {
      const res = await fetch(`/api/products/${deleteTarget.id}`, { method: "DELETE" });
      if (res.ok) {
        setDeleteTarget(null);
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col justify-between gap-4 border-2 md:border-[2.5px] border-black bg-white p-5 sm:flex-row sm:items-center brutal-shadow-sm">
        <div>
          <h1 className="font-display text-2xl font-bold">Barang Saya &amp; Konfirmasi P2P</h1>
          <p className="mt-1 text-xs text-[#52525B]">
            Ubah status TERSEDIA / TERJUAL, proses pengajuan beli pembeli, atau ajukan Boost.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/barang-saya/tambah">
            <BrutalButton variant="yellow">
              <Plus className="h-4 w-4" /> Tambah Barang
            </BrutalButton>
          </Link>
        </div>
      </div>

      {/* Incoming P2P Transactions Notification Panel */}
      {incomingP2P.length > 0 && (
        <div className="space-y-3 border-[2.5px] border-black bg-[#FFD23F] p-4 md:p-5 brutal-shadow-md">
          <div className="flex items-center gap-2 font-display text-lg font-bold">
            <Bell className="h-5 w-5" />
            <span>{incomingP2P.length} USER INGIN TRANSAKSI (P2P)</span>
          </div>
          <div className="space-y-3">
            {incomingP2P.map((tx) => (
              <div
                key={tx.id}
                className="flex flex-col justify-between gap-3 border-2 border-black bg-white p-4 md:flex-row md:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-base font-bold">{tx.productTitle}</span>
                    <BrutalBadge tone={tx.paymentMethod === "QR_PENJUAL" ? "sky" : "mint"}>
                      {tx.paymentMethod === "QR_PENJUAL" ? "QRIS PENJUAL" : "COD TUNAI"}
                    </BrutalBadge>
                  </div>
                  <p className="text-xs font-medium">
                    Pembeli: <strong>{tx.buyerName}</strong> • Nominal:{" "}
                    <strong className="font-mono">{formatRupiah(tx.productPrice)}</strong> •{" "}
                    {formatRelativeTimeId(tx.createdAt)}
                  </p>
                  {tx.buyerNote && (
                    <p className="border-l-2 border-black pl-2 text-xs text-[#52525B]">
                      Catatan: {tx.buyerNote}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {tx.proofStoragePath && (
                    <BrutalButton
                      type="button"
                      variant="sky"
                      size="sm"
                      onClick={() =>
                        setProofPreviewUrl(`/api/files/private/${tx.proofStoragePath}`)
                      }
                    >
                      <Eye className="h-3.5 w-3.5" /> Lihat Bukti QR
                    </BrutalButton>
                  )}
                  <BrutalButton
                    type="button"
                    variant="mint"
                    size="sm"
                    disabled={busyId === tx.id}
                    onClick={() => handleConfirmP2P(tx.id, "TERJUAL")}
                  >
                    <Check className="h-3.5 w-3.5" /> Konfirmasi Terjual
                  </BrutalButton>
                  <BrutalButton
                    type="button"
                    variant="coral"
                    size="sm"
                    disabled={busyId === tx.id}
                    onClick={() => handleConfirmP2P(tx.id, "BATAL")}
                  >
                    <X className="h-3.5 w-3.5" /> Transaksi Batal
                  </BrutalButton>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="grid grid-cols-4 border-2 border-black bg-white">
        {[
          { key: "ALL", label: `Semua (${products.length})` },
          { key: "TERSEDIA", label: "Tersedia" },
          { key: "TERJUAL", label: "Terjual" },
          { key: "BOOST", label: "Boost" },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key as typeof tab)}
            className={`min-h-[44px] cursor-pointer border-r-2 last:border-r-0 border-black text-xs font-bold ${
              tab === t.key ? "bg-[#FFD23F]" : "hover:bg-[#F4F1E8]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Product List */}
      {filtered.length === 0 ? (
        <BrutalCard className="p-8 text-center">
          <p className="font-display text-base font-bold">Belum ada barang di tab ini.</p>
          <Link href="/barang-saya/tambah" className="mt-3 inline-block">
            <BrutalButton variant="yellow">+ Tambah Barang Sekarang</BrutalButton>
          </Link>
        </BrutalCard>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const isSold = item.status === "TERJUAL";
            return (
              <BrutalCard key={item.id} className="p-4">
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                  <div className="flex items-center gap-3.5">
                    <img
                      src={item.thumbnailUrl}
                      alt={item.title}
                      className="h-20 w-20 shrink-0 border-2 border-black object-cover"
                    />
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <BrutalBadge tone={isSold ? "concrete" : "mint"}>
                          {item.status}
                        </BrutalBadge>
                        {item.isPromoted && <BrutalBadge tone="yellow">★ BOOST</BrutalBadge>}
                      </div>
                      <Link
                        href={`/barang/${item.slug}`}
                        className="block font-display text-base font-bold hover:underline"
                      >
                        {item.title}
                      </Link>
                      <p className="font-mono text-sm font-bold">{formatRupiah(item.price)}</p>
                      <p className="text-xs text-[#52525B]">
                        {item.categoryName} • {item.locationName}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <BrutalButton
                      type="button"
                      variant={isSold ? "mint" : "concrete"}
                      size="sm"
                      disabled={busyId === item.id}
                      onClick={() => handleToggleStatus(item)}
                    >
                      {isSold ? "Aktifkan Lagi" : "Tandai Terjual"}
                    </BrutalButton>
                    {!isSold && (
                      <Link href={`/barang-saya/${item.id}/promosi`}>
                        <BrutalButton type="button" variant="yellow" size="sm">
                          <Rocket className="h-3.5 w-3.5" /> Promosikan
                        </BrutalButton>
                      </Link>
                    )}
                    <Link href={`/barang-saya/${item.id}/edit`}>
                      <BrutalButton type="button" variant="white" size="sm">
                        <Edit className="h-3.5 w-3.5" /> Edit
                      </BrutalButton>
                    </Link>
                    <BrutalButton
                      type="button"
                      variant="coral"
                      size="sm"
                      onClick={() => setDeleteTarget(item)}
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Hapus
                    </BrutalButton>
                  </div>
                </div>
              </BrutalCard>
            );
          })}
        </div>
      )}

      {/* Private QR Proof Preview Modal */}
      {proofPreviewUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md border-[3px] border-black bg-[#FFFDF5] p-5 brutal-shadow-lg">
            <div className="flex items-center justify-between border-b-2 border-black pb-2.5">
              <h3 className="font-display text-base font-bold">Bukti Pembayaran QRIS (Privat)</h3>
              <button
                type="button"
                onClick={() => setProofPreviewUrl(null)}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center border-2 border-black bg-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img
              src={proofPreviewUrl}
              alt="Bukti pembayaran pembeli"
              className="mt-4 max-h-96 w-full border-2 border-black bg-white object-contain"
            />
          </div>
        </div>
      )}

      {/* Confirm Delete Product Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md border-[3px] border-black bg-[#FFFDF5] p-5 brutal-shadow-lg">
            <h3 className="font-display text-lg font-bold">Hapus Barang dari Katalog?</h3>
            <p className="mt-2 text-sm text-[#52525B]">
              Barang <strong>{deleteTarget.title}</strong> dan postingan DIJUAL terkait di Linimasa
              akan dihapus permanen dari daftar publik.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <BrutalButton type="button" variant="white" onClick={() => setDeleteTarget(null)}>
                Batal
              </BrutalButton>
              <BrutalButton
                type="button"
                variant="coral"
                disabled={busyId === deleteTarget.id}
                onClick={handleDeleteProduct}
              >
                Ya, Hapus Barang
              </BrutalButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
