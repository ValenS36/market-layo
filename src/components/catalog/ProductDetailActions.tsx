"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { MessageSquare, ShoppingBag, Share2, Flag, Check } from "lucide-react";
import { BrutalButton } from "@/components/ui/BrutalButton";
import { P2PPaymentModal } from "@/components/modals/P2PPaymentModal";

export function ProductDetailActions({
  productId,
  productSlug,
  productTitle,
  price,
  isSold,
  isOwner,
  isLoggedIn,
  sellerName,
  sellerQrisUrl,
}: {
  productId: string;
  productSlug: string;
  productTitle: string;
  price: number;
  isSold: boolean;
  isOwner: boolean;
  isLoggedIn: boolean;
  sellerName: string;
  sellerQrisUrl: string | null;
}) {
  const router = useRouter();
  const [p2pOpen, setP2pOpen] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [reportNotice, setReportNotice] = useState(false);

  async function handleChatSeller() {
    if (!isLoggedIn) {
      router.push(`/login?next=${encodeURIComponent(`/barang/${productSlug}`)}`);
      return;
    }
    setChatLoading(true);
    try {
      const res = await fetch("/api/chat/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      const data = await res.json();
      if (res.ok && data.room?.id) {
        router.push(`/chat/${data.room.id}`);
      } else {
        router.push("/chat");
      }
    } finally {
      setChatLoading(false);
    }
  }

  function handleOpenBuy() {
    if (!isLoggedIn) {
      router.push(`/login?next=${encodeURIComponent(`/barang/${productSlug}`)}`);
      return;
    }
    setP2pOpen(true);
  }

  async function handleShare() {
    const shareUrl = window.location.href;
    if (navigator.share) {
      await navigator.share({ title: productTitle, url: shareUrl }).catch(() => {});
    } else {
      await navigator.clipboard.writeText(shareUrl).catch(() => {});
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <>
      <div className="space-y-3">
        {!isOwner ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <BrutalButton
              type="button"
              variant="yellow"
              size="lg"
              disabled={isSold || chatLoading}
              onClick={handleChatSeller}
            >
              <MessageSquare className="h-4 w-4" />
              {chatLoading ? "Membuka Chat..." : "Chat Penjual"}
            </BrutalButton>
            <BrutalButton
              type="button"
              variant="white"
              size="lg"
              disabled={isSold}
              onClick={handleOpenBuy}
            >
              <ShoppingBag className="h-4 w-4" />
              Ajukan Beli →
            </BrutalButton>
          </div>
        ) : (
          <BrutalButton
            type="button"
            variant="mint"
            fullWidth
            onClick={() => router.push("/barang-saya")}
          >
            Kelola Barang Ini di Barang Saya →
          </BrutalButton>
        )}

        <div className="flex flex-wrap gap-2">
          <BrutalButton type="button" variant="white" size="sm" onClick={handleShare}>
            {copied ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
            {copied ? "Link Disalin!" : "Bagikan Link"}
          </BrutalButton>
          <BrutalButton
            type="button"
            variant="coral"
            size="sm"
            onClick={() => {
              if (!isLoggedIn) {
                router.push(`/login?next=${encodeURIComponent(`/barang/${productSlug}`)}`);
                return;
              }
              setReportNotice(true);
            }}
          >
            <Flag className="h-3.5 w-3.5" />
            Lapor Postingan
          </BrutalButton>
        </div>

        {reportNotice && (
          <div className="border-2 border-black bg-[#FFD23F] p-3 text-xs font-bold">
            Modal pelaporan lengkap akan terbuka — gunakan Task 10 atau kirim laporan langsung di
            API /api/reports.
          </div>
        )}
      </div>

      <P2PPaymentModal
        open={p2pOpen}
        onClose={() => setP2pOpen(false)}
        productId={productId}
        productTitle={productTitle}
        price={price}
        sellerName={sellerName}
        sellerQrisUrl={sellerQrisUrl}
      />
    </>
  );
}
