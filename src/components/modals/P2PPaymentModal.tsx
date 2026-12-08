"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { X, AlertTriangle, CheckCircle2, Banknote, QrCode } from "lucide-react";
import { animate } from "animejs";
import { AnimatedModal } from "@/components/motion/AnimatedModal";
import { BrutalButton } from "@/components/ui/BrutalButton";
import { ImageCompressorInput } from "@/components/ui/ImageCompressorInput";
import { formatRupiah } from "@/lib/format";
import { popElement, prefersReducedMotion } from "@/lib/motion";

export function P2PPaymentModal({
  open,
  onClose,
  productId,
  productTitle,
  price,
  sellerName,
  sellerQrisUrl,
  onSubmitted,
}: {
  open: boolean;
  onClose: () => void;
  productId: string;
  productTitle: string;
  price: number;
  sellerName: string;
  sellerQrisUrl: string | null;
  onSubmitted?: (status: "MENUNGGU_COD" | "MENUNGGU_KONFIRMASI") => void;
}) {
  const router = useRouter();
  const [method, setMethod] = useState<"COD" | "QR_PENJUAL">("COD");
  const [proofPath, setProofPath] = useState("");
  const [buyerNote, setBuyerNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const successRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!submitted || !successRef.current || prefersReducedMotion()) return;
    animate(successRef.current, {
      scale: [0.95, 1],
      opacity: [0.3, 1],
      duration: 260,
      ease: "outBack(1.2)",
    });
  }, [submitted]);

  async function submitP2P(e: React.FormEvent) {
    e.preventDefault();
    if (loading || submitted) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/p2p", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          paymentMethod: method,
          proofStoragePath: method === "QR_PENJUAL" ? proofPath : null,
          buyerNote,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mengirim pengajuan beli");
      const nextStatus: "MENUNGGU_COD" | "MENUNGGU_KONFIRMASI" =
        data.transaction?.paymentStatus === "MENUNGGU_KONFIRMASI"
          ? "MENUNGGU_KONFIRMASI"
          : "MENUNGGU_COD";
      setSubmitted(true);
      onSubmitted?.(nextStatus);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AnimatedModal
      open={open}
      onClose={onClose}
      variant="center"
      containerClassName="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xl"
    >
      <div>
        <div className="flex items-start justify-between gap-2 border-b border-[#E2E8F0] pb-3.5">
          <div>
            <span className="inline-block rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#1D4ED8]">
              Pembayaran P2P Langsung (Non-Escrow)
            </span>
            <h2 className="mt-1.5 text-lg font-bold text-[#0F172A]">
              Ajukan Beli — {productTitle}
            </h2>
            <p className="mt-0.5 font-mono text-sm font-bold text-[#2563EB]">
              {formatRupiah(price)} <span className="text-[#64748B]">• Penjual: {sellerName}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal pembayaran"
            className="flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] hover:bg-[#F1F5F9]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {submitted ? (
          <div ref={successRef} className="mt-5 space-y-4">
            <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-4">
              <div className="flex items-center gap-2 text-base font-bold text-[#047857]">
                <CheckCircle2 className="h-5 w-5" />
                Pengajuan Transaksi Terkirim ke Penjual!
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#065F46]">
                Penjual kini melihat notifikasi di menu <strong>Profil &amp; Barang Saya</strong>.
                Setelah COD atau transfer selesai, penjual akan mengonfirmasi barang menjadi{" "}
                <strong>Terjual</strong>.
              </p>
            </div>
            <BrutalButton type="button" fullWidth onClick={onClose}>
              Tutup
            </BrutalButton>
          </div>
        ) : (
          <form onSubmit={submitP2P} className="mt-4 space-y-4">
            <div className="flex items-start gap-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs leading-relaxed text-[#475569]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
              <span>
                <strong className="text-[#0F172A]">Disclaimer Non-Escrow:</strong> MarketLayo tidak
                menahan dana transaksi. Pembayaran dilakukan langsung ke penjual lewat COD tunai
                atau QRIS pribadi penjual. Cek kondisi barang sebelum membayar.
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={(e) => {
                  popElement(e.currentTarget);
                  setMethod("COD");
                }}
                className={`flex min-h-[60px] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border p-3 text-xs font-semibold brutal-interactive brutal-press ${
                  method === "COD"
                    ? "border-[#10B981] bg-[#ECFDF5] text-[#047857] ring-1 ring-[#10B981] shadow-xs"
                    : "border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC]"
                }`}
              >
                <Banknote className="h-5 w-5" />
                <span>COD (Tunai Kampus)</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  popElement(e.currentTarget);
                  setMethod("QR_PENJUAL");
                }}
                className={`flex min-h-[60px] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border p-3 text-xs font-semibold brutal-interactive brutal-press ${
                  method === "QR_PENJUAL"
                    ? "border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8] ring-1 ring-[#2563EB] shadow-xs"
                    : "border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC]"
                }`}
              >
                <QrCode className="h-5 w-5" />
                <span>QRIS Pribadi Penjual</span>
              </button>
            </div>

            {method === "COD" ? (
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-xs">
                <p className="font-bold text-[#0F172A]">Langkah COD Aman Area Indralaya:</p>
                <p className="mt-1 leading-relaxed text-[#64748B]">
                  Setelah ajukan COD, status tercatat <strong>MENUNGGU_COD</strong>. Temui penjual
                  di titik aman (Gerbang UNSRI, Masjid Al-Anhar, atau Simpang Timbangan) lalu
                  periksa barang sebelum menyerahkan uang tunai.
                </p>
              </div>
            ) : sellerQrisUrl ? (
              <div className="space-y-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <p className="text-xs font-bold text-[#0F172A]">
                  Scan QRIS Pribadi Milik {sellerName}:
                </p>
                <img
                  src={sellerQrisUrl}
                  alt={`QRIS ${sellerName}`}
                  className="mx-auto max-h-60 rounded-xl border border-[#E2E8F0] bg-white object-contain p-2"
                />
                <ImageCompressorInput
                  scope="payment-proof"
                  label="Unggah Bukti Transfer QRIS (Privat)"
                  helperText="Hanya terlihat oleh kamu, penjual barang ini, dan Admin."
                  onUploaded={({ relativePath }) => setProofPath(relativePath)}
                />
                {proofPath && (
                  <p className="font-mono text-xs font-semibold text-[#047857]">
                    ✓ Bukti terunggah privat
                  </p>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3.5 text-xs font-semibold text-[#B45309]">
                Penjual belum mengunggah QRIS pribadi. Pilih COD atau tanya penjual via Chat
                terlebih dahulu.
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#334155]">
                Catatan untuk Penjual (Opsional)
              </label>
              <textarea
                rows={2}
                placeholder="Contoh: Jemput di Gang Lampung jam 16.30 WIB ya kak"
                value={buyerNote}
                onChange={(e) => setBuyerNote(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs font-semibold text-[#B91C1C]">
                {error}
              </div>
            )}

            <BrutalButton
              type="submit"
              variant="yellow"
              fullWidth
              disabled={loading || (method === "QR_PENJUAL" && !sellerQrisUrl)}
            >
              {loading ? "Mengirim Pengajuan..." : "Kirim Ajukan Beli ke Penjual →"}
            </BrutalButton>
          </form>
        )}
      </div>
    </AnimatedModal>
  );
}
