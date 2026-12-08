"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldCheck, Clock, AlertTriangle, ArrowLeft } from "lucide-react";
import { BrutalButton } from "@/components/ui/BrutalButton";
import { BrutalCard } from "@/components/ui/BrutalCard";
import { BrutalInput } from "@/components/ui/BrutalInput";
import { ImageCompressorInput } from "@/components/ui/ImageCompressorInput";

interface SellerProfileState {
  id: string;
  displayName: string;
  codAreaNote: string;
  verificationStatus: "PENDING" | "APPROVED" | "REJECTED";
  rejectionReason?: string | null;
}

export default function DaftarPenjualPage() {
  const router = useRouter();
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [isSeller, setIsSeller] = useState(false);
  const [existingProfile, setExistingProfile] = useState<SellerProfileState | null>(null);

  const [displayName, setDisplayName] = useState("");
  const [codAreaNote, setCodAreaNote] = useState("");
  const [identityDocPath, setIdentityDocPath] = useState("");
  const [qrisImageUrl, setQrisImageUrl] = useState("");
  const [agreeSellerRules, setAgreeSellerRules] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/seller/register")
      .then((r) => r.json())
      .then((data) => {
        if (data.isSeller) setIsSeller(true);
        if (data.profile) {
          setExistingProfile(data.profile);
          setDisplayName(data.profile.displayName || "");
          setCodAreaNote(data.profile.codAreaNote || "");
        }
      })
      .finally(() => setLoadingStatus(false));
  }, []);

  async function submitApplication(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/seller/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName,
          codAreaNote,
          identityDocPath,
          qrisImageUrl: qrisImageUrl || null,
          agreeSellerRules,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mengirim pendaftaran penjual");
      setExistingProfile(data.profile);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <Link
        href="/profil"
        className="mb-5 inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-semibold text-[#0F172A] shadow-xs hover:bg-[#F8FAFC]"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Profil
      </Link>

      <BrutalCard className="p-6 md:p-7">
        <div className="mb-3 inline-block rounded-full border border-[#C7D2FE] bg-[#EEF2FF] px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[#4338CA]">
          Verifikasi Identitas Penjual
        </div>
        <h1 className="text-2xl font-bold text-[#0F172A] md:text-3xl">
          Daftar Menjadi Penjual MarketLayo
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
          Wajib unggah KTP atau KTM agar ekosistem jual-beli Indralaya bebas akun fiktif. File
          identitas disimpan di folder privat terenkripsi aksesnya — hanya kamu dan Admin yang bisa
          melihat.
        </p>

        {loadingStatus ? (
          <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 text-sm font-semibold text-[#64748B]">
            Memeriksa status verifikasi...
          </div>
        ) : isSeller || existingProfile?.verificationStatus === "APPROVED" ? (
          <div className="mt-6 space-y-4 rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] p-5">
            <div className="flex items-center gap-2 text-lg font-bold text-[#047857]">
              <ShieldCheck className="h-5 w-5" />
              Akun Penjual Kamu Sudah Aktif!
            </div>
            <p className="text-sm text-[#065F46]">
              Kamu sudah bisa menambah barang ke katalog Barang Saya dan memposting Dijual di
              Linimasa.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/barang-saya/tambah">
                <BrutalButton variant="yellow">+ Tambah Barang</BrutalButton>
              </Link>
              <Link href="/posting/baru?type=dijual">
                <BrutalButton variant="white">Posting ke Linimasa</BrutalButton>
              </Link>
            </div>
          </div>
        ) : existingProfile?.verificationStatus === "PENDING" ? (
          <div className="mt-6 space-y-3 rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-5">
            <div className="flex items-center gap-2 text-lg font-bold text-[#B45309]">
              <Clock className="h-5 w-5" />
              Pengajuan Sedang Ditinjau Admin
            </div>
            <p className="text-sm text-[#78350F]">
              Nama Tampilan: <strong>{existingProfile.displayName}</strong> • Area COD:{" "}
              <strong>{existingProfile.codAreaNote}</strong>.
            </p>
            <p className="text-xs text-[#92400E]">
              Sementara menunggu persetujuan Admin, kamu tetap bisa berbelanja, chat penjual, dan
              membuat postingan Dicari.
            </p>
          </div>
        ) : (
          <form onSubmit={submitApplication} className="mt-6 space-y-5">
            {existingProfile?.verificationStatus === "REJECTED" && (
              <div className="flex items-start gap-2.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-sm font-semibold text-[#B91C1C]">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
                <div>
                  <p>Pengajuan sebelumnya ditolak Admin.</p>
                  {existingProfile.rejectionReason && (
                    <p className="mt-1 font-normal">Alasan: {existingProfile.rejectionReason}</p>
                  )}
                </div>
              </div>
            )}

            <BrutalInput
              id="displayName"
              label="Nama Tampilan Penjual / Lapak"
              placeholder="Contoh: Raka Pre-Loved / Lapak Kos Timbangan"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              required
            />

            <BrutalInput
              id="codAreaNote"
              label="Area COD Utama Indralaya"
              placeholder="Contoh: Gang Lampung, Masjid Al-Anhar, & Gerbang Utama UNSRI"
              value={codAreaNote}
              onChange={(e) => setCodAreaNote(e.target.value)}
              required
            />

            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
              <ImageCompressorInput
                scope="seller-identity"
                label="Unggah Foto KTP / KTM (Wajib — Storage Privat)"
                helperText="Disimpan di penyimpanan privat. Admin dapat menghapus permanen foto setelah akunmu disetujui."
                onUploaded={({ relativePath }) => setIdentityDocPath(relativePath)}
              />
              {identityDocPath && (
                <p className="mt-2 font-mono text-xs font-semibold text-[#047857]">
                  ✓ File privat tersimpan: {identityDocPath}
                </p>
              )}
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
              <ImageCompressorInput
                scope="qris"
                label="Unggah QRIS Pribadi Penjual (Opsional)"
                helperText="Bisa ditambahkan/diubah nanti lewat Edit Profil & QRIS."
                onUploaded={({ url }) => setQrisImageUrl(url)}
              />
              {qrisImageUrl && (
                <p className="mt-2 font-mono text-xs font-semibold text-[#047857]">✓ QRIS terunggah</p>
              )}
            </div>

            <label className="flex min-h-[44px] cursor-pointer items-start gap-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs text-[#334155]">
              <input
                type="checkbox"
                checked={agreeSellerRules}
                onChange={(e) => setAgreeSellerRules(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#2563EB]"
              />
              <span>
                Saya menjamin keaslian identitas KTP/KTM, bersedia bertransaksi langsung (COD / QRIS
                pribadi non-escrow), dan tidak memposting spam.
              </span>
            </label>

            {error && (
              <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3 text-sm font-semibold text-[#B91C1C]">
                {error}
              </div>
            )}

            <BrutalButton type="submit" variant="yellow" fullWidth size="lg" disabled={submitting}>
              {submitting ? "Mengirim Pengajuan..." : "Kirim Pendaftaran Penjual →"}
            </BrutalButton>
          </form>
        )}
      </BrutalCard>
    </div>
  );
}
