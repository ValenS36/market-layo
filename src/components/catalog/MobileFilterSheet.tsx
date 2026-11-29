"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { CATEGORIES_MASTER, CONDITIONS_MASTER, LOCATIONS_MASTER } from "@/config/master-data";
import { AnimatedModal } from "@/components/motion/AnimatedModal";
import { BrutalButton } from "@/components/ui/BrutalButton";
import { BrutalInput } from "@/components/ui/BrutalInput";

export interface FilterValues {
  category: string;
  location: string;
  condition: string;
  minPrice: string;
  maxPrice: string;
  sort: string;
}

export function MobileFilterSheet({
  open,
  onClose,
  values,
  onApply,
  onReset,
}: {
  open: boolean;
  onClose: () => void;
  values: FilterValues;
  onApply: (next: FilterValues) => void;
  onReset: () => void;
}) {
  const [draft, setDraft] = useState<FilterValues>(values);

  React.useEffect(() => {
    setDraft(values);
  }, [values, open]);

  return (
    <AnimatedModal
      open={open}
      onClose={onClose}
      variant="sheet"
      containerClassName="max-h-[90vh] w-full overflow-y-auto border-t-[3px] border-black bg-[#FFFDF5] p-5 md:max-w-lg md:border-[3px] md:brutal-shadow-lg"
    >
      <div>
        <div className="flex items-center justify-between border-b-2 border-black pb-3">
          <h2 className="font-display text-lg font-bold">Filter 4 Kriteria & Urutkan</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup filter"
            className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center border-2 border-black bg-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase">1. Kategori Barang</label>
            <select
              value={draft.category}
              onChange={(e) => setDraft({ ...draft, category: e.target.value })}
              className="min-h-[44px] w-full border-2 border-black bg-white px-3 text-sm font-bold"
            >
              <option value="semua">Semua Kategori</option>
              {CATEGORIES_MASTER.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase">
              2. Area Kos Indralaya
            </label>
            <select
              value={draft.location}
              onChange={(e) => setDraft({ ...draft, location: e.target.value })}
              className="min-h-[44px] w-full border-2 border-black bg-white px-3 text-sm font-bold"
            >
              <option value="semua">Semua Area Kos</option>
              {LOCATIONS_MASTER.map((l) => (
                <option key={l.slug} value={l.slug}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase">3. Kondisi Barang</label>
            <select
              value={draft.condition}
              onChange={(e) => setDraft({ ...draft, condition: e.target.value })}
              className="min-h-[44px] w-full border-2 border-black bg-white px-3 text-sm font-bold"
            >
              <option value="semua">Semua Kondisi</option>
              {CONDITIONS_MASTER.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase">4. Rentang Harga (Rp)</label>
            <div className="grid grid-cols-2 gap-3">
              <BrutalInput
                type="number"
                min={0}
                placeholder="Min Rp (cth: 50000)"
                value={draft.minPrice}
                onChange={(e) => setDraft({ ...draft, minPrice: e.target.value })}
              />
              <BrutalInput
                type="number"
                min={0}
                placeholder="Maks Rp (cth: 500000)"
                value={draft.maxPrice}
                onChange={(e) => setDraft({ ...draft, maxPrice: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase">Urutkan Hasil</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { key: "terpromosi", label: "Prioritas" },
                { key: "terbaru", label: "Terbaru" },
                { key: "termurah", label: "Termurah" },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setDraft({ ...draft, sort: opt.key })}
                  className={`min-h-[44px] cursor-pointer border-2 border-black text-xs font-bold ${
                    draft.sort === opt.key ? "bg-[#FFD23F]" : "bg-white"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 border-t-2 border-black pt-4">
          <BrutalButton
            type="button"
            variant="white"
            onClick={() => {
              onReset();
              onClose();
            }}
          >
            Reset Filter
          </BrutalButton>
          <BrutalButton
            type="button"
            variant="yellow"
            onClick={() => {
              onApply(draft);
              onClose();
            }}
          >
            Terapkan Filter
          </BrutalButton>
        </div>
      </div>
    </AnimatedModal>
  );
}
