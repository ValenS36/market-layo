"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Home,
  Laptop,
  MapPin,
  Printer,
  ShieldCheck,
  Shirt,
  Sparkles,
  Store,
  Truck,
  Utensils,
} from "lucide-react";
import { animate, createScope } from "animejs";
import type { SponsorBannerItem } from "@/components/catalog/SponsorBanner";
import { prefersReducedMotion, popElement } from "@/lib/motion";
import { stepCarouselIndex } from "@/lib/sponsor-rotation";

const FALLBACK_SPONSOR: SponsorBannerItem = {
  id: "fallback-sponsor",
  businessName: "Promosikan Usaha Lokal Indralaya",
  businessType: "Mitra Sponsor MarketLayo",
  bannerImageUrl: "/images/seed/sponsor-banner.svg",
  targetUrl: "/sponsor",
};

function getSponsorVisual(businessType: string) {
  const lower = businessType.toLowerCase();
  if (lower.includes("laundry") || lower.includes("cuci")) {
    return {
      Icon: Shirt,
      tagline: "Cepat, Harum & Hemat untuk Mahasiswa Kos UNSRI",
      description:
        "Antar-jemput praktis area Gang Lampung, Timbangan, dan Palem Raya. Solusi cucian rapi tanpa mengganggu jadwal kuliah.",
      perks: ["Antar-Jemput Kos", "Paket Kiloan Mahasiswa"],
    };
  }
  if (lower.includes("cetak") || lower.includes("print") || lower.includes("fotokopi") || lower.includes("atk")) {
    return {
      Icon: Printer,
      tagline: "Cetak Skripsi, Jilid & ATK Lengkap Dekat Kampus",
      description:
        "Kualitas cetak tajam untuk tugas, makalah, dan dokumen akhir dengan harga mahasiswa Indralaya.",
      perks: ["Kertas & Jilid Rapi", "Lokasi Strategis UNSRI"],
    };
  }
  if (lower.includes("angkut") || lower.includes("pindah")) {
    return {
      Icon: Truck,
      tagline: "Pindahan Kos Indralaya–Palembang Jadi Lebih Mudah",
      description:
        "Bantu angkut kasur, lemari, dan barang kosan dengan armada siap antar tepat waktu dan tarif transparan.",
      perks: ["Siap Angkut Barang Kos", "Tarif Mahasiswa"],
    };
  }
  if (lower.includes("servis") || lower.includes("laptop") || lower.includes("elektronik")) {
    return {
      Icon: Laptop,
      tagline: "Perbaikan Laptop, Upgrade SSD & Maintenance Cepat",
      description:
        "Penanganan terpercaya untuk laptop kuliah & kerja, instalasi bersih, serta konsultasi kerusakan transparan.",
      perks: ["Diagnosa Transparan", "Bergaransi Lokal"],
    };
  }
  if (lower.includes("kuliner") || lower.includes("makan") || lower.includes("warung")) {
    return {
      Icon: Utensils,
      tagline: "Menu Favorit Harian Mahasiswa UNSRI Indralaya",
      description:
        "Porsi mengenyangkan dengan harga ramah kantong kos dan lokasi mudah dijangkau di sekitar kampus.",
      perks: ["Ramah Kantong Kos", "Dekat Area Kampus"],
    };
  }
  if (lower.includes("hunian") || lower.includes("kos")) {
    return {
      Icon: Home,
      tagline: "Hunian Kos Nyaman, Aman & Dekat Gerbang UNSRI",
      description:
        "Lingkungan tenang untuk belajar dengan akses strategis ke area perkuliahan dan kebutuhan harian.",
      perks: ["Akses Kampus Mudah", "Lingkungan Nyaman"],
    };
  }
  return {
    Icon: Store,
    tagline: "Mitra Usaha Terpilih Komunitas Digital Indralaya",
    description:
      "Jangkau ribuan mahasiswa UNSRI dan warga kos Indralaya dengan slot sponsor utama di Beranda & Linimasa MarketLayo.",
    perks: ["Area UNSRI & Indralaya", "Slot Terverifikasi"],
  };
}

