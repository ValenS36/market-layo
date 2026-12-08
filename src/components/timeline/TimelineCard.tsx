"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  Check,
  Flag,
  MapPin,
  MessageCircle,
  MessageSquare,
  Send,
  Share2,
  ThumbsUp,
} from "lucide-react";
import { getTimelineBgPreset } from "@/config/timeline-backgrounds";
import { BrutalBadge } from "@/components/ui/BrutalBadge";
import { BrutalButton } from "@/components/ui/BrutalButton";
import { BrutalCard } from "@/components/ui/BrutalCard";
import { ReportModal } from "@/components/modals/ReportModal";
import { formatRelativeTimeId, formatRupiah } from "@/lib/format";
import { popElement } from "@/lib/motion";

export interface TimelineCommentItem {
  id: string;
  body: string;
  createdAt: string;
  authorId: string;
  authorName: string;
  authorVerifiedBadge: boolean;
}

export interface TimelineCardItem {
  id: string;
  postType: "DIJUAL" | "DICARI";
  title: string;
  description: string;
  budgetEstimate: number | null;
  backgroundStyle: string | null;
  shareCount: number;
  likeCount: number;
  likedByMe: boolean;
  commentCount: number;
  comments: TimelineCommentItem[];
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
  const commentInputRef = useRef<HTMLInputElement>(null);

  const [chatLoading, setChatLoading] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  const [liked, setLiked] = useState(item.likedByMe);
  const [likeCount, setLikeCount] = useState(item.likeCount);
  const [likeBusy, setLikeBusy] = useState(false);

  const [commentsOpen, setCommentsOpen] = useState(item.comments.length > 0);
  const [comments, setComments] = useState<TimelineCommentItem[]>(item.comments);
  const [commentCount, setCommentCount] = useState(item.commentCount);
  const [commentDraft, setCommentDraft] = useState("");
  const [commentBusy, setCommentBusy] = useState(false);
  const [commentError, setCommentError] = useState<string | null>(null);

  const [shareCount, setShareCount] = useState(item.shareCount);
  const [copiedShare, setCopiedShare] = useState(false);

  const isDijual = item.postType === "DIJUAL";
  const isProductSold = item.product?.status === "TERJUAL";
  const isOwner = currentUserId === item.authorId;
  const bgPreset = getTimelineBgPreset(item.backgroundStyle);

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

  async function handleToggleLike(e: React.MouseEvent<HTMLButtonElement>) {
    if (!currentUserId) {
      router.push("/login?next=/linimasa");
      return;
    }
    if (likeBusy) return;
    popElement(e.currentTarget);

    const prevLiked = liked;
    const prevCount = likeCount;
    setLiked(!prevLiked);
    setLikeCount(prevLiked ? Math.max(0, prevCount - 1) : prevCount + 1);
    setLikeBusy(true);

    try {
      const res = await fetch(`/api/timeline/${item.id}/like`, { method: "POST" });
      if (!res.ok) {
        setLiked(prevLiked);
        setLikeCount(prevCount);
        return;
      }
      const data = await res.json();
      setLiked(Boolean(data.liked));
      if (typeof data.likeCount === "number") setLikeCount(data.likeCount);
    } catch {
      setLiked(prevLiked);
      setLikeCount(prevCount);
    } finally {
      setLikeBusy(false);
    }
  }

  function handleOpenComments() {
    setCommentsOpen(true);
    setTimeout(() => {
      commentInputRef.current?.focus();
    }, 60);
  }

