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
      containerClassName="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xl"
    >
      <div>
        <div className="flex items-start justify-between gap-2 border-b border-[#E2E8F0] pb-3.5">
          <div>
            <span className="inline-block rounded-full border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#B91C1C]">
              Moderasi Komunitas
            </span>
            <h2 className="mt-1.5 text-lg font-bold text-[#0F172A]">Lapor Pelanggaran</h2>
            <p className="truncate text-xs text-[#64748B]">{targetLabel}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal lapor"
            className="flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] hover:bg-[#F1F5F9]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {sent ? (
          <div className="mt-4 space-y-4">
            <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-4 text-sm font-semibold text-[#047857]">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5" /> Laporan Diterima Admin!
              </div>
              <p className="mt-1 text-xs font-normal leading-relaxed text-[#065F46]">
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
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#475569]">
                Alasan Pelaporan
              </label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm font-semibold text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
              >
                {REPORT_REASONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#475569]">
                Kronologi / Detail Tambahan (Opsional)
              </label>
              <textarea
                rows={3}
                value={detail}
                onChange={(e) => setDetail(e.target.value)}
                placeholder="Ceritakan singkat apa yang terjadi..."
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs font-semibold text-[#B91C1C]">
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
