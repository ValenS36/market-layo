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
        className="mb-6 inline-flex w-fit items-center border-2 border-black bg-[#FFD23F] px-3 py-1.5 font-display text-lg font-bold brutal-shadow-sm"
      >
        MARKETLAYO
      </Link>

      <BrutalCard className="p-6">
        <h1 className="font-display text-2xl font-bold">Masuk ke MarketLayo</h1>
        <p className="mt-1 text-sm text-[#52525B]">
          Terbuka untuk mahasiswa UNSRI & warga wilayah Indralaya.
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
            <Link href="/lupa-password" className="text-xs font-bold underline">
              Lupa kata sandi?
            </Link>
          </div>

          {error && (
            <div className="border-2 border-black bg-[#FF6B6B] p-3 text-sm font-bold">{error}</div>
          )}

          <BrutalButton type="submit" fullWidth disabled={loading}>
            {loading ? "Memproses..." : "Masuk Sekarang →"}
          </BrutalButton>
        </form>

        <div className="mt-5 border-t-2 border-black pt-4">
          <p className="text-xs font-bold uppercase text-[#52525B]">Akun Demo Lokal (Sekali Klik):</p>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => fillDemo("raka@unsri.ac.id")}
              className="min-h-[44px] cursor-pointer border-2 border-black bg-[#88D498] px-2 py-1 text-xs font-bold hover:opacity-90"
            >
              Penjual (Raka)
            </button>
            <button
              type="button"
              onClick={() => fillDemo("budi@unsri.ac.id")}
              className="min-h-[44px] cursor-pointer border-2 border-black bg-[#74B9FF] px-2 py-1 text-xs font-bold hover:opacity-90"
            >
              Umum (Budi)
            </button>
            <button
              type="button"
              onClick={() => fillDemo("admin@marketlayo.id")}
              className="min-h-[44px] cursor-pointer border-2 border-black bg-[#C4B5FD] px-2 py-1 text-xs font-bold hover:opacity-90"
            >
              Admin
            </button>
          </div>
        </div>

        <p className="mt-5 text-center text-sm">
          Belum punya akun?{" "}
          <Link href="/register" className="font-bold underline">
            Daftar Masyarakat Umum →
          </Link>
        </p>
      </BrutalCard>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center font-bold">Memuat...</div>}>
      <LoginForm />
    </Suspense>
  );
}
