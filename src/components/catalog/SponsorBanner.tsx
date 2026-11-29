import React from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { BrutalBadge } from "@/components/ui/BrutalBadge";

export interface SponsorBannerItem {
  id: string;
  businessName: string;
  businessType: string;
  bannerImageUrl: string;
  targetUrl: string;
}

export function SponsorBanner({
  ad,
  compact = false,
}: {
  ad: SponsorBannerItem;
  compact?: boolean;
}) {
  const isExternal = ad.targetUrl.startsWith("http");

  return (
    <div className="border-2 md:border-[2.5px] border-black bg-[#C4B5FD] p-3 md:p-4 brutal-shadow-sm md:brutal-shadow-md">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          {!compact && (
            <img
              src={ad.bannerImageUrl || "/images/seed/sponsor-banner.svg"}
              alt={ad.businessName}
              className="hidden h-16 w-40 border-2 border-black object-cover sm:block"
            />
          )}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <BrutalBadge tone="yellow">SPONSOR LOKAL</BrutalBadge>
              <span className="text-xs font-bold text-[#111111]">{ad.businessType}</span>
            </div>
            <h3 className="mt-1 font-display text-base font-bold text-black md:text-lg">
              {ad.businessName}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isExternal ? (
            <a
              href={ad.targetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1.5 border-2 border-black bg-white px-3.5 py-2 font-display text-xs font-bold brutal-shadow-sm brutal-press"
            >
              Kunjungi Mitra <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ) : (
            <Link
              href={ad.targetUrl || "/sponsor"}
              className="inline-flex min-h-[44px] items-center gap-1.5 border-2 border-black bg-white px-3.5 py-2 font-display text-xs font-bold brutal-shadow-sm brutal-press"
            >
              Info Mitra & Pasang Iklan →
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
