"use client";

import React, { useState } from "react";
import { X, Flag, CheckCircle2 } from "lucide-react";
import { AnimatedModal } from "@/components/motion/AnimatedModal";
import { BrutalButton } from "@/components/ui/BrutalButton";

const REPORT_REASONS = [
  "Spam / unggahan berulang",
  "Indikasi penipuan / harga tidak wajar",
  "Barang sudah laku tapi masih aktif",
  "Konten melanggar aturan komunitas / kasar",
];

export function ReportModal({
  open,
  onClose,
  targetType,
  targetId,
  targetLabel,
}: {
  open: boolean;
  onClose: () => void;
  targetType: "PRODUCT" | "TIMELINE" | "CHAT_ROOM";
  targetId: string;
  targetLabel: string;
}) {
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [detail, setDetail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submitReport(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetType, targetId, reason, detail }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mengirim laporan");
      setSent(true);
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
      containerClassName="w-full max-w-md border-[3px] border-black bg-[#FFFDF5] p-5 brutal-shadow-lg"
    >
      <div>
        <div className="flex items-start justify-between gap-2 border-b-2 border-black pb-3">
          <div>
            <span className="border border-black bg-[#FF6B6B] px-2 py-0.5 text-[10px] font-bold uppercase">
              Moderasi Komunitas
            </span>
            <h2 className="mt-1 font-display text-lg font-bold">Lapor Pelanggaran</h2>
            <p className="truncate text-xs text-[#52525B]">{targetLabel}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal lapor"
            className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center border-2 border-black bg-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {sent ? (
          <div className="mt-4 space-y-4">
            <div className="border-2 border-black bg-[#88D498] p-4 text-sm font-bold">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5" /> Laporan Diterima Admin!
              </div>
              <p className="mt-1 text-xs font-normal">
                Tim Admin akan meninjau laporan ini pada antrean moderasi. Terima kasih menjaga
                komunitas Indralaya tetap aman.
              </p>
            </div>
            <BrutalButton type="button" fullWidth onClick={onClose}>
              Tutup
            </BrutalButton>
          </div>
        ) : (
          <form onSubmit={submitReport} className="mt-4 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase">Alasan Pelaporan</label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="min-h-[44px] w-full border-2 border-black bg-white px-3 text-sm font-bold"
              >
                {REPORT_REASONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase">
                Kronologi / Detail Tambahan (Opsional)
              </label>
              <textarea
                rows={3}
                value={detail}
                onChange={(e) => setDetail(e.target.value)}
                placeholder="Ceritakan singkat apa yang terjadi..."
                className="w-full border-2 border-black bg-white p-2.5 text-sm focus:outline-none"
              />
            </div>

            {error && (
              <div className="border-2 border-black bg-[#FF6B6B] p-2.5 text-xs font-bold">
                {error}
              </div>
            )}

            <BrutalButton type="submit" variant="coral" fullWidth disabled={loading}>
              <Flag className="h-4 w-4" />
              {loading ? "Mengirim..." : "Kirim Laporan ke Admin →"}
            </BrutalButton>
          </form>
        )}
      </div>
    </AnimatedModal>
  );
}
