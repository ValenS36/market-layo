"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Eye, Trash2, UserCheck, UserX, X } from "lucide-react";
import { formatRelativeTimeId } from "@/lib/format";
import { BrutalBadge } from "@/components/ui/BrutalBadge";
import { BrutalButton } from "@/components/ui/BrutalButton";
import { BrutalCard } from "@/components/ui/BrutalCard";

export interface AdminSellerRow {
  userId: string;
  fullName: string;
  email: string;
  isActive: boolean;
  displayName: string;
  codAreaNote: string;
  identityDocPath: string | null;
  verificationStatus: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
}

export function AdminSellerQueueClient({ rows }: { rows: AdminSellerRow[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<AdminSellerRow | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  async function act(
    userId: string,
    action: "APPROVE" | "REJECT" | "DELETE_KTP" | "TOGGLE_ACTIVE",
    reason?: string
  ) {
    setBusyId(userId);
    try {
      const res = await fetch(`/api/admin/sellers/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, reason }),
      });
      if (res.ok) {
        setRejectTarget(null);
        setRejectReason("");
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-3.5">
      {rows.map((row) => (
        <BrutalCard key={row.userId} className="p-4 md:p-5">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-base font-bold text-[#0F172A]">
                  {row.displayName} ({row.fullName})
                </span>
                <BrutalBadge
                  tone={
                    row.verificationStatus === "APPROVED"
                      ? "mint"
                      : row.verificationStatus === "REJECTED"
                      ? "coral"
                      : "yellow"
                  }
                >
                  {row.verificationStatus}
                </BrutalBadge>
                {!row.isActive && <BrutalBadge tone="coral">Akun Nonaktif</BrutalBadge>}
              </div>
              <p className="text-xs text-[#64748B]">
                {row.email} • Area COD: {row.codAreaNote} •{" "}
                {formatRelativeTimeId(row.createdAt)}
              </p>
              <p className="font-mono text-[11px] text-[#475569]">
                KTP/KTM Privat:{" "}
                {row.identityDocPath ? `/private/${row.identityDocPath}` : "Sudah dihapus permanen"}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {row.identityDocPath && (
                <BrutalButton
                  type="button"
                  variant="white"
                  size="sm"
                  onClick={() => setPreviewUrl(`/api/files/private/${row.identityDocPath}`)}
                >
                  <Eye className="h-3.5 w-3.5" /> Lihat KTP/KTM
                </BrutalButton>
              )}

              {row.verificationStatus !== "APPROVED" && (
                <>
                  <BrutalButton
                    type="button"
                    variant="mint"
                    size="sm"
                    disabled={busyId === row.userId}
                    onClick={() => act(row.userId, "APPROVE")}
                  >
                    <Check className="h-3.5 w-3.5" /> Setujui
                  </BrutalButton>
                  <BrutalButton
                    type="button"
                    variant="coral"
                    size="sm"
                    disabled={busyId === row.userId}
                    onClick={() => setRejectTarget(row)}
                  >
                    <X className="h-3.5 w-3.5" /> Tolak
                  </BrutalButton>
                </>
              )}

              {row.verificationStatus === "APPROVED" && row.identityDocPath && (
                <BrutalButton
                  type="button"
                  variant="white"
                  size="sm"
                  disabled={busyId === row.userId}
                  onClick={() => act(row.userId, "DELETE_KTP")}
                >
                  <Trash2 className="h-3.5 w-3.5" /> Hapus KTP Permanen
                </BrutalButton>
              )}

              <BrutalButton
                type="button"
                variant={row.isActive ? "white" : "mint"}
                size="sm"
                disabled={busyId === row.userId}
                onClick={() => act(row.userId, "TOGGLE_ACTIVE")}
              >
                {row.isActive ? (
                  <>
                    <UserX className="h-3.5 w-3.5" /> Nonaktifkan
                  </>
                ) : (
                  <>
                    <UserCheck className="h-3.5 w-3.5" /> Aktifkan
                  </>
                )}
              </BrutalButton>
            </div>
          </div>
        </BrutalCard>
      ))}

      {previewUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <h3 className="text-base font-bold text-[#0F172A]">
                Pratinjau Dokumen KTP/KTM Privat
              </h3>
              <button
                type="button"
                onClick={() => setPreviewUrl(null)}
                className="flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] hover:bg-[#F1F5F9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img
              src={previewUrl}
              alt="Dokumen identitas penjual"
              className="mt-4 max-h-96 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] object-contain p-2"
            />
          </div>
        </div>
      )}

      {rejectTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-[#0F172A]">
              Tolak Pengajuan: {rejectTarget.displayName}
            </h3>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Contoh: Foto KTM buram / nama tidak terbaca"
              className="mt-3 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
            />
            <div className="mt-4 grid grid-cols-2 gap-3">
              <BrutalButton type="button" variant="white" onClick={() => setRejectTarget(null)}>
                Batal
              </BrutalButton>
              <BrutalButton
                type="button"
                variant="coral"
                onClick={() => act(rejectTarget.userId, "REJECT", rejectReason)}
              >
                Konfirmasi Tolak
              </BrutalButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
