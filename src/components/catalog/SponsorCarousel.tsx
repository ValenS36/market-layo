"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Home,
  Laptop,
  Printer,
  Shirt,
  Store,
  Truck,
  Utensils,
} from "lucide-react";
import { animate, createScope } from "animejs";
import type { SponsorBannerItem } from "@/components/catalog/SponsorBanner";
import { BrutalBadge } from "@/components/ui/BrutalBadge";
import { prefersReducedMotion, popElement } from "@/lib/motion";
import { stepCarouselIndex } from "@/lib/sponsor-rotation";

const SLIDE_THEMES = [
  { bg: "bg-[#C4B5FD]", badgeTone: "yellow" as const, iconBg: "bg-[#FFD23F]" },
  { bg: "bg-[#FFD23F]", badgeTone: "white" as const, iconBg: "bg-[#88D498]" },
  { bg: "bg-[#88D498]", badgeTone: "yellow" as const, iconBg: "bg-white" },
  { bg: "bg-[#74B9FF]", badgeTone: "yellow" as const, iconBg: "bg-[#FFD23F]" },
  { bg: "bg-[#FFA552]", badgeTone: "white" as const, iconBg: "bg-white" },
];

function getBusinessIcon(businessType: string) {
  const lower = businessType.toLowerCase();
  if (lower.includes("laundry") || lower.includes("cuci")) return Shirt;
  if (lower.includes("cetak") || lower.includes("print") || lower.includes("fotokopi") || lower.includes("atk")) {
    return Printer;
  }
  if (lower.includes("angkut") || lower.includes("pindah")) return Truck;
  if (lower.includes("servis") || lower.includes("laptop") || lower.includes("elektronik")) return Laptop;
  if (lower.includes("kuliner") || lower.includes("makan") || lower.includes("warung")) return Utensils;
  if (lower.includes("hunian") || lower.includes("kos")) return Home;
  return Store;
}

