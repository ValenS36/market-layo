"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Palette, Search, Tag } from "lucide-react";
import { CATEGORIES_MASTER, LOCATIONS_MASTER } from "@/config/master-data";
import { SponsorCarousel } from "@/components/catalog/SponsorCarousel";
import type { SponsorBannerItem } from "@/components/catalog/SponsorBanner";
import { StaggerGrid } from "@/components/motion/StaggerGrid";
import { popElement } from "@/lib/motion";
import { TimelineCard, type TimelineCardItem } from "./TimelineCard";

export function TimelineFeed({
  posts,
  sponsors,
  currentUserId,
  currentUserName,
  activeType,
  activeCategory,
  activeLocation,
}: {
  posts: TimelineCardItem[];
  sponsors: SponsorBannerItem[];
  currentUserId?: string;
  currentUserName?: string | null;
  activeType: string;
  activeCategory: string;
  activeLocation: string;
}) {
  const router = useRouter();

  function updateQuery(next: { type?: string; category?: string; location?: string }) {
    const t = next.type ?? activeType;
    const c = next.category ?? activeCategory;
    const l = next.location ?? activeLocation;
    const params = new URLSearchParams();
    if (t && t !== "semua") params.set("type", t);
    if (c && c !== "semua") params.set("category", c);
    if (l && l !== "semua") params.set("location", l);
    const qs = params.toString();
    router.push(qs ? `/linimasa?${qs}` : "/linimasa");
  }

  const initials = (currentUserName || "ML").slice(0, 2).toUpperCase();

  return (
    <div className="mx-auto max-w-[680px] space-y-5">
      {/* Facebook-style Top Composer Bar */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 brutal-shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-xs font-bold text-white shadow-xs">
            {initials}
          </div>
          <Link
            href="/posting/baru"
            className="flex min-h-[44px] flex-1 items-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-4 text-sm text-[#64748B] transition-colors hover:border-[#CBD5E1] hover:bg-[#F1F5F9]"
          >
            Ada barang bekas yang mau dijual atau dicari di Indralaya?
          </Link>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[#F1F5F9] pt-3">
          <Link
            href="/posting/baru?type=dijual"
            className="flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl px-2 py-1.5 text-xs font-semibold text-[#334155] transition-colors hover:bg-[#ECFDF5] hover:text-[#047857]"
          >
            <Tag className="h-4 w-4 text-[#10B981]" />
            <span>Tawarkan Barang</span>
          </Link>
          <Link
            href="/posting/baru?type=dicari"
            className="flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl px-2 py-1.5 text-xs font-semibold text-[#334155] transition-colors hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
          >
            <Search className="h-4 w-4 text-[#2563EB]" />
            <span>Cari Barang</span>
          </Link>
          <Link
            href="/posting/baru?type=dicari&bg=royal-ocean"
            className="flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl px-2 py-1.5 text-xs font-semibold text-[#334155] transition-colors hover:bg-[#FAF5FF] hover:text-[#7E22CE]"
          >
            <Palette className="h-4 w-4 text-[#A855F7]" />
            <span>Latar Warna</span>
          </Link>
        </div>
      </div>

      {/* Filter & Tabs Header */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 brutal-shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold text-[#0F172A] md:text-2xl">
              Linimasa Komunitas Indralaya
            </h1>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Suka, komentar, dan bagikan penawaran Dijual maupun permintaan Dicari sekitar UNSRI.
            </p>
          </div>
          <span className="rounded-full bg-[#F1F5F9] px-3 py-1 font-mono text-[11px] font-semibold text-[#475569]">
            {posts.length} postingan
          </span>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] p-1">
          {[
            { key: "semua", label: "Semua", activeBg: "bg-[#2563EB] text-white shadow-xs" },
            { key: "DIJUAL", label: "Dijual", activeBg: "bg-[#10B981] text-white shadow-xs" },
            { key: "DICARI", label: "Dicari", activeBg: "bg-[#0F172A] text-white shadow-xs" },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={(e) => {
                popElement(e.currentTarget);
                updateQuery({ type: tab.key });
              }}
              className={`min-h-[40px] cursor-pointer rounded-full text-xs font-semibold brutal-interactive brutal-press ${
                activeType === tab.key ? tab.activeBg : "text-[#475569] hover:text-[#0F172A]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <select
            aria-label="Filter area kos linimasa"
            value={activeLocation}
            onChange={(e) => updateQuery({ location: e.target.value })}
            className="min-h-[42px] rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs font-semibold text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
          >
            <option value="semua">Semua Area Kos</option>
            {LOCATIONS_MASTER.map((l) => (
              <option key={l.slug} value={l.slug}>
                {l.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter kategori linimasa"
            value={activeCategory}
            onChange={(e) => updateQuery({ category: e.target.value })}
            className="min-h-[42px] rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs font-semibold text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
          >
            <option value="semua">Semua Kategori</option>
            {CATEGORIES_MASTER.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Rotating Horizontal Sponsor Carousel */}
      {sponsors.length > 0 && <SponsorCarousel ads={sponsors} compact />}

      {/* Feed */}
      {posts.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center brutal-shadow-sm">
          <p className="text-base font-bold text-[#0F172A]">Belum ada postingan pada filter ini.</p>
          <p className="mt-1 text-xs text-[#64748B]">
            Jadilah yang pertama memposting permintaan Dicari atau penawaran Dijual!
          </p>
        </div>
      ) : (
        <StaggerGrid
          animKey={`${activeType}-${activeCategory}-${activeLocation}`}
          className="space-y-4"
        >
          {posts.map((post) => (
            <TimelineCard key={post.id} item={post} currentUserId={currentUserId} />
          ))}
        </StaggerGrid>
      )}
    </div>
  );
}
