import React from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";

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
    <div className="rounded-2xl border border-[#BFDBFE] bg-gradient-to-r from-[#EFF6FF] to-[#DBEAFE] p-3.5 text-[#0F172A] brutal-shadow-sm md:p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          {!compact && (
            <img
              src={ad.bannerImageUrl || "/images/seed/sponsor-banner.svg"}
              alt={ad.businessName}
              className="hidden h-16 w-40 rounded-xl border border-[#BFDBFE] object-cover sm:block"
            />
          )}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-[#2563EB] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white">
                Sponsor Lokal
              </span>
              <span className="text-xs font-semibold text-[#1E3A8A]">{ad.businessType}</span>
            </div>
            <h3 className="mt-1 text-base font-bold text-[#0F172A] md:text-lg">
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
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white shadow-sm brutal-interactive hover:bg-[#1D4ED8] brutal-press"
            >
              Kunjungi Mitra <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ) : (
            <Link
              href={ad.targetUrl || "/sponsor"}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white shadow-sm brutal-interactive hover:bg-[#1D4ED8] brutal-press"
            >
              Info Mitra &amp; Pasang Iklan →
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
