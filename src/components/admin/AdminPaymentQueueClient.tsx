"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Eye, X } from "lucide-react";
import { formatRelativeTimeId, formatRupiah } from "@/lib/format";
import { BrutalBadge } from "@/components/ui/BrutalBadge";
import { BrutalButton } from "@/components/ui/BrutalButton";
import { BrutalCard } from "@/components/ui/BrutalCard";

export interface AdminPaymentRow {
  id: string;
  userName: string;
  userEmail: string;
  serviceType: string;
  packageTier: string;
  amount: number;
  proofStoragePath: string;
  status: string;
  detailLabel: string;
  createdAt: string;
}

export function AdminPaymentQueueClient({ rows }: { rows: AdminPaymentRow[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [proofUrl, setProofUrl] = useState<string | null>(null);

  async function decide(payId: string, decision: "DISETUJUI" | "DITOLAK") {
    setBusyId(payId);
    try {
      const res = await fetch(`/api/admin/payments/${payId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          decision,
          adminNote:
            decision === "DISETUJUI" ? "Mutasi terverifikasi Admin" : "Bukti transfer tidak sesuai",
        }),
      });
      if (res.ok) router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-3.5">
      {rows.map((p) => (
        <BrutalCard key={p.id} className="p-4 md:p-5">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <BrutalBadge tone="lavender">{p.serviceType}</BrutalBadge>
                <BrutalBadge
                  tone={
                    p.status === "DISETUJUI"
                      ? "mint"
                      : p.status === "DITOLAK"
                      ? "coral"
                      : "sky"
                  }
                >
                  {p.status}
                </BrutalBadge>
                <span className="font-mono text-sm font-bold text-[#0F172A]">
                  {formatRupiah(p.amount)}
                </span>
              </div>
              <p className="text-base font-bold text-[#0F172A]">{p.detailLabel}</p>
              <p className="text-xs text-[#64748B]">
                Pemohon: {p.userName} ({p.userEmail}) • Paket: {p.packageTier} •{" "}
                {formatRelativeTimeId(p.createdAt)}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <BrutalButton
                type="button"
                variant="white"
                size="sm"
                onClick={() => setProofUrl(`/api/files/private/${p.proofStoragePath}`)}
              >
                <Eye className="h-3.5 w-3.5" /> Cek Bukti QR
              </BrutalButton>
              {p.status === "MENUNGGU_VERIFIKASI" && (
                <>
                  <BrutalButton
                    type="button"
                    variant="mint"
                    size="sm"
                    disabled={busyId === p.id}
                    onClick={() => decide(p.id, "DISETUJUI")}
                  >
                    <Check className="h-3.5 w-3.5" /> Setujui &amp; Aktifkan
                  </BrutalButton>
                  <BrutalButton
                    type="button"
                    variant="coral"
                    size="sm"
                    disabled={busyId === p.id}
                    onClick={() => decide(p.id, "DITOLAK")}
                  >
                    <X className="h-3.5 w-3.5" /> Tolak
                  </BrutalButton>
                </>
              )}
            </div>
          </div>
        </BrutalCard>
      ))}

      {proofUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <h3 className="text-base font-bold text-[#0F172A]">
                Bukti Bayar Jasa Platform (Privat)
              </h3>
              <button
                type="button"
                onClick={() => setProofUrl(null)}
                className="flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] hover:bg-[#F1F5F9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img
              src={proofUrl}
              alt="Bukti transfer jasa"
              className="mt-4 max-h-96 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] object-contain p-2"
            />
          </div>
        </div>
      )}
    </div>
  );
}