  async function handleSubmitComment(e: React.FormEvent) {
    e.preventDefault();
    if (!currentUserId) {
      router.push("/login?next=/linimasa");
      return;
    }
    const text = commentDraft.trim();
    if (!text || commentBusy) return;
    setCommentBusy(true);
    setCommentError(null);

    try {
      const res = await fetch(`/api/timeline/${item.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: text }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCommentError(data.error || "Gagal mengirim komentar");
        return;
      }
      if (data.comment) {
        setComments((prev) => [...prev, data.comment]);
      }
      if (typeof data.commentCount === "number") {
        setCommentCount(data.commentCount);
      } else {
        setCommentCount((prev) => prev + 1);
      }
      setCommentDraft("");
      setCommentsOpen(true);
    } catch {
      setCommentError("Gagal mengirim komentar");
    } finally {
      setCommentBusy(false);
    }
  }

  async function handleShare(e: React.MouseEvent<HTMLButtonElement>) {
    popElement(e.currentTarget);
    const url = `${window.location.origin}/linimasa#post-${item.id}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: item.title, text: item.description, url }).catch(() => {});
      } else {
        await navigator.clipboard.writeText(url).catch(() => {});
      }
    } finally {
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
      try {
        const res = await fetch(`/api/timeline/${item.id}/share`, { method: "POST" });
        const data = await res.json();
        if (res.ok && typeof data.shareCount === "number") {
          setShareCount(data.shareCount);
        } else {
          setShareCount((prev) => prev + 1);
        }
      } catch {
        setShareCount((prev) => prev + 1);
      }
    }
  }

  return (
    <div id={`post-${item.id}`} className="scroll-mt-24">
      <BrutalCard className="p-4 md:p-5">
        {/* Author Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1F5F9] pb-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-xs font-bold text-white">
              {item.authorName.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-sm font-bold text-[#0F172A]">{item.authorName}</span>
                {item.authorVerifiedBadge && (
                  <BrutalBadge tone="sky">
                    <BadgeCheck className="h-3 w-3" /> Verified
                  </BrutalBadge>
                )}
              </div>
              <p className="font-mono text-[11px] text-[#64748B]">
                {formatRelativeTimeId(item.createdAt)} • {item.categoryName} • {item.locationName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <BrutalBadge tone={isDijual ? "mint" : "orange"}>{item.postType}</BrutalBadge>
            {isDijual && isProductSold && <BrutalBadge tone="concrete">Terjual</BrutalBadge>}
            <button
              type="button"
              onClick={() => {
                if (!currentUserId) router.push("/login?next=/linimasa");
                else setReportOpen(true);
              }}
              aria-label="Laporkan postingan"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#94A3B8] transition-colors hover:bg-[#FEF2F2] hover:text-[#DC2626]"
            >
              <Flag className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Post Body (With Optional Facebook-style Colored Background Canvas) */}
        {!isDijual && bgPreset ? (
          <div
            className={`mt-3.5 flex min-h-[210px] flex-col items-center justify-center rounded-2xl p-6 text-center shadow-inner ${bgPreset.canvasClass} ${bgPreset.textClass}`}
          >
            <h3 className="max-w-lg text-lg font-extrabold leading-snug sm:text-xl">
              {item.title}
            </h3>
            <p className={`mt-2 max-w-lg whitespace-pre-line text-sm font-medium leading-relaxed sm:text-base ${bgPreset.subTextClass}`}>
              {item.description}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              {item.budgetEstimate && (
                <span className="rounded-full border border-white/25 bg-white/15 px-3 py-1 font-mono text-xs font-bold backdrop-blur-xs">
                  Estimasi Budget: {formatRupiah(item.budgetEstimate)}
                </span>
              )}
              <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-xs">
                <MapPin className="h-3 w-3" />
                {item.locationName}
              </span>
            </div>
          </div>
        ) : (
          <div className="mt-3.5 space-y-3">
            {bgPreset && (
              <div
                className={`rounded-2xl p-4 sm:p-5 ${bgPreset.canvasClass} ${bgPreset.textClass}`}
              >
                <p className="whitespace-pre-line text-center text-sm font-semibold leading-relaxed sm:text-base">
                  {item.description}
                </p>
              </div>
            )}

            <div className="flex flex-col gap-4 sm:flex-row">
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
                {!bgPreset && (
                  <p className="whitespace-pre-line text-sm leading-relaxed text-[#334155]">
                    {item.description}
                  </p>
                )}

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
          </div>
        )}

        {/* Primary Commerce CTA Row */}
        {(isDijual || !isOwner) && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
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
        )}

