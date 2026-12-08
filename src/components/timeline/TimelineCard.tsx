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
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1F5F9] pb-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#2563EB] text-xs font-bold text-white">
            {item.authorName.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold text-[#0F172A]">{item.authorName}</span>
              {item.authorVerifiedBadge && (
                <BrutalBadge tone="sky">
                  <BadgeCheck className="h-3 w-3" /> Verified
                </BrutalBadge>
              )}
            </div>
            <p className="font-mono text-[11px] text-[#64748B]">
              {formatRelativeTimeId(item.createdAt)} • {item.categoryName}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <BrutalBadge tone={isDijual ? "mint" : "orange"}>{item.postType}</BrutalBadge>
          {isDijual && isProductSold && <BrutalBadge tone="concrete">Terjual</BrutalBadge>}
        </div>
      </div>

      <div className="mt-3.5 flex flex-col gap-4 sm:flex-row">
        {isDijual && item.product?.thumbnailUrl && (
          <Link
            href={`/barang/${item.product.slug}`}
            className="block h-36 w-full shrink-0 overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] sm:w-36"
          >
            <img
              src={item.product.thumbnailUrl}
              alt={item.title}
              className={`h-full w-full object-cover transition-transform duration-300 hover:scale-105 ${
                isProductSold ? "grayscale opacity-70" : ""
              }`}
            />
          </Link>
        )}

        <div className="flex-1 space-y-2">
          <h3 className="text-lg font-bold leading-snug text-[#0F172A]">{item.title}</h3>
          <p className="whitespace-pre-line text-sm leading-relaxed text-[#334155]">
            {item.description}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {isDijual && item.product && (
              <span className="rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-1 font-mono text-sm font-bold text-[#1D4ED8]">
                {formatRupiah(item.product.price)}
              </span>
            )}
            {!isDijual && item.budgetEstimate && (
              <span className="rounded-lg border border-[#FED7AA] bg-[#FFF7ED] px-2.5 py-1 font-mono text-xs font-bold text-[#C2410C]">
                Estimasi Budget: {formatRupiah(item.budgetEstimate)}
              </span>
            )}
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#64748B]">
              <MapPin className="h-3.5 w-3.5 text-[#2563EB]" />
              {item.locationName}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#F1F5F9] pt-3.5">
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
          className="inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded-full border border-[#E2E8F0] bg-white px-3 text-xs font-semibold text-[#64748B] transition-colors hover:border-[#FECACA] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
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
