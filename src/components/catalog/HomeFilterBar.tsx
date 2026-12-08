"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { SlidersHorizontal } from "lucide-react";
import { CATEGORIES_MASTER, CONDITIONS_MASTER, LOCATIONS_MASTER } from "@/config/master-data";
import { popElement } from "@/lib/motion";
import { MobileFilterSheet, type FilterValues } from "./MobileFilterSheet";

export function HomeFilterBar({
  q,
  initialFilters,
}: {
  q?: string;
  initialFilters: FilterValues;
}) {
  const router = useRouter();
  const [sheetOpen, setSheetOpen] = useState(false);

  function pushParams(next: FilterValues) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (next.category && next.category !== "semua") params.set("category", next.category);
    if (next.location && next.location !== "semua") params.set("location", next.location);
    if (next.condition && next.condition !== "semua") params.set("condition", next.condition);
    if (next.minPrice) params.set("minPrice", next.minPrice);
    if (next.maxPrice) params.set("maxPrice", next.maxPrice);
    if (next.sort && next.sort !== "terpromosi") params.set("sort", next.sort);
    const qs = params.toString();
    router.push(qs ? `/?${qs}` : "/");
  }

  function resetAll() {
    router.push(q ? `/?q=${encodeURIComponent(q)}` : "/");
  }

  const activeFilterCount = [
    initialFilters.category !== "semua",
    initialFilters.location !== "semua",
    initialFilters.condition !== "semua",
    Boolean(initialFilters.minPrice || initialFilters.maxPrice),
  ].filter(Boolean).length;

  return (
    <div className="space-y-3">
      {/* Horizontal quick category chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={(e) => {
            popElement(e.currentTarget);
            pushParams({ ...initialFilters, category: "semua" });
          }}
          className={`min-h-[40px] shrink-0 cursor-pointer rounded-full border px-4 text-xs font-semibold brutal-interactive brutal-press ${
            initialFilters.category === "semua"
              ? "border-[#2563EB] bg-[#2563EB] text-white shadow-sm"
              : "border-[#E2E8F0] bg-white text-[#334155] hover:border-[#CBD5E1] hover:bg-[#F8FAFC]"
          }`}
        >
          Semua Barang
        </button>
        {CATEGORIES_MASTER.map((cat) => (
          <button
            key={cat.slug}
            type="button"
            onClick={(e) => {
              popElement(e.currentTarget);
              pushParams({ ...initialFilters, category: cat.slug });
            }}
            className={`min-h-[40px] shrink-0 cursor-pointer rounded-full border px-4 text-xs font-semibold brutal-interactive brutal-press ${
              initialFilters.category === cat.slug
                ? "border-[#2563EB] bg-[#2563EB] text-white shadow-sm"
                : "border-[#E2E8F0] bg-white text-[#334155] hover:border-[#CBD5E1] hover:bg-[#F8FAFC]"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Desktop 4-criteria bar + Mobile Filter Sheet button */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[#E2E8F0]/85 bg-white p-3 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
        <div className="hidden flex-wrap items-center gap-2 md:flex">
          <select
            aria-label="Filter Area Kos"
            value={initialFilters.location}
            onChange={(e) => pushParams({ ...initialFilters, location: e.target.value })}
            className="min-h-[42px] rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs font-semibold text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
          >
            <option value="semua">Semua Area Kos</option>
            {LOCATIONS_MASTER.map((loc) => (
              <option key={loc.slug} value={loc.slug}>
                {loc.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter Kondisi"
            value={initialFilters.condition}
            onChange={(e) => pushParams({ ...initialFilters, condition: e.target.value })}
            className="min-h-[42px] rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs font-semibold text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
          >
            <option value="semua">Semua Kondisi</option>
            {CONDITIONS_MASTER.map((c) => (
              <option key={c.code} value={c.code}>
                {c.shortLabel}
              </option>
            ))}
          </select>

          <select
            aria-label="Urutkan"
            value={initialFilters.sort}
            onChange={(e) => pushParams({ ...initialFilters, sort: e.target.value })}
            className="min-h-[42px] rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs font-semibold text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
          >
            <option value="terpromosi">Prioritas Boost &amp; Terbaru</option>
            <option value="terbaru">Paling Baru</option>
            <option value="termurah">Harga Termurah</option>
          </select>
        </div>

        <div className="flex w-full items-center justify-between gap-2 md:w-auto">
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-4 text-xs font-semibold text-[#1D4ED8] brutal-interactive hover:bg-[#DBEAFE] brutal-press"
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>Filter Lengkap &amp; Harga</span>
            {activeFilterCount > 0 && (
              <span className="rounded-full bg-[#2563EB] px-2 py-0.5 text-[10px] font-bold text-white">
                {activeFilterCount}
              </span>
            )}
          </button>

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={resetAll}
              className="min-h-[42px] cursor-pointer rounded-full border border-[#E2E8F0] bg-white px-3.5 text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      <MobileFilterSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        values={initialFilters}
        onApply={pushParams}
        onReset={resetAll}
      />
    </div>
  );
}
