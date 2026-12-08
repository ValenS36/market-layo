"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LOCATIONS_MASTER } from "@/config/master-data";
import { BrutalButton } from "@/components/ui/BrutalButton";
import { BrutalCard } from "@/components/ui/BrutalCard";
import { BrutalInput } from "@/components/ui/BrutalInput";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [defaultLocationId, setDefaultLocationId] = useState(LOCATIONS_MASTER[0].id);
  const [agreeRules, setAgreeRules] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submitRegister(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, password, defaultLocationId, agreeRules }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Pendaftaran gagal");
      }
      router.push("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-10">
      <Link
        href="/"
        className="mb-6 inline-flex w-fit items-center rounded-xl bg-[#2563EB] px-4 py-2 text-lg font-bold tracking-tight text-white shadow-sm hover:bg-[#1D4ED8]"
      >
        MarketLayo
      </Link>

      <BrutalCard className="p-6 md:p-7">
        <h1 className="text-2xl font-bold text-[#0F172A]">Daftar Akun MarketLayo</h1>
        <p className="mt-1 text-sm leading-relaxed text-[#64748B]">
          Langsung bisa membeli, chat penjual, dan posting permintaan Dicari. Untuk berjualan,
          lanjutkan verifikasi KTP/KTM terpisah setelah masuk.
        </p>

        <form onSubmit={submitRegister} className="mt-5 space-y-4">
          <BrutalInput
            id="fullName"
            label="Nama Lengkap"
            placeholder="Contoh: Budi Santoso"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
          <BrutalInput
            id="email"
            type="email"
            label="Email Aktif"
            placeholder="nama@unsri.ac.id / gmail.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <BrutalInput
            id="password"
            type="password"
            label="Kata Sandi"
            placeholder="Minimal 6 karakter"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <div className="space-y-1.5">
            <label htmlFor="loc" className="block text-sm font-semibold text-[#334155]">
              Area Kos / Domisili Indralaya
            </label>
            <select
              id="loc"
              value={defaultLocationId}
              onChange={(e) => setDefaultLocationId(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm font-medium text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
            >
              {LOCATIONS_MASTER.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}
                </option>
              ))}
            </select>
          </div>

          <label className="flex min-h-[44px] cursor-pointer items-start gap-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs text-[#334155]">
            <input
              type="checkbox"
              checked={agreeRules}
              onChange={(e) => setAgreeRules(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#2563EB]"
            />
            <span>
              Saya setuju mematuhi{" "}
              <Link href="/panduan" className="font-semibold text-[#2563EB] hover:underline">
                aturan komunitas, anti-spam &amp; transaksi P2P langsung (non-escrow)
              </Link>{" "}
              MarketLayo Indralaya.
            </span>
          </label>

          {error && (
            <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3 text-sm font-semibold text-[#B91C1C]">
              {error}
            </div>
          )}

          <BrutalButton type="submit" fullWidth disabled={loading}>
            {loading ? "Mendaftarkan..." : "Daftar & Masuk →"}
          </BrutalButton>
        </form>

        <p className="mt-5 text-center text-sm text-[#475569]">
          Sudah punya akun?{" "}
          <Link href="/login" className="font-semibold text-[#2563EB] hover:underline">
            Masuk di sini →
          </Link>
        </p>
      </BrutalCard>
    </div>
  );
}
