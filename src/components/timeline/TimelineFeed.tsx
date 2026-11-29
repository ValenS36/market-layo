"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CATEGORIES_MASTER, LOCATIONS_MASTER } from "@/config/master-data";
import { BrutalButton } from "@/components/ui/BrutalButton";
import { SponsorCarousel } from "@/components/catalog/SponsorCarousel";
import type { SponsorBannerItem } from "@/components/catalog/SponsorBanner";
import { StaggerGrid } from "@/components/motion/StaggerGrid";
import { popElement } from "@/lib/motion";
import { TimelineCard, type TimelineCardItem } from "./TimelineCard";

export function TimelineFeed({
  posts,
  sponsors,
  currentUserId,
  activeType,
  activeCategory,
  activeLocation,
}: {
  posts: TimelineCardItem[];
  sponsors: SponsorBannerItem[];
  currentUserId?: string;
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

  return (
    <div className="mx-auto max-w-[680px] space-y-5">
      {/* Header & Tabs */}
      <div className="border-2 md:border-[2.5px] border-black bg-white p-4 brutal-shadow-sm">
        <h1 className="font-display text-2xl font-bold">Linimasa Komunitas Indralaya</h1>
        <p className="mt-1 text-xs text-[#52525B]">
          Feed kronologis terbaru penawaran DIJUAL &amp; permintaan DICARI mahasiswa/warga
          Indralaya.
        </p>

        <div className="mt-4 grid grid-cols-3 border-2 border-black">
          {[
            { key: "semua", label: "Semua", bg: "bg-[#FFD23F]" },
            { key: "DIJUAL", label: "Dijual", bg: "bg-[#88D498]" },
            { key: "DICARI", label: "Dicari", bg: "bg-[#FFA552]" },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={(e) => {
                popElement(e.currentTarget);
                updateQuery({ type: tab.key });
              }}
              className={`min-h-[44px] cursor-pointer border-r-2 last:border-r-0 border-black text-xs font-bold uppercase brutal-interactive brutal-press ${
                activeType === tab.key ? tab.bg : "bg-white hover:bg-[#F4F1E8]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <select
            aria-label="Filter area kos linimasa"
            value={activeLocation}
            onChange={(e) => updateQuery({ location: e.target.value })}
            className="min-h-[44px] border-2 border-black bg-[#FFFDF5] px-3 text-xs font-bold"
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
            className="min-h-[44px] border-2 border-black bg-[#FFFDF5] px-3 text-xs font-bold"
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

      {/* Quick Action Box */}
      <div className="grid grid-cols-2 gap-3">
        <Link href="/posting/baru?type=dicari">
          <BrutalButton variant="orange" fullWidth>
            + Cari Barang (Dicari)
          </BrutalButton>
        </Link>
        <Link href="/posting/baru?type=dijual">
          <BrutalButton variant="mint" fullWidth>
            + Jual Barang (Dijual)
          </BrutalButton>
        </Link>
      </div>

      {/* Rotating Horizontal Sponsor Carousel */}
      {sponsors.length > 0 && <SponsorCarousel ads={sponsors} compact />}

      {/* Feed */}
      {posts.length === 0 ? (
        <div className="border-2 border-black bg-white p-8 text-center brutal-shadow-sm">
          <p className="font-display text-base font-bold">Belum ada postingan pada filter ini.</p>
          <p className="mt-1 text-xs text-[#52525B]">
            Jadilah yang pertama memposting permintaan DICARI atau penawaran DIJUAL!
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