export function SponsorCarousel({
  ads,
  compact = false,
  autoPlayMs = 4500,
}: {
  ads: SponsorBannerItem[];
  compact?: boolean;
  autoPlayMs?: number;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [paused, setPaused] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const slideRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);
  const hasMounted = useRef(false);

  const total = ads.length;
  const safeIndex = total > 0 ? activeIndex % total : 0;

  const goTo = useCallback(
    (delta: number) => {
      if (total <= 1) return;
      setDirection(delta >= 0 ? 1 : -1);
      setActiveIndex((prev) => stepCarouselIndex(prev, total, delta));
    },
    [total]
  );

  const jumpTo = useCallback(
    (targetIdx: number) => {
      if (total <= 1 || targetIdx === safeIndex) return;
      setDirection(targetIdx > safeIndex ? 1 : -1);
      setActiveIndex(targetIdx);
    },
    [total, safeIndex]
  );

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }
    const slide = slideRef.current;
    if (!slide || prefersReducedMotion()) return;

    const scope = createScope({ root: rootRef }).add(() => {
      animate(slide, {
        x: [direction * 44, 0],
        opacity: [0.3, 1],
        duration: 320,
        ease: "outCubic",
      });
    });

    return () => {
      scope.revert();
    };
  }, [safeIndex, direction]);

  useEffect(() => {
    if (total <= 1 || paused || prefersReducedMotion()) return;

    const progress = progressRef.current;
    const scope = progress
      ? createScope({ root: rootRef }).add(() => {
          animate(progress, {
            scaleX: [0, 1],
            duration: autoPlayMs,
            ease: "linear",
          });
        })
      : null;

    const timer = setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => stepCarouselIndex(prev, total, 1));
    }, autoPlayMs);

    return () => {
      clearInterval(timer);
      scope?.revert();
    };
  }, [safeIndex, total, paused, autoPlayMs]);

  if (total === 0) return null;

  const currentAd = ads[safeIndex];
  const theme = SLIDE_THEMES[safeIndex % SLIDE_THEMES.length];
  const BusinessIcon = getBusinessIcon(currentAd.businessType);
  const isExternal = currentAd.targetUrl.startsWith("http");

  return (
    <section
      ref={rootRef}
      aria-label="Carousel Sponsor Lokal"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null || total <= 1) return;
        const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
        const diff = endX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(diff) >= 40) {
          goTo(diff < 0 ? 1 : -1);
        }
      }}
      className={`overflow-hidden border-2 md:border-[2.5px] border-black ${theme.bg} brutal-shadow-sm md:brutal-shadow-md transition-colors duration-200`}
    >
      <div className={compact ? "p-3 md:p-3.5" : "p-3.5 md:p-4"}>
        {/* Top bar: Badge + Counter + Arrows */}
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <BrutalBadge tone={theme.badgeTone}>SPONSOR LOKAL</BrutalBadge>
            <span className="font-mono text-[11px] font-bold text-black">
              {safeIndex + 1} / {total} MITRA
            </span>
          </div>

          {total > 1 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Sponsor sebelumnya"
                onClick={(e) => {
                  popElement(e.currentTarget);
                  goTo(-1);
                }}
                className="flex h-9 w-9 cursor-pointer items-center justify-center border-2 border-black bg-white text-black brutal-shadow-sm brutal-interactive brutal-press"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Sponsor berikutnya"
                onClick={(e) => {
                  popElement(e.currentTarget);
                  goTo(1);
                }}
                className="flex h-9 w-9 cursor-pointer items-center justify-center border-2 border-black bg-white text-black brutal-shadow-sm brutal-interactive brutal-press"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* Sliding Content Row */}
        <div
          ref={slideRef}
          className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-3">
            <div
              className={`flex shrink-0 items-center justify-center border-2 border-black ${theme.iconBg} ${
                compact ? "h-12 w-12" : "h-14 w-14 md:h-16 md:w-16"
              }`}
            >
              <BusinessIcon className="h-6 w-6 text-black md:h-7 md:w-7" />
            </div>

            {!compact &&
              currentAd.bannerImageUrl &&
              currentAd.bannerImageUrl !== "/images/seed/sponsor-banner.svg" && (
                <img
                  src={currentAd.bannerImageUrl}
                  alt={currentAd.businessName}
                  className="hidden h-16 w-32 border-2 border-black object-cover md:block"
                />
              )}

            <div className="min-w-0">
              <span className="inline-block border border-black bg-white/80 px-1.5 py-0.5 text-[11px] font-bold text-[#111111]">
                {currentAd.businessType}
              </span>
              <h3 className="mt-1 truncate font-display text-base font-bold text-black md:text-lg">
                {currentAd.businessName}
              </h3>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {isExternal ? (
              <a
                href={currentAd.targetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1.5 border-2 border-black bg-white px-3.5 py-2 font-display text-xs font-bold text-black brutal-shadow-sm brutal-interactive brutal-hover-lift brutal-press"
              >
                Kunjungi Mitra <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : (
              <Link
                href={currentAd.targetUrl || "/sponsor"}
                className="inline-flex min-h-[44px] items-center gap-1.5 border-2 border-black bg-white px-3.5 py-2 font-display text-xs font-bold text-black brutal-shadow-sm brutal-interactive brutal-hover-lift brutal-press"
              >
                Info Mitra &amp; Pasang Iklan →
              </Link>
            )}
          </div>
        </div>

        {/* Bottom Indicator Dots */}
        {total > 1 && (
          <div className="mt-3 flex items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Pilih sponsor">
              {ads.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Lihat sponsor ${idx + 1}: ${item.businessName}`}
                  aria-selected={idx === safeIndex}
                  onClick={() => jumpTo(idx)}
                  className={`h-2.5 cursor-pointer border border-black transition-all duration-200 ${
                    idx === safeIndex ? "w-6 bg-black" : "w-2.5 bg-white hover:bg-[#F4F1E8]"
                  }`}
                />
              ))}
            </div>
            <span className="hidden text-[11px] font-bold text-black/80 sm:inline">
              {paused ? "Dijeda" : "Geser / klik panah untuk sponsor lain"}
            </span>
          </div>
        )}
      </div>

      {/* Slim Auto-play Progress Bar */}
      {total > 1 && (
        <div className="h-1 w-full bg-black/15">
          <div
            ref={progressRef}
            style={{ transformOrigin: "left center", transform: paused ? "scaleX(0)" : undefined }}
            className="h-full w-full bg-black"
          />
        </div>
      )}
    </section>
  );
}
