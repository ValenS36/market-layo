import React from "react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Pasang Iklan Sponsor Lokal Indralaya",
  description:
    "Paket iklan sponsor lokal MarketLayo (1 Minggu Rp45rb, 1 Bulan Rp150rb, 3 Bulan Rp405rb) dengan rotasi merata di Beranda & Linimasa.",
};
import { MessageCircle, FileText, Users, CheckCircle2 } from "lucide-react";
import { SPONSOR_PACKAGES } from "@/config/pricing";
import { formatRupiah } from "@/lib/format";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/layout/AppShell";
import { BrutalBadge } from "@/components/ui/BrutalBadge";
import { BrutalButton } from "@/components/ui/BrutalButton";
import { BrutalCard } from "@/components/ui/BrutalCard";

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
        <BrutalCard className="bg-[#C4B5FD] p-6">
          <div className="flex flex-wrap items-center gap-2">
            <BrutalBadge tone="yellow">MITRA SPONSOR LOKAL INDRALAYA</BrutalBadge>
            <BrutalBadge tone="white">{activeSponsorsCount} MITRA AKTIF SAAT INI</BrutalBadge>
          </div>
          <h1 className="mt-3 font-display text-2xl font-bold md:text-3xl">
            Pasang Iklan Usaha Lokal di Beranda &amp; Linimasa MarketLayo
          </h1>
          <p className="mt-1.5 text-sm text-[#111111]">
            Jangkau ribuan mahasiswa UNSRI dan warga kos Indralaya dengan sistem rotasi slot adil
            (mendukung ≥7 mitra aktif sekaligus) tanpa biaya tersembunyi.
          </p>
        </BrutalCard>

        {/* 3 Opsi 1 Pricing Cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[SPONSOR_PACKAGES.W1, SPONSOR_PACKAGES.M1, SPONSOR_PACKAGES.M3].map((pkg, idx) => (
            <BrutalCard
              key={pkg.tier}
              className={`p-5 ${idx === 1 ? "bg-[#FFD23F]/40" : "bg-white"}`}
            >
              <BrutalBadge tone={idx === 1 ? "yellow" : "mint"}>{pkg.label}</BrutalBadge>
              <p className="mt-3 font-mono text-2xl font-bold md:text-3xl">
                {formatRupiah(pkg.price)}
              </p>
              <ul className="mt-3 space-y-1.5 text-xs text-[#111111]">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Rotasi di Banner Beranda &amp; Linimasa
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Tautan langsung ke WA / IG / Web
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Aktif {pkg.durationDays} hari penuh
                </li>
              </ul>
            </BrutalCard>
          ))}
        </div>

        {/* 2 Submission Paths */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <BrutalCard className="flex flex-col justify-between p-5">
            <div>
              <div className="flex items-center gap-2 font-display text-lg font-bold">
                <MessageCircle className="h-5 w-5" />
                Jalur 1 — Hubungi Admin via WhatsApp
              </div>
              <p className="mt-2 text-sm text-[#52525B]">
                Kirimkan banner dan paket pilihan ke Admin via WA. Admin akan memasukkan iklan
                secara manual ke slot rotasi setelah pembayaran terkonfirmasi.
              </p>
            </div>
            <a href={waHref} target="_blank" rel="noopener noreferrer" className="mt-4 block">
              <BrutalButton variant="mint" fullWidth>
                Hubungi Admin via WhatsApp →
              </BrutalButton>
            </a>
          </BrutalCard>

          <BrutalCard className="flex flex-col justify-between bg-[#FFA552]/25 p-5">
            <div>
              <div className="flex items-center gap-2 font-display text-lg font-bold">
                <FileText className="h-5 w-5" />
                Jalur 2 — Ajukan Lewat Website (Wajib Login)
              </div>
              <p className="mt-2 text-sm text-[#111111]">
                Isi nama usaha, pilih paket &amp; penempatan (Beranda / Linimasa / Keduanya), unggah
                banner, lalu transfer QR platform. Status verifikasi dapat dipantau langsung di
                Riwayat Jasa.
              </p>
            </div>
            <Link
              href={user ? "/sponsor/ajukan" : "/login?next=/sponsor/ajukan"}
              className="mt-4 block"
            >
              <BrutalButton variant="yellow" fullWidth>
                {user ? "Isi Formulir Sponsor Sekarang →" : "Login untuk Ajukan via Website →"}
              </BrutalButton>
            </Link>
          </BrutalCard>
        </div>

        <BrutalCard className="flex items-center gap-3 bg-[#FFFDF5] p-4 text-xs">
          <Users className="h-5 w-5 shrink-0" />
          <span>
            Cocok untuk jasa laundry kos, fotokopi, servis laptop, pindahan kos, kuliner mahasiswa,
            dan pemilik kos di Indralaya.
          </span>
        </BrutalCard>
      </div>
    </AppShell>
  );
}
