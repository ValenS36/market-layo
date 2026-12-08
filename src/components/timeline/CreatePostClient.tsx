"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Plus, CheckCircle2 } from "lucide-react";
import { CATEGORIES_MASTER, LOCATIONS_MASTER } from "@/config/master-data";
import { formatRupiah } from "@/lib/format";
import { BrutalButton } from "@/components/ui/BrutalButton";
import { BrutalCard } from "@/components/ui/BrutalCard";
import { BrutalInput } from "@/components/ui/BrutalInput";
import { BrutalBadge } from "@/components/ui/BrutalBadge";
import { BecomeSellerModal } from "@/components/modals/BecomeSellerModal";

export interface SellerSelectableProduct {
  id: string;
  title: string;
  price: number;
  thumbnailUrl: string;
  hasActiveTimelinePost: boolean;
}

export function CreatePostClient({
  initialTab,
  isSeller,
  sellerVerificationStatus,
  sellerProducts,
}: {
  initialTab: "DICARI" | "DIJUAL";
  isSeller: boolean;
  sellerVerificationStatus?: "PENDING" | "APPROVED" | "REJECTED" | null;
  sellerProducts: SellerSelectableProduct[];
}) {
  const router = useRouter();
  const [postType, setPostType] = useState<"DICARI" | "DIJUAL">(
    initialTab === "DIJUAL" && isSeller ? "DIJUAL" : "DICARI"
  );
  const [sellerModalOpen, setSellerModalOpen] = useState(
    initialTab === "DIJUAL" && !isSeller
  );

  // DICARI fields
  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState(CATEGORIES_MASTER[0].id);
  const [locationId, setLocationId] = useState(LOCATIONS_MASTER[0].id);
  const [budgetEstimate, setBudgetEstimate] = useState("");
  const [description, setDescription] = useState("");

  // DIJUAL (Case 2) field — max 1 product per 1 post
  const [selectedProductId, setSelectedProductId] = useState(
    sellerProducts.find((p) => !p.hasActiveTimelinePost)?.id || ""
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleSelectDijualTab() {
    if (!isSeller) {
      setSellerModalOpen(true);
      return;
    }
    setError(null);
    setPostType("DIJUAL");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const payload =
        postType === "DIJUAL"
          ? {
              postType: "DIJUAL",
              productId: selectedProductId,
              description,
            }
          : {
              postType: "DICARI",
              title,
              categoryId,
              locationId,
              budgetEstimate: budgetEstimate ? Number(budgetEstimate) : null,
              description,
            };

      const res = await fetch("/api/timeline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menerbitkan postingan");
      router.push("/linimasa");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A] md:text-3xl">
          Buat Postingan di Linimasa
        </h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Pilih jenis postingan sesuai kebutuhanmu di komunitas MarketLayo Indralaya.
        </p>
      </div>

      {/* Type Switcher (Case 1 vs Case 2) */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => {
            setError(null);
            setPostType("DICARI");
          }}
          className={`flex min-h-[88px] cursor-pointer flex-col items-start justify-between rounded-2xl border p-4 text-left transition-all ${
            postType === "DICARI"
              ? "border-[#2563EB] bg-[#EFF6FF] ring-2 ring-[#2563EB]/20 shadow-sm"
              : "border-[#E2E8F0] bg-white hover:bg-[#F8FAFC]"
          }`}
        >
          <BrutalBadge tone="orange">Dicari (Permintaan)</BrutalBadge>
          <p className="mt-2 text-sm font-semibold text-[#0F172A]">
            Butuh barang bekas? Posting kriteria &amp; anggaranmu.
          </p>
        </button>

        <button
          type="button"
          onClick={handleSelectDijualTab}
          className={`flex min-h-[88px] cursor-pointer flex-col items-start justify-between rounded-2xl border p-4 text-left transition-all ${
            !isSeller
              ? "border-[#E2E8F0] bg-[#F1F5F9] text-[#475569]"
              : postType === "DIJUAL"
              ? "border-[#10B981] bg-[#ECFDF5] ring-2 ring-[#10B981]/20 shadow-sm"
              : "border-[#E2E8F0] bg-white hover:bg-[#F8FAFC]"
          }`}
        >
          <div className="flex w-full items-center justify-between gap-2">
            <BrutalBadge tone={isSeller ? "mint" : "concrete"}>Dijual (Penawaran)</BrutalBadge>
            {!isSeller && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#E2E8F0] bg-white px-2.5 py-0.5 text-[10px] font-semibold text-[#475569]">
                <Lock className="h-3 w-3" /> Khusus Penjual
              </span>
            )}
          </div>
          <p className="mt-2 text-sm font-semibold text-[#0F172A]">
            {isSeller
              ? "Pilih 1 barang Tersedia dari Barang Saya untuk ditawarkan."
              : "Terkunci untuk Pengguna Umum — Klik untuk daftar menjadi Penjual."}
          </p>
        </button>
      </div>

      <BrutalCard className="p-5 md:p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          {postType === "DIJUAL" ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3.5">
                <div>
                  <h2 className="text-lg font-bold text-[#0F172A]">
                    Pilih 1 Barang dari Katalog Barang Saya
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    Aturan Linimasa: maksimal 1 produk untuk 1 postingan Dijual aktif.
                  </p>
                </div>
                <Link href="/barang-saya/tambah">
                  <BrutalButton type="button" variant="yellow" size="sm">
                    <Plus className="h-4 w-4" /> Tambah Barang Baru
                  </BrutalButton>
                </Link>
              </div>

              {sellerProducts.length === 0 ? (
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 text-center">
                  <p className="text-sm font-bold text-[#0F172A]">
                    Belum ada barang berstatus Tersedia di menu Barang Saya.
                  </p>
                  <p className="mt-1 text-xs text-[#64748B]">
                    Tambahkan barang ke katalog terlebih dahulu sebelum mempostingnya ke Linimasa.
                  </p>
                  <Link href="/barang-saya/tambah" className="mt-4 inline-block">
                    <BrutalButton type="button" variant="yellow">
                      + Tambah Barang ke Katalog →
                    </BrutalButton>
                  </Link>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {sellerProducts.map((prod) => {
                    const selected = selectedProductId === prod.id;
                    return (
                      <label
                        key={prod.id}
                        className={`flex items-center gap-3 rounded-xl border p-3 transition-all ${
                          prod.hasActiveTimelinePost
                            ? "cursor-not-allowed border-[#E2E8F0] bg-[#F1F5F9] opacity-65"
                            : selected
                            ? "cursor-pointer border-[#2563EB] bg-[#EFF6FF]/60 ring-1 ring-[#2563EB]"
                            : "cursor-pointer border-[#E2E8F0] bg-white hover:bg-[#F8FAFC]"
                        }`}
                      >
                        <input
                          type="radio"
                          name="productId"
                          value={prod.id}
                          disabled={prod.hasActiveTimelinePost}
                          checked={selected}
                          onChange={() => setSelectedProductId(prod.id)}
                          className="h-4 w-4 accent-[#2563EB]"
                        />
                        <img
                          src={prod.thumbnailUrl}
                          alt={prod.title}
                          className="h-14 w-14 shrink-0 rounded-xl border border-[#E2E8F0] object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-[#0F172A]">{prod.title}</p>
                          <p className="font-mono text-xs font-bold text-[#2563EB]">
                            {formatRupiah(prod.price)}
                          </p>
                          {prod.hasActiveTimelinePost && (
                            <span className="mt-1 inline-flex items-center gap-1 rounded-full border border-[#E2E8F0] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#475569]">
                              <CheckCircle2 className="h-3 w-3 text-[#10B981]" /> Sudah aktif di Linimasa
                            </span>
                          )}
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-[#334155]">
                  Catatan / Caption Linimasa
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Contoh: Butuh cepat sebelum akhir pekan, masih bisa nego tipis untuk ambil di Gang Lampung!"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
                />
              </div>
            </>
          ) : (
            <>
              <BrutalInput
                id="dicari-title"
                label="Judul Barang yang Dicari"
                placeholder="Contoh: Dicari Kipas Angin Berdiri / Meja Kosan Normal"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-[#334155]">
                    Kategori
                  </label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm font-semibold text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  >
                    {CATEGORIES_MASTER.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-[#334155]">
                    Area Kos Indralaya
                  </label>
                  <select
                    value={locationId}
                    onChange={(e) => setLocationId(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm font-semibold text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  >
                    {LOCATIONS_MASTER.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <BrutalInput
                id="budget"
                type="number"
                min={1000}
                label="Estimasi Anggaran (Rp — Opsional)"
                placeholder="Contoh: 150000"
                value={budgetEstimate}
                onChange={(e) => setBudgetEstimate(e.target.value)}
              />

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-[#334155]">
                  Deskripsi Kebutuhan &amp; Preferensi COD
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Jelaskan kondisi yang diharapkan dan area COD yang nyaman..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
                />
              </div>
            </>
          )}

          {error && (
            <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3 text-sm font-semibold text-[#B91C1C]">
              {error}
            </div>
          )}

          <BrutalButton
            type="submit"
            variant={postType === "DIJUAL" ? "mint" : "yellow"}
            fullWidth
            size="lg"
            disabled={submitting || (postType === "DIJUAL" && !selectedProductId)}
          >
            {submitting
              ? "Menerbitkan..."
              : postType === "DIJUAL"
              ? "Terbitkan Postingan Dijual →"
              : "Terbitkan Permintaan Dicari →"}
          </BrutalButton>
        </form>
      </BrutalCard>

      <BecomeSellerModal
        open={sellerModalOpen}
        onClose={() => setSellerModalOpen(false)}
        verificationStatus={sellerVerificationStatus}
      />
    </div>
  );
}
