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
      containerClassName="w-full max-w-md border-[3px] border-black bg-[#FFFDF5] p-6 brutal-shadow-lg"
    >
      <div>
        <div className="flex items-start justify-between gap-2 border-b-2 border-black pb-3">
          <div>
            <span className="border border-black bg-[#C4B5FD] px-2 py-0.5 text-[10px] font-bold uppercase">
              Akses Penjual Diperlukan
            </span>
            <h2 className="mt-1.5 font-display text-xl font-bold">
              Tertarik Menjadi Penjual?
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal daftar penjual"
            className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center border-2 border-black bg-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-3 text-sm text-[#111111]">
          {verificationStatus === "PENDING" ? (
            <div className="border-2 border-black bg-[#FFD23F] p-4">
              <div className="flex items-center gap-2 font-bold">
                <Clock className="h-5 w-5 shrink-0" />
                Pengajuan Penjual Sedang Ditinjau Admin
              </div>
              <p className="mt-1.5 text-xs">
                Kamu sudah mengunggah data pendaftaran penjual. Setelah Admin menyetujui KTP/KTM,
                tab DIJUAL dan menu Barang Saya akan otomatis terbuka.
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-start gap-2.5 border-2 border-black bg-[#C4B5FD]/40 p-3.5">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" />
                <p className="text-xs leading-relaxed">
                  Saat ini akun kamu masih berstatus <strong>Pengguna Umum</strong> (hanya bisa
                  membeli, chat, dan posting permintaan <strong>DICARI</strong>). Untuk memposting
                  barang <strong>DIJUAL</strong>, silakan lengkapi formulir pendaftaran penjual &amp;
                  unggah KTP/KTM privat terlebih dahulu.
                </p>
              </div>
              <p className="text-xs text-[#52525B]">
                Gratis! Verifikasi KTP/KTM melindungi komunitas Indralaya dari akun fiktif dan
                spam.
              </p>
            </>
          )}
        </div>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <BrutalButton type="button" variant="white" fullWidth onClick={onClose}>
            Kembali ke DICARI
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
