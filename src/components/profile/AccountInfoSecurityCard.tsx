"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Calendar,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  Pencil,
  Phone,
  ShieldCheck,
  Store,
  User,
  X,
} from "lucide-react";
import { BrutalButton } from "@/components/ui/BrutalButton";
import { BrutalCard } from "@/components/ui/BrutalCard";

export interface AccountInfoProps {
  fullName: string;
  email: string;
  phoneNumber: string | null;
  locationName: string;
  createdAt: string;
  sellerDisplayName?: string | null;
  sellerCodAreaNote?: string | null;
}

function formatJoinedDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Indralaya";
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function AccountInfoSecurityCard({
  fullName,
  email,
  phoneNumber,
  locationName,
  createdAt,
  sellerDisplayName,
  sellerCodAreaNote,
}: AccountInfoProps) {
  const [pwModalOpen, setPwModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [savingPw, setSavingPw] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwSuccess, setPwSuccess] = useState<string | null>(null);

  const forgotPasswordHref = `/lupa-password?email=${encodeURIComponent(email)}`;

  function openPasswordModal() {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPwError(null);
    setPwSuccess(null);
    setPwModalOpen(true);
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwError(null);
    setPwSuccess(null);

    if (newPassword.length < 6) {
      setPwError("Kata sandi baru minimal 6 karakter");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwError("Konfirmasi kata sandi baru tidak cocok");
      return;
    }

    setSavingPw(true);
    try {
      const res = await fetch("/api/profile/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal memperbarui kata sandi");
      }
      setPwSuccess(data.message || "Kata sandi berhasil diperbarui!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPwError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setSavingPw(false);
    }
  }

  return (
    <>
      <BrutalCard className="p-5 md:p-6">
        <div className="flex flex-col justify-between gap-3 border-b border-[#E2E8F0] pb-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-[#0F172A] md:text-lg">Informasi Akun</h2>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Data identitas akun kamu. Email &amp; nomor telepon dijaga privat.
            </p>
          </div>
          <Link href="/profil/edit">
            <BrutalButton variant="yellow" size="sm">
              <Pencil className="h-3.5 w-3.5" /> Edit Profil
            </BrutalButton>
          </Link>
        </div>

        {/* Account Details Grid */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
              <User className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                Nama Lengkap
              </p>
              <p className="mt-0.5 truncate text-sm font-bold text-[#0F172A]">{fullName}</p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
              <Mail className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                Alamat Email
              </p>
              <p className="mt-0.5 truncate text-sm font-bold text-[#0F172A]">{email}</p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#ECFDF5] text-[#059669]">
              <Phone className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                Nomor Telepon / WhatsApp
              </p>
              {phoneNumber ? (
                <p className="mt-0.5 font-mono text-sm font-bold text-[#0F172A]">{phoneNumber}</p>
              ) : (
                <Link
                  href="/profil/edit"
                  className="mt-0.5 inline-block text-xs font-semibold text-[#2563EB] hover:underline"
                >
                  + Tambahkan nomor telepon
                </Link>
              )}
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EEF2FF] text-[#4338CA]">
              <MapPin className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                Area Kos / Domisili
              </p>
              <p className="mt-0.5 truncate text-sm font-bold text-[#0F172A]">{locationName}</p>
            </div>
          </div>

          {sellerDisplayName && (
            <div className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FEF3C7] text-[#D97706]">
                <Store className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                  Nama Toko &amp; Titik COD
                </p>
                <p className="mt-0.5 truncate text-sm font-bold text-[#0F172A]">
                  {sellerDisplayName}
                </p>
                {sellerCodAreaNote && (
                  <p className="mt-0.5 truncate text-xs text-[#64748B]">{sellerCodAreaNote}</p>
                )}
              </div>
            </div>
          )}

          <div className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F1F5F9] text-[#475569]">
              <Calendar className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                Bergabung Sejak
              </p>
              <p className="mt-0.5 text-sm font-bold text-[#0F172A]">
                {formatJoinedDate(createdAt)}
              </p>
            </div>
          </div>
        </div>

        {/* Password & Security Controls */}
        <div className="mt-4 flex flex-col justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F172A] text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#0F172A]">Keamanan &amp; Kata Sandi</p>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Ganti kata sandi secara berkala atau reset jika lupa kata sandi saat ini.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <BrutalButton type="button" variant="white" size="sm" onClick={openPasswordModal}>
              <Lock className="h-3.5 w-3.5" /> Ganti Password
            </BrutalButton>
            <Link href={forgotPasswordHref}>
              <BrutalButton type="button" variant="orange" size="sm">
                <KeyRound className="h-3.5 w-3.5" /> Lupa Password
              </BrutalButton>
            </Link>
          </div>
        </div>
      </BrutalCard>

      {/* Standard Change Password Modal */}
      {pwModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="change-password-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
              <div>
                <h3 id="change-password-title" className="text-lg font-bold text-[#0F172A]">
                  Ganti Kata Sandi
                </h3>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  Masukkan kata sandi lama dan kata sandi baru minimal 6 karakter.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPwModalOpen(false)}
                aria-label="Tutup modal ganti kata sandi"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleChangePassword} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="modal-current-password"
                  className="mb-1.5 block text-xs font-semibold text-[#334155]"
                >
                  Kata Sandi Saat Ini
                </label>
                <div className="relative">
                  <input
                    id="modal-current-password"
                    type={showCurrent ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Masukkan kata sandi sekarang"
                    required
                    className="min-h-[44px] w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 pl-3.5 pr-11 text-sm font-medium text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent((v) => !v)}
                    aria-label={showCurrent ? "Sembunyikan sandi" : "Tampilkan sandi"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#64748B] hover:text-[#0F172A]"
                  >
                    {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <div className="mt-1.5 text-right">
                  <Link
                    href={forgotPasswordHref}
                    className="text-xs font-semibold text-[#2563EB] hover:underline"
                  >
                    Lupa kata sandi saat ini?
                  </Link>
                </div>
              </div>

              <div>
                <label
                  htmlFor="modal-new-password"
                  className="mb-1.5 block text-xs font-semibold text-[#334155]"
                >
                  Kata Sandi Baru
                </label>
                <div className="relative">
                  <input
                    id="modal-new-password"
                    type={showNew ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    minLength={6}
                    required
                    className="min-h-[44px] w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 pl-3.5 pr-11 text-sm font-medium text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew((v) => !v)}
                    aria-label={showNew ? "Sembunyikan sandi baru" : "Tampilkan sandi baru"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#64748B] hover:text-[#0F172A]"
                  >
                    {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="modal-confirm-password"
                  className="mb-1.5 block text-xs font-semibold text-[#334155]"
                >
                  Konfirmasi Kata Sandi Baru
                </label>
                <div className="relative">
                  <input
                    id="modal-confirm-password"
                    type={showConfirm ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ulangi kata sandi baru"
                    minLength={6}
                    required
                    className="min-h-[44px] w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 pl-3.5 pr-11 text-sm font-medium text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    aria-label={
                      showConfirm ? "Sembunyikan konfirmasi sandi" : "Tampilkan konfirmasi sandi"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#64748B] hover:text-[#0F172A]"
                  >
                    {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {pwError && (
                <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs font-semibold text-[#B91C1C]">
                  {pwError}
                </div>
              )}

              {pwSuccess && (
                <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-3 text-xs font-semibold text-[#047857]">
                  {pwSuccess}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <BrutalButton
                  type="button"
                  variant="white"
                  size="sm"
                  onClick={() => setPwModalOpen(false)}
                >
                  Tutup
                </BrutalButton>
                <BrutalButton type="submit" variant="yellow" size="sm" disabled={savingPw}>
                  {savingPw ? "Menyimpan..." : "Simpan Kata Sandi"}
                </BrutalButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
