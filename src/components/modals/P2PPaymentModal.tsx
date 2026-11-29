"use client";

import React, { useEffect, useRef, useState } from "react";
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
}: {
  open: boolean;
  onClose: () => void;
  productId: string;
  productTitle: string;
  price: number;
  sellerName: string;
  sellerQrisUrl: string | null;
}) {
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
      setSubmitted(true);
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
      containerClassName="max-h-[92vh] w-full max-w-lg overflow-y-auto border-[3px] border-black bg-[#FFFDF5] p-5 brutal-shadow-lg"
    >
      <div>
        <div className="flex items-start justify-between gap-2 border-b-2 border-black pb-3">
          <div>
            <span className="border border-black bg-[#FFD23F] px-2 py-0.5 text-[10px] font-bold uppercase">
              Pembayaran P2P Langsung (Non-Escrow)
            </span>
            <h2 className="mt-1 font-display text-lg font-bold">
              Ajukan Beli — {productTitle}
            </h2>
            <p className="font-mono text-sm font-bold text-[#111111]">
              {formatRupiah(price)} • Penjual: {sellerName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal pembayaran"
            className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center border-2 border-black bg-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {submitted ? (
          <div ref={successRef} className="mt-5 space-y-4">
            <div className="border-2 border-black bg-[#88D498] p-4">
              <div className="flex items-center gap-2 font-display text-base font-bold">
                <CheckCircle2 className="h-5 w-5" />
                Pengajuan Transaksi Terkirim ke Penjual!
              </div>
              <p className="mt-2 text-sm">
                Penjual kini melihat notifikasi di menu <strong>Profil &amp; Barang Saya</strong>.
                Setelah COD atau transfer selesai, penjual akan mengonfirmasi barang menjadi{" "}
                <strong>TERJUAL</strong>.
              </p>
            </div>
            <BrutalButton type="button" fullWidth onClick={onClose}>
              Tutup
            </BrutalButton>
          </div>
        ) : (
          <form onSubmit={submitP2P} className="mt-4 space-y-4">
            <div className="flex items-start gap-2 border-2 border-black bg-[#F4F1E8] p-3 text-xs">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                <strong>Disclaimer Non-Escrow:</strong> MarketLayo tidak menahan dana transaksi.
                Pembayaran dilakukan langsung ke penjual lewat COD tunai atau QRIS pribadi
                penjual. Cek kondisi barang sebelum membayar.
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={(e) => {
                  popElement(e.currentTarget);
                  setMethod("COD");
                }}
                className={`flex min-h-[56px] cursor-pointer flex-col items-center justify-center gap-1 border-2 border-black p-2.5 text-xs font-bold brutal-interactive brutal-press ${
                  method === "COD" ? "bg-[#88D498] brutal-shadow-sm" : "bg-white hover:bg-[#F4F1E8]"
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
                className={`flex min-h-[56px] cursor-pointer flex-col items-center justify-center gap-1 border-2 border-black p-2.5 text-xs font-bold brutal-interactive brutal-press ${
                  method === "QR_PENJUAL" ? "bg-[#74B9FF] brutal-shadow-sm" : "bg-white hover:bg-[#F4F1E8]"
                }`}
              >
                <QrCode className="h-5 w-5" />
                <span>QRIS Pribadi Penjual</span>
              </button>
            </div>

            {method === "COD" ? (
              <div className="border-2 border-black bg-white p-3.5 text-xs">
                <p className="font-bold">Langkah COD Aman Area Indralaya:</p>
                <p className="mt-1 text-[#52525B]">
                  Setelah ajukan COD, status tercatat <strong>MENUNGGU_COD</strong>. Temui penjual
                  di titik aman (Gerbang UNSRI, Masjid Al-Anhar, atau Simpang Timbangan) lalu
                  periksa barang sebelum menyerahkan uang tunai.
                </p>
              </div>
            ) : sellerQrisUrl ? (
              <div className="space-y-3 border-2 border-black bg-white p-3.5">
                <p className="text-xs font-bold">Scan QRIS Pribadi Milik {sellerName}:</p>
                <img
                  src={sellerQrisUrl}
                  alt={`QRIS ${sellerName}`}
                  className="mx-auto max-h-60 border-2 border-black object-contain"
                />
                <ImageCompressorInput
                  scope="payment-proof"
                  label="Unggah Bukti Transfer QRIS (Privat)"
                  helperText="Hanya terlihat oleh kamu, penjual barang ini, dan Admin."
                  onUploaded={({ relativePath }) => setProofPath(relativePath)}
                />
                {proofPath && (
                  <p className="font-mono text-xs font-bold">✓ Bukti terunggah privat</p>
                )}
              </div>
            ) : (
              <div className="border-2 border-black bg-[#FFD23F] p-3 text-xs font-bold">
                Penjual belum mengunggah QRIS pribadi. Pilih COD atau tanya penjual via Chat
                terlebih dahulu.
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-bold">
                Catatan untuk Penjual (Opsional)
              </label>
              <textarea
                rows={2}
                placeholder="Contoh: Jemput di Gang Lampung jam 16.30 WIB ya kak"
                value={buyerNote}
                onChange={(e) => setBuyerNote(e.target.value)}
                className="w-full border-2 border-black bg-white p-2.5 text-sm focus:outline-none focus:shadow-[3px_3px_0px_#000]"
              />
            </div>

            {error && (
              <div className="border-2 border-black bg-[#FF6B6B] p-3 text-xs font-bold">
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
