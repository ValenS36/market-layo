import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircle, FileText, Users, CheckCircle2 } from "lucide-react";
import { SPONSOR_PACKAGES } from "@/config/pricing";
import { formatRupiah } from "@/lib/format";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/layout/AppShell";
import { BrutalBadge } from "@/components/ui/BrutalBadge";
import { BrutalButton } from "@/components/ui/BrutalButton";
import { BrutalCard } from "@/components/ui/BrutalCard";

export const metadata: Metadata = {
  title: "Pasang Iklan Sponsor Lokal Indralaya",
  description:
    "Paket iklan sponsor lokal MarketLayo (1 Minggu Rp45rb, 1 Bulan Rp150rb, 3 Bulan Rp405rb) dengan rotasi merata di Beranda & Linimasa.",
};

export const dynamic = "force-dynamic";

export default async function SponsorInfoPage() {
  const [user, activeSponsorsCount] = await Promise.all([
    getCurrentUser(),
    prisma.sponsorAd.count({ where: { status: "AKTIF" } }),
  ]);

  const adminWa = process.env.ADMIN_WHATSAPP_NUMBER || "6281234567890";
  const waHref = `https://wa.me/${adminWa}?text=${encodeURIComponent(
    "Halo Admin MarketLayo, saya tertarik pasang Iklan Sponsor Lokal Indralaya."
  )}`;

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB] p-6 text-white shadow-md md:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-white">
              Mitra Sponsor Lokal Indralaya
            </span>
            <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#DBEAFE]">
              {activeSponsorsCount} Mitra Aktif Saat Ini
            </span>
          </div>
          <h1 className="mt-3 text-2xl font-bold leading-tight text-white md:text-3xl">
            Pasang Iklan Usaha Lokal di Beranda &amp; Linimasa MarketLayo
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[#CBD5E1]">
            Jangkau ribuan mahasiswa UNSRI dan warga kos Indralaya dengan sistem rotasi slot adil
            (mendukung ≥7 mitra aktif sekaligus) tanpa biaya tersembunyi.
          </p>
        </div>

        {/* 3 Opsi 1 Pricing Cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[SPONSOR_PACKAGES.W1, SPONSOR_PACKAGES.M1, SPONSOR_PACKAGES.M3].map((pkg, idx) => (
            <BrutalCard
              key={pkg.tier}
              className={`p-5 ${
                idx === 1 ? "border-[#2563EB] bg-[#EFF6FF]/60 ring-1 ring-[#2563EB]" : "bg-white"
              }`}
            >
              <BrutalBadge tone={idx === 1 ? "sky" : "mint"}>{pkg.label}</BrutalBadge>
              <p className="mt-3 font-mono text-2xl font-bold text-[#0F172A] md:text-3xl">
                {formatRupiah(pkg.price)}
              </p>
              <ul className="mt-3.5 space-y-2 text-xs text-[#334155]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#2563EB]" /> Rotasi di Banner Beranda &amp; Linimasa
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#2563EB]" /> Tautan langsung ke WA / IG / Web
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#2563EB]" /> Aktif {pkg.durationDays} hari penuh
                </li>
              </ul>
            </BrutalCard>
          ))}
        </div>

        {/* 2 Submission Paths */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <BrutalCard className="flex flex-col justify-between p-5 md:p-6">
            <div>
              <div className="flex items-center gap-2 text-lg font-bold text-[#0F172A]">
                <MessageCircle className="h-5 w-5 text-[#10B981]" />
                Jalur 1 — Hubungi Admin via WhatsApp
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                Kirimkan banner dan paket pilihan ke Admin via WA. Admin akan memasukkan iklan
                secara manual ke slot rotasi setelah pembayaran terkonfirmasi.
              </p>
            </div>
            <a href={waHref} target="_blank" rel="noopener noreferrer" className="mt-5 block">
              <BrutalButton variant="mint" fullWidth>
                Hubungi Admin via WhatsApp →
              </BrutalButton>
            </a>
          </BrutalCard>

          <BrutalCard className="flex flex-col justify-between border-[#BFDBFE] bg-[#EFF6FF]/60 p-5 md:p-6">
            <div>
              <div className="flex items-center gap-2 text-lg font-bold text-[#0F172A]">
                <FileText className="h-5 w-5 text-[#2563EB]" />
                Jalur 2 — Ajukan Lewat Website (Wajib Login)
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#334155]">
                Isi nama usaha, pilih paket &amp; penempatan (Beranda / Linimasa / Keduanya), unggah
                banner, lalu transfer QR platform. Status verifikasi dapat dipantau langsung di
                Riwayat Jasa.
              </p>
            </div>
            <Link
              href={user ? "/sponsor/ajukan" : "/login?next=/sponsor/ajukan"}
              className="mt-5 block"
            >
              <BrutalButton variant="yellow" fullWidth>
                {user ? "Isi Formulir Sponsor Sekarang →" : "Login untuk Ajukan via Website →"}
              </BrutalButton>
            </Link>
          </BrutalCard>
        </div>

        <BrutalCard className="flex items-center gap-3 bg-white p-4 text-xs text-[#475569]">
          <Users className="h-5 w-5 shrink-0 text-[#2563EB]" />
          <span>
            Cocok untuk jasa laundry kos, fotokopi, servis laptop, pindahan kos, kuliner mahasiswa,
            dan pemilik kos di Indralaya.
          </span>
        </BrutalCard>
      </div>
    </AppShell>
  );
}
