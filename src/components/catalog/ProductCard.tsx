import React from "react";
import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import { getConditionShortLabel } from "@/config/master-data";
import { formatRupiah } from "@/lib/format";

export interface ProductCardData {
  id: string;
  slug: string;
  title: string;
  price: number;
  status: string;
  condition: string;
  isPromoted: boolean;
  thumbnailUrl: string;
  locationName: string;
  categoryName: string;
  sellerName: string;
  sellerVerifiedBadge: boolean;
}

export function ProductCard({ item }: { item: ProductCardData }) {
  const isSold = item.status === "TERJUAL";

  return (
    <Link
      href={`/barang/${item.slug}`}
      className="group flex flex-col rounded-2xl border border-[#E2E8F0]/85 bg-white p-3 shadow-[0_2px_12px_rgba(15,23,42,0.04)] brutal-interactive hover:-translate-y-0.5 hover:border-[#BFDBFE] hover:shadow-[0_14px_28px_-10px_rgba(15,23,42,0.12)] active:scale-[0.99]"
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#F8FAFC]">
        <img
          src={item.thumbnailUrl || "/images/seed/kasur-1.jpg"}
          alt={item.title}
          loading="lazy"
          className={`h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04] ${
            isSold ? "grayscale opacity-65" : ""
          }`}
        />

        {/* Single minimalist top-left status pill */}
        <div className="absolute left-2 top-2">
          {isSold ? (
            <span className="inline-flex items-center rounded-full bg-[#0F172A]/85 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
              Terjual
            </span>
          ) : item.isPromoted ? (
            <span className="inline-flex items-center rounded-full bg-[#2563EB] px-2.5 py-0.5 text-[10px] font-semibold text-white shadow-xs">
              ★ Boost
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-semibold text-[#047857] shadow-xs backdrop-blur-xs">
              Tersedia
            </span>
          )}
        </div>

        {/* Minimalist verified seller emblem */}
        {item.sellerVerifiedBadge && (
          <span
            title="Penjual Terverifikasi"
            className="absolute right-2 top-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-[#2563EB] shadow-xs backdrop-blur-xs"
          >
            <BadgeCheck className="h-3.5 w-3.5" />
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between pt-3">
        <div>
          <h3 className="line-clamp-2 min-h-[2.45rem] text-[13px] font-semibold leading-snug text-[#0F172A] transition-colors group-hover:text-[#2563EB] md:text-[15px]">
            {item.title}
          </h3>
          <p className="mt-1 truncate text-[11px] font-medium text-[#64748B]">
            {getConditionShortLabel(item.condition)} • {item.locationName}
          </p>
          <p className="mt-2 font-mono text-base font-bold tracking-tight text-[#0F172A] md:text-[17px]">
            {formatRupiah(item.price)}
          </p>
        </div>

        <span
          className={`mt-3 flex w-full items-center justify-center rounded-full py-2 text-xs font-semibold transition-colors ${
            isSold
              ? "bg-[#F1F5F9] text-[#64748B]"
              : "bg-[#2563EB] text-white group-hover:bg-[#1D4ED8]"
          }`}
        >
          {isSold ? "Sudah Terjual" : "Lihat Detail"}
        </span>
      </div>
    </Link>
  );
}
