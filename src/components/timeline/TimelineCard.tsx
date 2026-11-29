"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BadgeCheck, Flag, MapPin, MessageSquare } from "lucide-react";
import { BrutalBadge } from "@/components/ui/BrutalBadge";
import { BrutalButton } from "@/components/ui/BrutalButton";
import { BrutalCard } from "@/components/ui/BrutalCard";
import { ReportModal } from "@/components/modals/ReportModal";
import { formatRelativeTimeId, formatRupiah } from "@/lib/format";

export interface TimelineCardItem {
  id: string;
  postType: "DIJUAL" | "DICARI";
  title: string;
  description: string;
  budgetEstimate: number | null;
  createdAt: string;
  categoryName: string;
  locationName: string;
  authorId: string;
  authorName: string;
  authorVerifiedBadge: boolean;
  product: {
    id: string;
    slug: string;
    price: number;
    status: string;
    thumbnailUrl: string;
  } | null;
}

export function TimelineCard({
  item,
  currentUserId,
}: {
  item: TimelineCardItem;
  currentUserId?: string;
}) {
  const router = useRouter();
  const [chatLoading, setChatLoading] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  const isDijual = item.postType === "DIJUAL";
  const isProductSold = item.product?.status === "TERJUAL";
  const isOwner = currentUserId === item.authorId;

  async function startDicariChat() {
    if (!currentUserId) {
      router.push("/login?next=/linimasa");
      return;
    }
    setChatLoading(true);
    try {
      const res = await fetch("/api/chat/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ timelinePostId: item.id }),
      });
      const data = await res.json();
      if (res.ok && data.room?.id) {
        router.push(`/chat/${data.room.id}`);
      }
    } finally {
      setChatLoading(false);
    }
  }

  return (
    <BrutalCard className="p-4 md:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/15 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center border-2 border-black bg-[#74B9FF] font-display text-xs font-bold">
            {item.authorName.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-display text-sm font-bold">{item.authorName}</span>
              {item.authorVerifiedBadge && (
                <BrutalBadge tone="sky">
                  <BadgeCheck className="h-3 w-3" /> VERIFIED
                </BrutalBadge>
              )}
            </div>
            <p className="font-mono text-[11px] text-[#52525B]">
              {formatRelativeTimeId(item.createdAt)} • {item.categoryName}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <BrutalBadge tone={isDijual ? "mint" : "orange"}>{item.postType}</BrutalBadge>
          {isDijual && isProductSold && <BrutalBadge tone="concrete">TERJUAL</BrutalBadge>}
        </div>
      </div>

      <div className="mt-3 flex flex-col gap-4 sm:flex-row">
        {isDijual && item.product?.thumbnailUrl && (
          <Link
            href={`/barang/${item.product.slug}`}
            className="block h-36 w-full shrink-0 overflow-hidden border-2 border-black bg-[#F4F1E8] sm:w-36"
          >
            <img
              src={item.product.thumbnailUrl}
              alt={item.title}
              className={`h-full w-full object-cover ${isProductSold ? "grayscale opacity-70" : ""}`}
            />
          </Link>
        )}

        <div className="flex-1 space-y-2">
          <h3 className="font-display text-lg font-bold leading-snug">{item.title}</h3>
          <p className="whitespace-pre-line text-sm text-[#111111]">{item.description}</p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {isDijual && item.product && (
              <span className="border-2 border-black bg-[#FFD23F] px-2.5 py-1 font-mono text-sm font-bold">
                {formatRupiah(item.product.price)}
              </span>
            )}
            {!isDijual && item.budgetEstimate && (
              <span className="border-2 border-black bg-[#FFA552]/30 px-2.5 py-1 font-mono text-xs font-bold">
                Estimasi Budget: {formatRupiah(item.budgetEstimate)}
              </span>
            )}
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#52525B]">
              <MapPin className="h-3.5 w-3.5 text-black" />
              {item.locationName}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t-2 border-black pt-3">
        <div className="flex flex-wrap gap-2">
          {isDijual && item.product ? (
            <Link href={`/barang/${item.product.slug}`}>
              <BrutalButton variant={isProductSold ? "concrete" : "yellow"} size="sm">
                {isProductSold ? "Lihat Barang (Terjual)" : "Lihat Detail & Beli →"}
              </BrutalButton>
            </Link>
          ) : (
            !isOwner && (
              <BrutalButton
                type="button"
                variant="orange"
                size="sm"
                disabled={chatLoading}
                onClick={startDicariChat}
              >
                <MessageSquare className="h-3.5 w-3.5" />
                {chatLoading ? "Membuka Chat..." : "Tawarkan / Chat Pembeli"}
              </BrutalButton>
            )
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            if (!currentUserId) router.push("/login?next=/linimasa");
            else setReportOpen(true);
          }}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-1 border-2 border-black bg-white px-2.5 text-xs font-bold text-[#52525B] hover:bg-[#FF6B6B] hover:text-black"
        >
          <Flag className="h-3.5 w-3.5" /> Lapor
        </button>
      </div>

      <ReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        targetType="TIMELINE"
        targetId={item.id}
        targetLabel={item.title}
      />
    </BrutalCard>
  );
}
