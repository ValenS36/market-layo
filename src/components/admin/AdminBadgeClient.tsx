"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldOff } from "lucide-react";
import { formatRelativeTimeId } from "@/lib/format";
import { BrutalBadge } from "@/components/ui/BrutalBadge";
import { BrutalButton } from "@/components/ui/BrutalButton";
import { BrutalCard } from "@/components/ui/BrutalCard";

export interface AdminBadgeRow {
  id: string;
  sellerDisplayName: string;
  sellerEmail: string;
  status: string;
  paymentStatus: string;
  createdAt: string;
}

export function AdminBadgeClient({ rows }: { rows: AdminBadgeRow[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);

  async function revokeBadge(badgeId: string) {
    setBusyId(badgeId);
    try {
      const res = await fetch(`/api/admin/badges/${badgeId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "REVOKE", adminNote: "Dicabut melalui panel lencana" }),
      });
      if (res.ok) router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-3">
      {rows.map((b) => (
        <BrutalCard key={b.id} className="p-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-base font-bold text-[#0F172A]">{b.sellerDisplayName}</span>
                <BrutalBadge
                  tone={
                    b.status === "DISETUJUI"
                      ? "sky"
                      : b.status === "DICABUT" || b.status === "DITOLAK"
                      ? "coral"
                      : "yellow"
                  }
                >
                  {b.status}
                </BrutalBadge>
              </div>
              <p className="text-xs text-[#64748B]">
                {b.sellerEmail} • Status Bayar: {b.paymentStatus} •{" "}
                {formatRelativeTimeId(b.createdAt)}
              </p>
            </div>

            {b.status === "DISETUJUI" && (
              <BrutalButton
                type="button"
                variant="coral"
                size="sm"
                disabled={busyId === b.id}
                onClick={() => revokeBadge(b.id)}
              >
                <ShieldOff className="h-3.5 w-3.5" /> Cabut Lencana
              </BrutalButton>
            )}
          </div>
        </BrutalCard>
      ))}
    </div>
  );
}