export function SponsorHeroBanner({
  ads,
  autoPlayMs = 5200,
}: {
  ads: SponsorBannerItem[];
  autoPlayMs?: number;
}) {
  const slides = ads.length > 0 ? ads : [FALLBACK_SPONSOR];
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [paused, setPaused] = useState(false);

  const rootRef = useRef<HTMLElement>(null);
  const slideRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);
  const hasMounted = useRef(false);

  const total = slides.length;
  const safeIndex = activeIndex % total;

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
        x: [direction * 36, 0],
        opacity: [0.35, 1],
        duration: 340,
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

  const currentAd = slides[safeIndex];
  const visual = getSponsorVisual(currentAd.businessType);
  const BusinessIcon = visual.Icon;
  const isExternal = currentAd.targetUrl.startsWith("http");
  const hasRealBannerImage =
    Boolean(currentAd.bannerImageUrl) && !currentAd.bannerImageUrl.endsWith(".svg");

  return (
    <section
      ref={rootRef}
      aria-label="Hero Sponsor Lokal Indralaya"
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
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#060D21] via-[#0F2354] to-[#1D4ED8] text-white shadow-[0_20px_50px_-15px_rgba(15,23,42,0.35)]"
    >
      {/* Subtle decorative radial lights */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#3B82F6]/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-[#2563EB]/25 blur-3xl"
      />

      <div className="relative px-6 pb-5 pt-7 sm:px-8 md:px-10 md:pb-6 md:pt-10">
        <div
          ref={slideRef}
          className="grid grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-10"
        >
          {/* Left Copy Column */}
          <div className="lg:col-span-7">
            <div className="inline-flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#93C5FD] backdrop-blur-xs">
                <Sparkles className="h-3 w-3 text-[#60A5FA]" />
                Sponsor Lokal Indralaya • {safeIndex + 1} / {total} Mitra
              </span>
            </div>

            <h1 className="mt-3.5 text-2xl font-extrabold leading-[1.12] tracking-[-0.025em] text-white sm:text-4xl lg:text-[42px]">
              {currentAd.businessName}
            </h1>

            <p className="mt-2.5 text-sm font-medium text-[#DBEAFE] sm:text-base md:text-lg">
              {visual.tagline}
            </p>

            <p className="mt-2 max-w-xl text-xs leading-relaxed text-[#94A3B8] sm:text-sm">
              {visual.description}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {isExternal ? (
                <a
                  href={currentAd.targetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#2563EB]/30 brutal-interactive hover:bg-[#3B82F6] brutal-hover-lift brutal-press"
                >
                  Kunjungi Mitra <ExternalLink className="h-4 w-4" />
                </a>
              ) : (
                <Link
                  href={currentAd.targetUrl || "/sponsor"}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#2563EB]/30 brutal-interactive hover:bg-[#3B82F6] brutal-hover-lift brutal-press"
                >
                  Lihat Promo Mitra →
                </Link>
              )}

              <Link
                href="/sponsor"
                className="inline-flex min-h-[44px] items-center rounded-full border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-xs brutal-interactive hover:bg-white/20 brutal-press"
              >
                Pasang Iklan Sponsor
              </Link>
            </div>
          </div>

          {/* Right Visual Showcase Column */}
          <div className="lg:col-span-5">
            {hasRealBannerImage ? (
              <div className="overflow-hidden rounded-2xl border border-white/15 bg-white/10 p-2 shadow-2xl backdrop-blur-md">
                <img
                  src={currentAd.bannerImageUrl}
                  alt={currentAd.businessName}
                  className="aspect-[16/10] w-full rounded-xl object-cover"
                />
                <div className="mt-2 flex items-center justify-between px-2 pb-1 text-xs text-[#DBEAFE]">
                  <span className="font-semibold">{currentAd.businessType}</span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-[#93C5FD]">
                    <ShieldCheck className="h-3.5 w-3.5" /> Mitra Terverifikasi
                  </span>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-white/15 bg-white/10 p-5 shadow-2xl backdrop-blur-md sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-gradient-to-br from-[#3B82F6] to-[#1D4ED8] text-white shadow-lg shadow-[#2563EB]/30">
                    <BusinessIcon className="h-7 w-7" />
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold text-[#DBEAFE]">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#60A5FA]" />
                    Mitra Terverifikasi
                  </span>
                </div>

                <div className="mt-5 space-y-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#93C5FD]">
                    Kategori Layanan
                  </p>
                  <p className="text-lg font-bold text-white">{currentAd.businessType}</p>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {visual.perks.map((perk) => (
                    <span
                      key={perk}
                      className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-[#E2E8F0]"
                    >
                      {perk}
                    </span>
                  ))}
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-[#93C5FD]">
                    <MapPin className="h-3 w-3" /> Indralaya
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Interactive Controls (Pagination Dots + Circular Arrows) */}
        <div className="mt-7 flex items-center justify-between gap-4 border-t border-white/10 pt-4">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="tablist"
            aria-label="Pilih sponsor hero"
          >
            {slides.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                aria-label={`Lihat sponsor ${idx + 1}: ${item.businessName}`}
                aria-selected={idx === safeIndex}
                onClick={() => jumpTo(idx)}
                className={`h-1.5 cursor-pointer rounded-full transition-all duration-200 ${
                  idx === safeIndex ? "w-7 bg-white" : "w-2 bg-white/35 hover:bg-white/60"
                }`}
              />
            ))}
          </div>

          {total > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Sponsor sebelumnya"
                onClick={(e) => {
                  popElement(e.currentTarget);
                  goTo(-1);
                }}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-xs brutal-interactive hover:bg-white/20 brutal-press"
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
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-xs brutal-interactive hover:bg-white/20 brutal-press"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Slim Auto-play Progress Bar */}
      {total > 1 && (
        <div className="h-[3px] w-full bg-white/10">
          <div
            ref={progressRef}
            style={{ transformOrigin: "left center", transform: paused ? "scaleX(0)" : undefined }}
            className="h-full w-full bg-[#60A5FA]"
          />
        </div>
      )}
    </section>
  );
}
