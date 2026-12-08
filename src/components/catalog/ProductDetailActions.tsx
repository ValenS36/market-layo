"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MessageSquare, ShoppingBag, Share2, Flag, Check } from "lucide-react";
import { BrutalButton } from "@/components/ui/BrutalButton";
import { P2PPaymentModal } from "@/components/modals/P2PPaymentModal";
import { ReportModal } from "@/components/modals/ReportModal";

export type PendingPurchaseStatus = "MENUNGGU_COD" | "MENUNGGU_KONFIRMASI" | null;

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
  existingPurchaseStatus = null,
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
  existingPurchaseStatus?: PendingPurchaseStatus;
}) {
  const router = useRouter();
  const [p2pOpen, setP2pOpen] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [purchaseStatus, setPurchaseStatus] = useState<PendingPurchaseStatus>(
    existingPurchaseStatus
  );

  useEffect(() => {
    setPurchaseStatus(existingPurchaseStatus);
  }, [existingPurchaseStatus]);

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
    if (isSold || purchaseStatus) return;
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

  const buyDisabled = isSold || Boolean(purchaseStatus);
  const buyButtonLabel =
    purchaseStatus === "MENUNGGU_COD"
      ? "Sudah Diajukan (Menunggu COD)"
      : purchaseStatus === "MENUNGGU_KONFIRMASI"
      ? "Sudah Diajukan (Menunggu Konfirmasi)"
      : "Ajukan Beli →";

  return (
    <>
      <div className="space-y-3">
        {!isOwner ? (
          <div className="space-y-2.5">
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
                variant={purchaseStatus ? "concrete" : "white"}
                size="lg"
                disabled={buyDisabled}
                onClick={handleOpenBuy}
              >
                {purchaseStatus ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
                {buyButtonLabel}
              </BrutalButton>
            </div>

            {purchaseStatus && !isSold && (
              <div className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-3.5 py-2.5 text-xs text-[#1E3A8A]">
                Kamu sudah mengajukan pembelian untuk barang ini (1x pengajuan aktif).{" "}
                <Link href="/profil" className="font-semibold text-[#2563EB] hover:underline">
                  Pantau statusnya di Profil →
                </Link>
              </div>
            )}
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
              setReportOpen(true);
            }}
          >
            <Flag className="h-3.5 w-3.5" />
            Lapor Postingan
          </BrutalButton>
        </div>
      </div>

      <P2PPaymentModal
        open={p2pOpen}
        onClose={() => setP2pOpen(false)}
        productId={productId}
        productTitle={productTitle}
        price={price}
        sellerName={sellerName}
        sellerQrisUrl={sellerQrisUrl}
        onSubmitted={(status) => setPurchaseStatus(status)}
      />

      <ReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        targetType="PRODUCT"
        targetId={productId}
        targetLabel={productTitle}
      />
    </>
  );
}
