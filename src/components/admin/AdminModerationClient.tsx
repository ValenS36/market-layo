"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Trash2, UserX } from "lucide-react";
import { formatRelativeTimeId } from "@/lib/format";
import { BrutalBadge } from "@/components/ui/BrutalBadge";
import { BrutalButton } from "@/components/ui/BrutalButton";
import { BrutalCard } from "@/components/ui/BrutalCard";

export interface AdminReportRow {
  id: string;
  targetType: string;
  targetLabel: string;
  reporterName: string;
  reason: string;
  detail: string | null;
  status: string;
  createdAt: string;
}

export function AdminModerationClient({ rows }: { rows: AdminReportRow[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);

  async function decide(reportId: string, action: "DELETE_CONTENT" | "IGNORE" | "DEACTIVATE_USER") {
    setBusyId(reportId);
    try {
      const res = await fetch(`/api/admin/reports/${reportId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (res.ok) router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-3.5">
      {rows.map((r) => (
        <BrutalCard key={r.id} className="p-4 md:p-5">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <BrutalBadge tone="orange">{r.targetType}</BrutalBadge>
                <BrutalBadge
                  tone={r.status === "BARU" ? "coral" : r.status === "DIHAPUS" ? "concrete" : "mint"}
                >
                  {r.status}
                </BrutalBadge>
              </div>
              <p className="text-base font-bold text-[#0F172A]">{r.targetLabel}</p>
              <p className="text-xs font-semibold text-[#B91C1C]">Alasan: {r.reason}</p>
              {r.detail && <p className="text-xs text-[#64748B]">{r.detail}</p>}
              <p className="font-mono text-[11px] text-[#64748B]">
                Pelapor: {r.reporterName} • {formatRelativeTimeId(r.createdAt)}
              </p>
            </div>

            {r.status === "BARU" && (
              <div className="flex flex-wrap gap-2">
                {r.targetType !== "CHAT_ROOM" && (
                  <BrutalButton
                    type="button"
                    variant="coral"
                    size="sm"
                    disabled={busyId === r.id}
                    onClick={() => decide(r.id, "DELETE_CONTENT")}
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Hapus Konten
                  </BrutalButton>
                )}
                <BrutalButton
                  type="button"
                  variant="orange"
                  size="sm"
                  disabled={busyId === r.id}
                  onClick={() => decide(r.id, "DEACTIVATE_USER")}
                >
                  <UserX className="h-3.5 w-3.5" /> Nonaktifkan Akun
                </BrutalButton>
                <BrutalButton
                  type="button"
                  variant="white"
                  size="sm"
                  disabled={busyId === r.id}
                  onClick={() => decide(r.id, "IGNORE")}
                >
                  <Check className="h-3.5 w-3.5" /> Abaikan
                </BrutalButton>
              </div>
            )}
          </div>
        </BrutalCard>
      ))}
    </div>
  );
}
