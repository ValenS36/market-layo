"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, KeyRound, Lock, ShieldCheck } from "lucide-react";
import { LOCATIONS_MASTER } from "@/config/master-data";
import { BrutalButton } from "@/components/ui/BrutalButton";
import { BrutalCard } from "@/components/ui/BrutalCard";
import { BrutalInput } from "@/components/ui/BrutalInput";
import { ImageCompressorInput } from "@/components/ui/ImageCompressorInput";

export function EditProfileClient({
  isSeller,
  initialData,
}: {
  isSeller: boolean;
  initialData: {
    fullName: string;
    email: string;
    phoneNumber: string;
    defaultLocationId: string;
    displayName: string;
    codAreaNote: string;
    qrisImageUrl: string;
  };
}) {
  const router = useRouter();
  const [fullName, setFullName] = useState(initialData.fullName);
  const [email, setEmail] = useState(initialData.email);
  const [phoneNumber, setPhoneNumber] = useState(initialData.phoneNumber);
  const [defaultLocationId, setDefaultLocationId] = useState(initialData.defaultLocationId);
  const [displayName, setDisplayName] = useState(initialData.displayName);
  const [codAreaNote, setCodAreaNote] = useState(initialData.codAreaNote);
  const [qrisImageUrl, setQrisImageUrl] = useState(initialData.qrisImageUrl);

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Change Password states
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  async function submitProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const payload = isSeller
        ? {
            fullName,
            email,
            phoneNumber: phoneNumber.trim() || null,
            defaultLocationId,
            displayName,
            codAreaNote,
            qrisImageUrl: qrisImageUrl || null,
          }
        : {
            fullName,
            email,
            phoneNumber: phoneNumber.trim() || null,
            defaultLocationId,
          };

      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan profil");
      setMessage("Profil berhasil disimpan!");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setSaving(false);
    }
  }

  async function submitChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPasswordError(null);
    setPasswordMessage(null);

    if (newPassword.length < 6) {
      setPasswordError("Kata sandi baru minimal 6 karakter");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Konfirmasi kata sandi baru tidak cocok");
      return;
    }

    setSavingPassword(true);
    try {
      const res = await fetch("/api/profile/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mengganti kata sandi");
      setPasswordMessage(data.message || "Kata sandi berhasil diperbarui!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        href="/profil"
        className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#E2E8F0] bg-white px-4 text-sm font-semibold text-[#0F172A] shadow-xs hover:bg-[#F8FAFC]"
      >
        <ArrowLeft className="h-4 w-4" /> Kembali ke Profil
      </Link>

      {/* Profile Identity Form */}
      <BrutalCard className="p-6 md:p-7">
        <h1 className="text-2xl font-bold text-[#0F172A]">
          {isSeller ? "Edit Profil & QRIS Pribadi Penjual" : "Edit Profil Akun"}
        </h1>
        <p className="mt-1 text-xs text-[#64748B]">
          {isSeller
            ? "Perbarui nama, email, nomor telepon, identitas toko, serta QRIS pribadi kamu."
            : "Perbarui nama lengkap, alamat email, nomor telepon, dan area kos Indralaya kamu."}
        </p>

        <form onSubmit={submitProfile} className="mt-5 space-y-4">
          <BrutalInput
            id="fullName"
            label="Nama Lengkap"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <BrutalInput
              id="email"
              type="email"
              label="Alamat Email"
              placeholder="nama@unsri.ac.id"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <div>
              <BrutalInput
                id="phoneNumber"
                type="tel"
                label="Nomor Telepon / WhatsApp"
                placeholder="0812-3456-7890"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
              />
              <p className="mt-1 text-[11px] text-[#64748B]">
                Disimpan privat di akun kamu, tidak ditampilkan terbuka di katalog publik.
              </p>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-[#334155]">
              Area Kos Default
            </label>
            <select
              value={defaultLocationId}
              onChange={(e) => setDefaultLocationId(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm font-semibold text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
            >
              {LOCATIONS_MASTER.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>

          {isSeller && (
            <div className="space-y-4 border-t border-[#E2E8F0] pt-4">
              <BrutalInput
                id="displayName"
                label="Nama Toko / Lapak Penjual"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
              />
              <BrutalInput
                id="codAreaNote"
                label="Catatan Titik COD Indralaya"
                value={codAreaNote}
                onChange={(e) => setCodAreaNote(e.target.value)}
                required
              />
              <div className="space-y-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <ImageCompressorInput
                  scope="qris"
                  label="QRIS Pribadi Penjual (Opsional)"
                  helperText="Ditampilkan ke pembeli login pada modal Ajukan Beli (non-escrow)."
                  onUploaded={({ url }) => setQrisImageUrl(url)}
                />
                {qrisImageUrl && (
                  <div className="space-y-2">
                    <img
                      src={qrisImageUrl}
                      alt="Pratinjau QRIS"
                      className="max-h-56 rounded-xl border border-[#E2E8F0] bg-white object-contain p-2"
                    />
                    <button
                      type="button"
                      onClick={() => setQrisImageUrl("")}
                      className="text-xs font-semibold text-[#DC2626] hover:underline"
                    >
                      Hapus QRIS
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3 text-sm font-semibold text-[#B91C1C]">
              {error}
            </div>
          )}
          {message && (
            <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-3 text-sm font-semibold text-[#047857]">
              {message}
            </div>
          )}

          <BrutalButton type="submit" variant="yellow" fullWidth disabled={saving}>
            {saving ? "Menyimpan..." : "Simpan Perubahan →"}
          </BrutalButton>
        </form>
      </BrutalCard>

      {/* Security & Change Password Card */}
      <section id="keamanan">
        <BrutalCard className="p-6 md:p-7">
        <div className="flex flex-col justify-between gap-3 border-b border-[#E2E8F0] pb-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F172A] text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0F172A]">Keamanan &amp; Ganti Password</h2>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Perbarui kata sandi akun kamu atau gunakan fitur reset jika lupa.
              </p>
            </div>
          </div>
          <Link href={`/lupa-password?email=${encodeURIComponent(email)}`}>
            <BrutalButton type="button" variant="orange" size="sm">
              <KeyRound className="h-3.5 w-3.5" /> Lupa Password?
            </BrutalButton>
          </Link>
        </div>

        <form onSubmit={submitChangePassword} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="edit-current-password"
              className="mb-1.5 block text-sm font-semibold text-[#334155]"
            >
              Kata Sandi Saat Ini
            </label>
            <div className="relative">
              <input
                id="edit-current-password"
                type={showCurrent ? "text" : "password"}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Masukkan kata sandi saat ini"
                required
                className="min-h-[44px] w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 pl-3.5 pr-11 text-sm font-medium text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
              />
              <button
                type="button"
                onClick={() => setShowCurrent((v) => !v)}
                aria-label={showCurrent ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#64748B] hover:text-[#0F172A]"
              >
                {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="edit-new-password"
                className="mb-1.5 block text-sm font-semibold text-[#334155]"
              >
                Kata Sandi Baru
              </label>
              <div className="relative">
                <input
                  id="edit-new-password"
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
                htmlFor="edit-confirm-password"
                className="mb-1.5 block text-sm font-semibold text-[#334155]"
              >
                Konfirmasi Kata Sandi Baru
              </label>
              <div className="relative">
                <input
                  id="edit-confirm-password"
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
                  aria-label={showConfirm ? "Sembunyikan konfirmasi" : "Tampilkan konfirmasi"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#64748B] hover:text-[#0F172A]"
                >
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </div>

          {passwordError && (
            <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3 text-sm font-semibold text-[#B91C1C]">
              {passwordError}
            </div>
          )}
          {passwordMessage && (
            <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-3 text-sm font-semibold text-[#047857]">
              {passwordMessage}
            </div>
          )}

          <BrutalButton type="submit" variant="white" fullWidth disabled={savingPassword}>
            <Lock className="h-4 w-4" />
            {savingPassword ? "Memperbarui Kata Sandi..." : "Perbarui Kata Sandi"}
          </BrutalButton>
        </form>
      </BrutalCard>
      </section>
    </div>
  );
}
