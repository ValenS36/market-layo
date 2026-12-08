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
import { prefersReducedMotion, popElement } from "@/lib/motion";
import { stepCarouselIndex } from "@/lib/sponsor-rotation";

const SLIDE_THEMES = [
  {
    bg: "bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#1D4ED8] text-white border-[#1E3A8A]",
    badge: "bg-white/15 text-white border-white/25",
    iconBox: "bg-white/15 text-white border-white/20",
    subPill: "bg-white/15 text-[#DBEAFE] border-white/20",
    arrowBtn: "bg-white/15 text-white border-white/25 hover:bg-white/25",
    ctaBtn: "bg-white text-[#0F172A] border-white hover:bg-[#F8FAFC]",
    dotActive: "bg-white",
    dotIdle: "bg-white/35 hover:bg-white/60",
    mutedText: "text-[#CBD5E1]",
    progressTrack: "bg-white/15",
    progressFill: "bg-white",
  },
  {
    bg: "bg-gradient-to-r from-[#EFF6FF] to-[#DBEAFE] text-[#0F172A] border-[#BFDBFE]",
    badge: "bg-[#2563EB] text-white border-[#2563EB]",
    iconBox: "bg-white text-[#2563EB] border-[#BFDBFE]",
    subPill: "bg-white/80 text-[#1E3A8A] border-[#BFDBFE]",
    arrowBtn: "bg-white text-[#0F172A] border-[#BFDBFE] hover:bg-[#F8FAFC]",
    ctaBtn: "bg-[#2563EB] text-white border-[#2563EB] hover:bg-[#1D4ED8]",
    dotActive: "bg-[#2563EB]",
    dotIdle: "bg-[#93C5FD] hover:bg-[#60A5FA]",
    mutedText: "text-[#475569]",
    progressTrack: "bg-[#BFDBFE]/60",
    progressFill: "bg-[#2563EB]",
  },
  {
    bg: "bg-gradient-to-r from-[#ECFDF5] to-[#D1FAE5] text-[#0F172A] border-[#A7F3D0]",
    badge: "bg-[#059669] text-white border-[#059669]",
    iconBox: "bg-white text-[#059669] border-[#A7F3D0]",
    subPill: "bg-white/80 text-[#065F46] border-[#A7F3D0]",
    arrowBtn: "bg-white text-[#0F172A] border-[#A7F3D0] hover:bg-[#F8FAFC]",
    ctaBtn: "bg-[#0F172A] text-white border-[#0F172A] hover:bg-[#1E293B]",
    dotActive: "bg-[#059669]",
    dotIdle: "bg-[#6EE7B7] hover:bg-[#34D399]",
    mutedText: "text-[#475569]",
    progressTrack: "bg-[#A7F3D0]/60",
    progressFill: "bg-[#059669]",
  },
  {
    bg: "bg-gradient-to-r from-[#EEF2FF] to-[#E0E7FF] text-[#0F172A] border-[#C7D2FE]",
    badge: "bg-[#4F46E5] text-white border-[#4F46E5]",
    iconBox: "bg-white text-[#4F46E5] border-[#C7D2FE]",
    subPill: "bg-white/80 text-[#3730A3] border-[#C7D2FE]",
    arrowBtn: "bg-white text-[#0F172A] border-[#C7D2FE] hover:bg-[#F8FAFC]",
    ctaBtn: "bg-[#4F46E5] text-white border-[#4F46E5] hover:bg-[#4338CA]",
    dotActive: "bg-[#4F46E5]",
    dotIdle: "bg-[#A5B4FC] hover:bg-[#818CF8]",
    mutedText: "text-[#475569]",
    progressTrack: "bg-[#C7D2FE]/60",
    progressFill: "bg-[#4F46E5]",
  },
  {
    bg: "bg-gradient-to-r from-[#FFFBEB] to-[#FEF3C7] text-[#0F172A] border-[#FDE68A]",
    badge: "bg-[#D97706] text-white border-[#D97706]",
    iconBox: "bg-white text-[#D97706] border-[#FDE68A]",
    subPill: "bg-white/85 text-[#92400E] border-[#FDE68A]",
    arrowBtn: "bg-white text-[#0F172A] border-[#FDE68A] hover:bg-[#FFFBEB]",
    ctaBtn: "bg-[#0F172A] text-white border-[#0F172A] hover:bg-[#1E293B]",
    dotActive: "bg-[#D97706]",
    dotIdle: "bg-[#FCD34D] hover:bg-[#FBBF24]",
    mutedText: "text-[#64748B]",
    progressTrack: "bg-[#FDE68A]/60",
    progressFill: "bg-[#D97706]",
  },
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
      className={`overflow-hidden rounded-2xl border ${theme.bg} brutal-shadow-sm transition-colors duration-200`}
    >
      <div className={compact ? "p-3.5 md:p-4" : "p-4 md:p-5"}>
        {/* Top bar: Badge + Counter + Arrows */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${theme.badge}`}
            >
              Sponsor Lokal
            </span>
            <span className={`font-mono text-[11px] font-semibold ${theme.mutedText}`}>
              {safeIndex + 1} / {total} Mitra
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
                className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border shadow-xs brutal-interactive brutal-press ${theme.arrowBtn}`}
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
                className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border shadow-xs brutal-interactive brutal-press ${theme.arrowBtn}`}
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
          <div className="flex items-center gap-3.5">
            <div
              className={`flex shrink-0 items-center justify-center rounded-2xl border shadow-xs ${theme.iconBox} ${
                compact ? "h-12 w-12" : "h-14 w-14 md:h-16 md:w-16"
              }`}
            >
              <BusinessIcon className="h-6 w-6 md:h-7 md:w-7" />
            </div>

            {!compact &&
              currentAd.bannerImageUrl &&
              currentAd.bannerImageUrl !== "/images/seed/sponsor-banner.svg" && (
                <img
                  src={currentAd.bannerImageUrl}
                  alt={currentAd.businessName}
                  className="hidden h-16 w-32 rounded-xl border border-white/25 object-cover shadow-xs md:block"
                />
              )}

            <div className="min-w-0">
              <span
                className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${theme.subPill}`}
              >
                {currentAd.businessType}
              </span>
              <h3 className="mt-1 truncate text-base font-bold tracking-[-0.01em] md:text-lg">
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
                className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold shadow-sm brutal-interactive brutal-hover-lift brutal-press ${theme.ctaBtn}`}
              >
                Kunjungi Mitra <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : (
              <Link
                href={currentAd.targetUrl || "/sponsor"}
                className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold shadow-sm brutal-interactive brutal-hover-lift brutal-press ${theme.ctaBtn}`}
              >
                Info Mitra &amp; Pasang Iklan →
              </Link>
            )}
          </div>
        </div>

        {/* Bottom Indicator Dots */}
        {total > 1 && (
          <div className="mt-3.5 flex items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Pilih sponsor">
              {ads.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Lihat sponsor ${idx + 1}: ${item.businessName}`}
                  aria-selected={idx === safeIndex}
                  onClick={() => jumpTo(idx)}
                  className={`h-2 cursor-pointer rounded-full transition-all duration-200 ${
                    idx === safeIndex ? `w-6 ${theme.dotActive}` : `w-2 ${theme.dotIdle}`
                  }`}
                />
              ))}
            </div>
            <span className={`hidden text-[11px] font-medium sm:inline ${theme.mutedText}`}>
              {paused ? "Dijeda" : "Geser / klik panah untuk sponsor lain"}
            </span>
          </div>
        )}
      </div>

      {/* Slim Auto-play Progress Bar */}
      {total > 1 && (
        <div className={`h-1 w-full ${theme.progressTrack}`}>
          <div
            ref={progressRef}
            style={{ transformOrigin: "left center", transform: paused ? "scaleX(0)" : undefined }}
            className={`h-full w-full ${theme.progressFill}`}
          />
        </div>
      )}
    </section>
  );
}
