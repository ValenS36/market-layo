"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { sanitizeRedirectNextUrl } from "@/lib/url-safety";
import { BrutalButton } from "@/components/ui/BrutalButton";
import { BrutalCard } from "@/components/ui/BrutalCard";
import { BrutalInput } from "@/components/ui/BrutalInput";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = sanitizeRedirectNextUrl(searchParams.get("next"));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submitLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Login gagal");
      }
      router.push(nextUrl);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(demoEmail: string) {
    setEmail(demoEmail);
    setPassword("MarketLayo2026!");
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
        <h1 className="text-2xl font-bold text-[#0F172A]">Masuk ke MarketLayo</h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Terbuka untuk mahasiswa UNSRI &amp; warga wilayah Indralaya.
        </p>

        <form onSubmit={submitLogin} className="mt-5 space-y-4">
          <BrutalInput
            id="email"
            type="email"
            label="Email"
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

          <div className="flex justify-end">
            <Link
              href="/lupa-password"
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              Lupa kata sandi?
            </Link>
          </div>

          {error && (
            <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3 text-sm font-semibold text-[#B91C1C]">
              {error}
            </div>
          )}

          <BrutalButton type="submit" fullWidth disabled={loading}>
            {loading ? "Memproses..." : "Masuk Sekarang →"}
          </BrutalButton>
        </form>

        <div className="mt-6 border-t border-[#E2E8F0] pt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
            Akun Demo Lokal (Sekali Klik):
          </p>
          <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => fillDemo("raka@unsri.ac.id")}
              className="min-h-[40px] cursor-pointer rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-1.5 text-xs font-semibold text-[#047857] hover:bg-[#D1FAE5]"
            >
              Penjual (Raka)
            </button>
            <button
              type="button"
              onClick={() => fillDemo("budi@unsri.ac.id")}
              className="min-h-[40px] cursor-pointer rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-1.5 text-xs font-semibold text-[#1D4ED8] hover:bg-[#DBEAFE]"
            >
              Umum (Budi)
            </button>
            <button
              type="button"
              onClick={() => fillDemo("admin@marketlayo.id")}
              className="min-h-[40px] cursor-pointer rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] px-2.5 py-1.5 text-xs font-semibold text-[#4338CA] hover:bg-[#E0E7FF]"
            >
              Admin
            </button>
          </div>
        </div>

        <p className="mt-5 text-center text-sm text-[#475569]">
          Belum punya akun?{" "}
          <Link href="/register" className="font-semibold text-[#2563EB] hover:underline">
            Daftar Masyarakat Umum →
          </Link>
        </p>
      </BrutalCard>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center font-semibold text-[#64748B]">Memuat...</div>}>
      <LoginForm />
    </Suspense>
  );
}
