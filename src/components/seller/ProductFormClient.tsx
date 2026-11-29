"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Trash2 } from "lucide-react";
import { CATEGORIES_MASTER, CONDITIONS_MASTER, LOCATIONS_MASTER } from "@/config/master-data";
import { BrutalButton } from "@/components/ui/BrutalButton";
import { BrutalCard } from "@/components/ui/BrutalCard";
import { BrutalInput } from "@/components/ui/BrutalInput";
import { ImageCompressorInput } from "@/components/ui/ImageCompressorInput";

export function ProductFormClient({
  mode,
  initialProduct,
}: {
  mode: "create" | "edit";
  initialProduct?: {
    id: string;
    title: string;
    description: string;
    price: number;
    categoryId: string;
    locationId: string;
    condition: string;
    images: string[];
  };
}) {
  const router = useRouter();
  const [title, setTitle] = useState(initialProduct?.title || "");
  const [price, setPrice] = useState(initialProduct ? String(initialProduct.price) : "");
  const [categoryId, setCategoryId] = useState(
    initialProduct?.categoryId || CATEGORIES_MASTER[0].id
  );
  const [locationId, setLocationId] = useState(
    initialProduct?.locationId || LOCATIONS_MASTER[0].id
  );
  const [condition, setCondition] = useState(initialProduct?.condition || "BEKAS_90");
  const [description, setDescription] = useState(initialProduct?.description || "");
  const [images, setImages] = useState<string[]>(initialProduct?.images || []);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submitForm(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const payload = {
        title,
        price: Number(price),
        categoryId,
        locationId,
        condition,
        description,
        images,
      };
      const url =
        mode === "create"
          ? "/api/products/manage"
          : `/api/products/${initialProduct!.id}`;
      const res = await fetch(url, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan barang");
      router.push("/barang-saya");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Link
        href="/barang-saya"
        className="inline-flex min-h-[44px] items-center gap-2 border-2 border-black bg-white px-3 text-sm font-bold brutal-shadow-sm"
      >
        <ArrowLeft className="h-4 w-4" /> Kembali ke Barang Saya
      </Link>

      <BrutalCard className="p-6">
        <h1 className="font-display text-2xl font-bold">
          {mode === "create" ? "Tambah Barang ke Katalog" : "Edit Informasi Barang"}
        </h1>
        <p className="mt-1 text-xs text-[#52525B]">
          Mendukung hingga 8 foto (disarankan 5 foto agar pembeli melihat kondisi jelas; kompresi
          otomatis &lt;300 KB/foto).
        </p>

        <form onSubmit={submitForm} className="mt-5 space-y-4">
          <div className="border-2 border-black bg-[#F4F1E8] p-4 space-y-3">
            <ImageCompressorInput
              scope="product"
              label={`Foto Barang (${images.length}/8)`}
              multiple
              disabled={images.length >= 8}
              onUploaded={({ url }) =>
                setImages((prev) => (prev.length < 8 ? [...prev, url] : prev))
              }
            />
            {images.length > 0 && (
              <div className="grid grid-cols-4 gap-2">
                {images.map((url, idx) => (
                  <div key={`${url}-${idx}`} className="relative border-2 border-black bg-white">
                    <img src={url} alt={`Foto ${idx + 1}`} className="aspect-square w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label="Hapus foto"
                      className="absolute right-1 top-1 flex h-6 w-6 cursor-pointer items-center justify-center border border-black bg-[#FF6B6B]"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <BrutalInput
            id="title"
            label="Judul Barang"
            placeholder="Contoh: Kasur Busa Inoac 120x200 + 2 Bantal"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <BrutalInput
              id="price"
              type="number"
              min={1000}
              label="Harga (Rp)"
              placeholder="Contoh: 320000"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />

            <div>
              <label className="mb-1.5 block text-sm font-bold">Kondisi Barang</label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                className="min-h-[44px] w-full border-2 border-black bg-white px-3 text-sm font-bold"
              >
                {CONDITIONS_MASTER.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-bold">Kategori</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="min-h-[44px] w-full border-2 border-black bg-white px-3 text-sm font-bold"
              >
                {CATEGORIES_MASTER.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-bold">Area Kos / COD</label>
              <select
                value={locationId}
                onChange={(e) => setLocationId(e.target.value)}
                className="min-h-[44px] w-full border-2 border-black bg-white px-3 text-sm font-bold"
              >
                {LOCATIONS_MASTER.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-bold">
              Deskripsi Lengkap, Minus &amp; Preferensi COD
            </label>
            <textarea
              rows={5}
              required
              placeholder="Jelaskan kondisi detail, pemakaian berapa lama, minus bila ada, dan titik COD..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border-2 border-black bg-white p-3 text-sm focus:outline-none focus:shadow-[3px_3px_0px_#000]"
            />
          </div>

          {error && (
            <div className="border-2 border-black bg-[#FF6B6B] p-3 text-sm font-bold">{error}</div>
          )}

          <BrutalButton
            type="submit"
            variant="yellow"
            fullWidth
            size="lg"
            disabled={submitting || images.length === 0}
          >
            {submitting
              ? "Menyimpan..."
              : mode === "create"
              ? "Simpan & Terbitkan Barang →"
              : "Simpan Perubahan Barang →"}
          </BrutalButton>
        </form>
      </BrutalCard>
    </div>
  );
}