        {/* Facebook-style Engagement Counts */}
        {(likeCount > 0 || commentCount > 0 || shareCount > 0) && (
          <div className="mt-3.5 flex items-center justify-between text-xs text-[#64748B]">
            <span className="inline-flex items-center gap-1.5">
              {likeCount > 0 && (
                <>
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#2563EB] text-white">
                    <ThumbsUp className="h-3 w-3" />
                  </span>
                  <span className="font-semibold text-[#334155]">{likeCount} Suka</span>
                </>
              )}
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleOpenComments}
                className="cursor-pointer hover:text-[#0F172A] hover:underline"
              >
                {commentCount} Komentar
              </button>
              <span>{shareCount} Dibagikan</span>
            </div>
          </div>
        )}

        {/* Facebook-style 3-Button Social Action Bar */}
        <div className="mt-3 grid grid-cols-3 gap-1 border-y border-[#F1F5F9] py-1">
          <button
            type="button"
            onClick={handleToggleLike}
            disabled={likeBusy}
            className={`flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-xl text-xs font-semibold transition-colors ${
              liked
                ? "bg-[#EFF6FF] text-[#2563EB]"
                : "text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
            }`}
          >
            <ThumbsUp className={`h-4 w-4 ${liked ? "fill-[#2563EB] text-[#2563EB]" : ""}`} />
            <span>{liked ? "Disukai" : "Suka"}</span>
          </button>

          <button
            type="button"
            onClick={handleOpenComments}
            className="flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-xl text-xs font-semibold text-[#475569] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F172A]"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Komentar</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-xl text-xs font-semibold text-[#475569] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F172A]"
          >
            {copiedShare ? (
              <>
                <Check className="h-4 w-4 text-[#10B981]" />
                <span className="text-[#047857]">Link disalin!</span>
              </>
            ) : (
              <>
                <Share2 className="h-4 w-4" />
                <span>Bagikan</span>
              </>
            )}
          </button>
        </div>

        {/* Inline Facebook-style Comment Thread & Composer */}
        {commentsOpen && (
          <div className="mt-3 space-y-3">
            {comments.length > 0 && (
              <div className="space-y-2.5">
                {comments.map((c) => (
                  <div key={c.id} className="flex items-start gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E2E8F0] text-[11px] font-bold text-[#334155]">
                      {c.authorName.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="inline-block max-w-full rounded-2xl bg-[#F1F5F9] px-3.5 py-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-bold text-[#0F172A]">{c.authorName}</span>
                          {c.authorVerifiedBadge && (
                            <BadgeCheck className="h-3.5 w-3.5 text-[#2563EB]" />
                          )}
                        </div>
                        <p className="mt-0.5 whitespace-pre-wrap break-words text-xs leading-relaxed text-[#334155]">
                          {c.body}
                        </p>
                      </div>
                      <p className="mt-0.5 pl-2 font-mono text-[10px] text-[#94A3B8]">
                        {formatRelativeTimeId(c.createdAt)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {currentUserId ? (
              <form onSubmit={handleSubmitComment} className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <input
                    ref={commentInputRef}
                    type="text"
                    maxLength={500}
                    value={commentDraft}
                    onChange={(e) => setCommentDraft(e.target.value)}
                    placeholder="Tulis komentar..."
                    className="min-h-[40px] flex-1 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-4 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
                  />
                  <button
                    type="submit"
                    disabled={commentBusy || !commentDraft.trim()}
                    aria-label="Kirim komentar"
                    className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#2563EB] text-white shadow-xs transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:bg-[#E2E8F0] disabled:text-[#94A3B8]"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </div>
                {commentError && (
                  <p className="pl-2 text-[11px] font-semibold text-[#DC2626]">{commentError}</p>
                )}
              </form>
            ) : (
              <div className="rounded-xl bg-[#F8FAFC] px-3.5 py-2.5 text-center text-xs text-[#64748B]">
                <Link href="/login?next=/linimasa" className="font-semibold text-[#2563EB] hover:underline">
                  Masuk untuk ikut berkomentar →
                </Link>
              </div>
            )}
          </div>
        )}

        <ReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          targetType="TIMELINE"
          targetId={item.id}
          targetLabel={item.title}
        />
      </BrutalCard>
    </div>
  );
}
