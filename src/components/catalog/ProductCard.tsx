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
      className="group flex flex-col overflow-hidden border-2 border-black bg-white brutal-shadow-sm md:border-[2.5px] md:brutal-shadow-md brutal-interactive hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
    >
      <div className="relative aspect-square w-full overflow-hidden border-b-2 border-black bg-[#F4F1E8]">
        <img
          src={item.thumbnailUrl || "/images/seed/kasur-1.jpg"}
          alt={item.title}
          loading="lazy"
          className={`h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04] ${isSold ? "grayscale opacity-70" : ""}`}
        />

        <div className="absolute left-2 top-2 flex flex-wrap gap-1">
          <BrutalBadge tone={isSold ? "concrete" : "mint"}>{item.status}</BrutalBadge>
          {item.isPromoted && !isSold && <BrutalBadge tone="yellow">★ BOOST</BrutalBadge>}
        </div>

        {isSold && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/25">
            <span className="border-2 border-black bg-[#D4D4D8] px-3 py-1 font-display text-sm font-bold uppercase">
              SUDAH TERJUAL
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-3">
        <div>
          <h3 className="line-clamp-2 font-display text-sm font-bold leading-snug text-black group-hover:underline md:text-base">
            {item.title}
          </h3>
          <p className="mt-1.5 font-mono text-base font-bold text-black md:text-lg">
            {formatRupiah(item.price)}
          </p>
        </div>

        <div className="mt-3 space-y-1 border-t border-black/15 pt-2 text-xs text-[#52525B]">
          <p className="font-medium text-[#111111]">{getConditionLabel(item.condition)}</p>
          <div className="flex items-center justify-between gap-1">
            <span className="inline-flex items-center gap-1 truncate">
              <MapPin className="h-3 w-3 shrink-0 text-black" />
              {item.locationName}
            </span>
            {item.sellerVerifiedBadge && (
              <span
                title="Penjual Terverifikasi"
                className="inline-flex shrink-0 items-center gap-0.5 border border-black bg-[#74B9FF] px-1 py-0.5 text-[10px] font-bold text-black"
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
