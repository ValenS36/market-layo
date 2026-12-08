"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BrutalButton } from "@/components/ui/BrutalButton";
import { BrutalCard } from "@/components/ui/BrutalCard";
import { BrutalInput } from "@/components/ui/BrutalInput";

function ForgotPasswordForm() {
  const searchParams = useSearchParams();
  const initialToken = searchParams.get("token") || "";
  const initialEmail = searchParams.get("email") || "";

  const [email, setEmail] = useState(initialEmail);
  const [token, setToken] = useState(initialToken);
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [devToken, setDevToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function requestReset(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memproses");
      setMessage(data.message);
      if (data.devResetToken) {
        setDevToken(data.devResetToken);
        setToken(data.devResetToken);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }

  async function submitNewPassword(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword !== confirmNewPassword) {
      setError("Konfirmasi kata sandi baru tidak cocok");
      return;
    }
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal reset kata sandi");
      setMessage(data.message);
      setDevToken(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-10">
      <Link href="/" className="mb-6 inline-flex w-fit items-center hover:opacity-90">
        <img
          src="/images/marketlayo-logo-navbar.png"
          alt="MarketLayo — Marketplace Barang Bekas Indralaya"
          width={582}
          height={167}
          className="h-10 w-auto object-contain"
        />
      </Link>

      <BrutalCard className="p-6 md:p-7">
        <h1 className="text-2xl font-bold text-[#0F172A]">Reset Kata Sandi</h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Minta token reset kata sandi untuk akun MarketLayo kamu.
        </p>

        {!token ? (
          <form onSubmit={requestReset} className="mt-5 space-y-4">
            <BrutalInput
              id="reset-email"
              type="email"
              label="Email Akun"
              placeholder="nama@unsri.ac.id"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            {error && (
              <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3 text-sm font-semibold text-[#B91C1C]">
                {error}
              </div>
            )}
            <BrutalButton type="submit" fullWidth disabled={loading}>
              {loading ? "Membuat Token..." : "Buat Token Reset →"}
            </BrutalButton>
          </form>
        ) : (
          <form onSubmit={submitNewPassword} className="mt-5 space-y-4">
            {devToken && (
              <div className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-3 text-xs font-semibold text-[#1E3A8A]">
                Mode Lokal (Tanpa SMTP): Token otomatis terisi dari server log (`{devToken.slice(0, 12)}...`).
              </div>
            )}
            <BrutalInput
              id="token"
              label="Token Reset"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              required
            />
            <BrutalInput
              id="newPassword"
              type="password"
              label="Kata Sandi Baru"
              placeholder="Minimal 6 karakter"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
            <BrutalInput
              id="confirmNewPassword"
              type="password"
              label="Konfirmasi Kata Sandi Baru"
              placeholder="Ulangi kata sandi baru"
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              required
            />
            {error && (
              <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3 text-sm font-semibold text-[#B91C1C]">
                {error}
              </div>
            )}
            <BrutalButton type="submit" variant="mint" fullWidth disabled={loading}>
              {loading ? "Menyimpan..." : "Simpan Kata Sandi Baru"}
            </BrutalButton>
          </form>
        )}

        {message && (
          <div className="mt-4 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-3 text-sm font-semibold text-[#047857]">
            {message}
          </div>
        )}

        <p className="mt-5 text-center text-sm">
          <Link href="/login" className="font-semibold text-[#2563EB] hover:underline">
            ← Kembali ke Halaman Masuk
          </Link>
        </p>
      </BrutalCard>
    </div>
  );
}

export default function LupaPasswordPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center font-semibold text-[#64748B]">Memuat...</div>}>
      <ForgotPasswordForm />
    </Suspense>
  );
}
