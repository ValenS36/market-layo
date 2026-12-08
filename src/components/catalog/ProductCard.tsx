import React from "react";
import Link from "next/link";
import { MapPin, BadgeCheck } from "lucide-react";
import { BrutalBadge } from "@/components/ui/BrutalBadge";
import { getConditionLabel } from "@/config/master-data";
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
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white brutal-shadow-sm brutal-interactive hover:-translate-y-0.5 hover:border-[#CBD5E1] hover:shadow-[0_10px_24px_-6px_rgba(15,23,42,0.10)] active:scale-[0.99]"
    >
      <div className="relative aspect-square w-full overflow-hidden border-b border-[#F1F5F9] bg-[#F1F5F9]">
        <img
          src={item.thumbnailUrl || "/images/seed/kasur-1.jpg"}
          alt={item.title}
          loading="lazy"
          className={`h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04] ${
            isSold ? "grayscale opacity-65" : ""
          }`}
        />

        <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
          <BrutalBadge tone={isSold ? "concrete" : "mint"} className="shadow-xs backdrop-blur-xs">
            {item.status}
          </BrutalBadge>
          {item.isPromoted && !isSold && (
            <BrutalBadge tone="sky" className="shadow-xs backdrop-blur-xs">
              ★ Boost
            </BrutalBadge>
          )}
        </div>

        {isSold && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#0F172A]/25 backdrop-blur-[1px]">
            <span className="rounded-full bg-[#0F172A]/85 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-white shadow-sm">
              Sudah Terjual
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-3.5">
        <div>
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-[#0F172A] transition-colors group-hover:text-[#2563EB] md:text-[15px]">
            {item.title}
          </h3>
          <p className="mt-1.5 font-mono text-base font-bold text-[#0F172A] md:text-lg">
            {formatRupiah(item.price)}
          </p>
        </div>

        <div className="mt-3 space-y-1 border-t border-[#F1F5F9] pt-2.5 text-xs text-[#64748B]">
          <p className="font-medium text-[#334155]">{getConditionLabel(item.condition)}</p>
          <div className="flex items-center justify-between gap-1.5">
            <span className="inline-flex items-center gap-1 truncate">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
              {item.locationName}
            </span>
            {item.sellerVerifiedBadge && (
              <span
                title="Penjual Terverifikasi"
                className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-1.5 py-0.5 text-[10px] font-semibold text-[#2563EB]"
              >
                <BadgeCheck className="h-3 w-3" />
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
