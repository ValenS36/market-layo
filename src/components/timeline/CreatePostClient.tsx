"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Ban, CheckCircle2, Lock, Plus, Sparkles } from "lucide-react";
import { CATEGORIES_MASTER, LOCATIONS_MASTER } from "@/config/master-data";
import { TIMELINE_BG_PRESETS, getTimelineBgPreset } from "@/config/timeline-backgrounds";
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
  initialProductId,
  initialBg,
  isSeller,
  sellerVerificationStatus,
  sellerProducts,
}: {
  initialTab: "DICARI" | "DIJUAL";
  initialProductId?: string;
  initialBg?: string;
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

  const validInitialBg =
    initialBg && TIMELINE_BG_PRESETS.some((p) => p.key === initialBg) ? initialBg : "none";
  const [backgroundStyle, setBackgroundStyle] = useState<string>(validInitialBg);

  // DICARI fields
  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState(CATEGORIES_MASTER[0].id);
  const [locationId, setLocationId] = useState(LOCATIONS_MASTER[0].id);
  const [budgetEstimate, setBudgetEstimate] = useState("");
  const [description, setDescription] = useState("");

  // DIJUAL (Case 2) field — max 1 product per 1 post
  const preselected =
    initialProductId &&
    sellerProducts.find((p) => p.id === initialProductId && !p.hasActiveTimelinePost)?.id;
  const [selectedProductId, setSelectedProductId] = useState(
    preselected || sellerProducts.find((p) => !p.hasActiveTimelinePost)?.id || ""
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeBgPreset = getTimelineBgPreset(backgroundStyle);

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
              backgroundStyle,
            }
          : {
              postType: "DICARI",
              title,
              categoryId,
              locationId,
              budgetEstimate: budgetEstimate ? Number(budgetEstimate) : null,
              description,
              backgroundStyle,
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

  const returnToHref = "/barang-saya/tambah?returnTo=%2Fposting%2Fbaru%3Ftype%3Ddijual";

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A] md:text-3xl">
          Buat Postingan di Linimasa
        </h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Pilih jenis postingan, atur latar warna ala Facebook jika ingin tampil menonjol, lalu
          terbitkan ke komunitas MarketLayo Indralaya.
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
              ? "Pilih produk dari Barang Saya atau tambah produk baru dulu."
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
                <Link href={returnToHref}>
                  <BrutalButton type="button" variant="yellow" size="sm">
                    <Plus className="h-4 w-4" /> Input Produk Baru
                  </BrutalButton>
                </Link>
              </div>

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

                {/* Explicit Option Card: Tambah Produk Baru ke Katalog */}
                <Link
                  href={returnToHref}
                  className="flex items-center gap-3.5 rounded-xl border border-dashed border-[#2563EB] bg-[#EFF6FF]/60 p-3.5 transition-colors hover:bg-[#DBEAFE]/70"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#2563EB] text-white shadow-xs">
                    <Plus className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-[#1E3A8A]">
                      + Tambah Produk Baru ke Katalog
                    </p>
                    <p className="mt-0.5 text-xs text-[#475569]">
                      Ingin memposting produk lain yang belum ada di daftar? Input produk baru dulu,
                      lalu otomatis kembali ke sini untuk diterbitkan.
                    </p>
                  </div>
                </Link>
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
            </>
          )}

          {/* Facebook-style Background Color Picker + Live Preview Canvas */}
          <div className="space-y-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <div className="flex items-center justify-between gap-2">
              <label className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#334155]">
                <Sparkles className="h-4 w-4 text-[#2563EB]" />
                {postType === "DIJUAL"
                  ? "Caption & Latar Warna Postingan"
                  : "Deskripsi Kebutuhan & Latar Warna"}
              </label>
              <span className="text-[11px] font-medium text-[#64748B]">
                {activeBgPreset ? `Latar: ${activeBgPreset.label}` : "Latar: Polos"}
              </span>
            </div>

            {activeBgPreset ? (
              <div
                className={`flex min-h-[190px] flex-col items-center justify-center rounded-2xl p-6 text-center shadow-inner ${activeBgPreset.canvasClass} ${activeBgPreset.textClass}`}
              >
                {postType === "DICARI" && title.trim() && (
                  <p className="mb-1.5 text-base font-extrabold leading-snug">{title}</p>
                )}
                <textarea
                  rows={4}
                  required
                  placeholder={
                    postType === "DIJUAL"
                      ? "Tulis caption promosi barangmu di sini..."
                      : "Buat postingan publik... Jelaskan kondisi & area COD yang dicari"
                  }
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full resize-none bg-transparent text-center text-base font-bold placeholder:text-white/65 focus:outline-none"
                />
              </div>
            ) : (
              <textarea
                rows={4}
                required
                placeholder={
                  postType === "DIJUAL"
                    ? "Contoh: Butuh cepat sebelum akhir pekan, masih bisa nego tipis untuk ambil di Gang Lampung!"
                    : "Jelaskan kondisi yang diharapkan dan area COD yang nyaman..."
                }
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] bg-white p-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
              />
            )}

            {/* Swatch Bar */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {TIMELINE_BG_PRESETS.map((preset) => {
                const isSelected = backgroundStyle === preset.key;
                return (
                  <button
                    key={preset.key}
                    type="button"
                    title={preset.label}
                    aria-label={`Pilih latar ${preset.label}`}
                    onClick={() => setBackgroundStyle(preset.key)}
                    className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border transition-transform hover:scale-105 ${
                      preset.swatchClass
                    } ${
                      isSelected
                        ? "ring-2 ring-[#2563EB] ring-offset-2"
                        : "border-black/10"
                    }`}
                  >
                    {preset.key === "none" && <Ban className="h-4 w-4 text-[#64748B]" />}
                  </button>
                );
              })}
            </div>
          </div>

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
