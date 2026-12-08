"use client";

import React from "react";
import Link from "next/link";
import { X, ShieldCheck, Clock } from "lucide-react";
import { AnimatedModal } from "@/components/motion/AnimatedModal";
import { BrutalButton } from "@/components/ui/BrutalButton";

export function BecomeSellerModal({
  open,
  onClose,
  verificationStatus,
}: {
  open: boolean;
  onClose: () => void;
  verificationStatus?: "PENDING" | "APPROVED" | "REJECTED" | null;
}) {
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
            <span className="inline-block rounded-full border border-[#C7D2FE] bg-[#EEF2FF] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#4338CA]">
              Akses Penjual Diperlukan
            </span>
            <h2 className="mt-1.5 text-xl font-bold text-[#0F172A]">
              Tertarik Menjadi Penjual?
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal daftar penjual"
            className="flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] hover:bg-[#F1F5F9]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-3 text-sm text-[#334155]">
          {verificationStatus === "PENDING" ? (
            <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-4">
              <div className="flex items-center gap-2 font-bold text-[#B45309]">
                <Clock className="h-5 w-5 shrink-0" />
                Pengajuan Penjual Sedang Ditinjau Admin
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#78350F]">
                Kamu sudah mengunggah data pendaftaran penjual. Setelah Admin menyetujui KTP/KTM,
                tab Dijual dan menu Barang Saya akan otomatis terbuka.
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-start gap-2.5 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-3.5">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#2563EB]" />
                <p className="text-xs leading-relaxed text-[#1E3A8A]">
                  Saat ini akun kamu masih berstatus <strong>Pengguna Umum</strong> (hanya bisa
                  membeli, chat, dan posting permintaan <strong>Dicari</strong>). Untuk memposting
                  barang <strong>Dijual</strong>, silakan lengkapi formulir pendaftaran penjual &amp;
                  unggah KTP/KTM privat terlebih dahulu.
                </p>
              </div>
              <p className="text-xs text-[#64748B]">
                Gratis! Verifikasi KTP/KTM melindungi komunitas Indralaya dari akun fiktif dan
                spam.
              </p>
            </>
          )}
        </div>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <BrutalButton type="button" variant="white" fullWidth onClick={onClose}>
            Kembali ke Dicari
          </BrutalButton>
          <Link href="/daftar-penjual" className="w-full">
            <BrutalButton type="button" variant="yellow" fullWidth>
              Daftar Penjual →
            </BrutalButton>
          </Link>
        </div>
      </div>
    </AnimatedModal>
  );
}
