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
    <div className="space-y-4">
      {rows.map((p) => (
        <BrutalCard key={p.id} className="p-4">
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
                      : "yellow"
                  }
                >
                  {p.status}
                </BrutalBadge>
                <span className="font-mono text-sm font-bold">{formatRupiah(p.amount)}</span>
              </div>
              <p className="font-display text-base font-bold">{p.detailLabel}</p>
              <p className="text-xs text-[#52525B]">
                Pemohon: {p.userName} ({p.userEmail}) • Paket: {p.packageTier} •{" "}
                {formatRelativeTimeId(p.createdAt)}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <BrutalButton
                type="button"
                variant="sky"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md border-[3px] border-black bg-[#FFFDF5] p-5 brutal-shadow-lg">
            <div className="flex items-center justify-between border-b-2 border-black pb-2.5">
              <h3 className="font-display text-base font-bold">Bukti Bayar Jasa Platform (Privat)</h3>
              <button
                type="button"
                onClick={() => setProofUrl(null)}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center border-2 border-black bg-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img
              src={proofUrl}
              alt="Bukti transfer jasa"
              className="mt-4 max-h-96 w-full border-2 border-black bg-white object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
