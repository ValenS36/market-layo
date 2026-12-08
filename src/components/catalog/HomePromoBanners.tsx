import React from "react";
import Link from "next/link";
import {
  BadgeCheck,
  BedDouble,
  Bike,
  BookOpen,
  Laptop,
  Lock,
  MapPin,
  Megaphone,
  MessageSquare,
  Package,
  ShieldCheck,
  Shirt,
  Sparkles,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";
import { CATEGORIES_MASTER } from "@/config/master-data";

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  "perabotan-kos": BedDouble,
  "elektronik-gadget": Laptop,
  "buku-kuliah": BookOpen,
  "alat-masak": UtensilsCrossed,
  "pakaian-sepatu": Shirt,
  "kendaraan-sepeda": Bike,
  lainnya: Package,
};

export function TrustValueStrip() {
  const items = [
    {
      Icon: MapPin,
      title: "COD Aman Kampus",
      desc: "Titik temu jelas di area UNSRI & kos",
    },
    {
      Icon: Wallet,
      title: "P2P 0% Komisi",
      desc: "Tunai COD / QRIS langsung ke penjual",
    },
    {
      Icon: Lock,
      title: "Privasi Nomor HP",
      desc: "Negosiasi aman lewat Chat sistem",
    },
    {
      Icon: ShieldCheck,
      title: "Penjual Terverifikasi",
      desc: "Seleksi KTP/KTM privat oleh Admin",
    },
  ];

  return (
    <section
      aria-label="Keunggulan MarketLayo"
      className="grid grid-cols-1 gap-3.5 rounded-2xl border border-[#E2E8F0]/85 bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.03)] sm:grid-cols-2 lg:grid-cols-4 lg:gap-6 lg:px-6 lg:py-4"
    >
      {items.map((item) => {
        const Icon = item.Icon;
        return (
          <div key={item.title} className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold leading-snug text-[#0F172A] sm:text-sm">{item.title}</p>
              <p className="text-[11px] leading-snug text-[#64748B]">{item.desc}</p>
            </div>
          </div>
        );
      })}
    </section>
  );
}

export function CommunityTimelineBanner() {
  return (
    <section
      aria-label="Banner Linimasa Komunitas"
      className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#071129] via-[#122B68] to-[#2563EB] p-6 text-white shadow-[0_14px_34px_-12px_rgba(15,23,42,0.3)] md:p-8"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full bg-[#60A5FA]/20 blur-3xl"
      />

      <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div className="max-w-xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#93C5FD]">
            <MessageSquare className="h-3.5 w-3.5 text-[#60A5FA]" />
            Linimasa Komunitas Indralaya
          </span>
          <h2 className="mt-3 text-xl font-bold leading-snug tracking-tight text-white md:text-2xl">
            Cari Barang Kos Spesifik? Posting Permintaan Dicari di Linimasa
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[#CBD5E1] sm:text-sm">
            Tulis barang yang kamu butuhkan beserta estimasi budgetnya. Penjual terverifikasi di
            sekitar UNSRI bisa langsung menawarkan lewat Chat sistem.
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <Link
              href="/linimasa"
              className="inline-flex min-h-[42px] items-center rounded-full bg-white px-5 py-2 text-xs font-semibold text-[#0F172A] shadow-sm brutal-interactive hover:bg-[#F8FAFC] brutal-press sm:text-sm"
            >
              Jelajah Linimasa →
            </Link>
            <Link
              href="/posting/baru?type=dicari"
              className="inline-flex min-h-[42px] items-center rounded-full border border-white/25 bg-white/10 px-5 py-2 text-xs font-semibold text-white backdrop-blur-xs brutal-interactive hover:bg-white/20 brutal-press sm:text-sm"
            >
              + Buat Postingan Dicari
            </Link>
          </div>
        </div>

        {/* Clean visual chips matching reference right-side card detail */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:w-[340px] lg:grid-cols-1">
          <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-md">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#93C5FD]">
              Contoh Permintaan Dicari
            </p>
            <p className="mt-1 text-xs font-semibold text-white">
              &ldquo;Dicari kipas angin berdiri normal, siap COD Palem Raya&rdquo;
            </p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-md">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#6EE7B7]">
              Terstruktur &amp; Anti-Spam
            </p>
            <p className="mt-1 text-xs font-medium text-[#E2E8F0]">
              Filter area kos &amp; batas 1 produk 1 postingan aktif.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CategoryShowcaseStrip({ activeCategory }: { activeCategory: string }) {
  return (
    <section aria-label="Jelajah per Kategori" className="space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-[#0F172A] md:text-xl">Jelajah per Kategori</h2>
          <p className="text-xs text-[#64748B]">
            Temukan kebutuhan kos dan kuliah anak UNSRI lebih cepat
          </p>
        </div>
        <Link
          href="/?category=semua"
          className="text-xs font-semibold text-[#2563EB] hover:underline"
        >
          Semua Kategori →
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
        {CATEGORIES_MASTER.map((cat) => {
          const Icon = CATEGORY_ICONS[cat.slug] || Package;
          const isActive = activeCategory === cat.slug;
          return (
            <Link
              key={cat.id}
              href={`/?category=${cat.slug}`}
              className={`group flex flex-col items-center justify-center gap-2 rounded-2xl border p-3.5 text-center brutal-interactive hover:-translate-y-0.5 ${
                isActive
                  ? "border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8] shadow-xs"
                  : "border-[#E2E8F0]/85 bg-white text-[#334155] shadow-[0_2px_10px_rgba(15,23,42,0.03)] hover:border-[#BFDBFE] hover:text-[#2563EB]"
              }`}
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${
                  isActive
                    ? "bg-[#2563EB] text-white"
                    : "bg-[#F8FAFC] text-[#2563EB] group-hover:bg-[#EFF6FF]"
                }`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <span className="line-clamp-1 text-xs font-semibold">{cat.name}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export function SellerSpotlightBanner() {
  return (
    <section
      aria-label="Banner Jual Barang Bekas"
      className="relative overflow-hidden rounded-3xl border border-[#C7D2FE] bg-gradient-to-r from-[#EEF2FF] via-[#EFF6FF] to-[#DBEAFE] p-6 text-[#0F172A] shadow-xs md:p-7"
    >
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
        <div className="max-w-xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2563EB] px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-white">
            <BadgeCheck className="h-3.5 w-3.5" />
            Penjual Terverifikasi Indralaya
          </span>
          <h2 className="mt-2.5 text-xl font-bold tracking-tight text-[#0F172A] md:text-2xl">
            Mau Pindahan Kos? Jual Barang Layak Pakai Tanpa Potongan Komisi
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#475569] sm:text-sm">
            Unggah KTP/KTM privat sekali, pasarkan kasur, meja belajar, atau elektronik ke ribuan
            mahasiswa UNSRI secara langsung.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2.5">
          <Link
            href="/daftar-penjual"
            className="inline-flex min-h-[42px] items-center rounded-full bg-[#2563EB] px-5 py-2 text-xs font-semibold text-white shadow-sm brutal-interactive hover:bg-[#1D4ED8] brutal-hover-lift brutal-press sm:text-sm"
          >
            Daftar Penjual Gratis →
          </Link>
          <Link
            href="/barang-saya/tambah"
            className="inline-flex min-h-[42px] items-center rounded-full border border-[#BFDBFE] bg-white px-5 py-2 text-xs font-semibold text-[#0F172A] shadow-xs brutal-interactive hover:bg-[#F8FAFC] brutal-press sm:text-sm"
          >
            + Tambah Barang
          </Link>
        </div>
      </div>
    </section>
  );
}

export function BottomSponsorCtaBanner() {
  return (
    <section
      aria-label="Banner Mitra Sponsor Indralaya"
      className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#060D21] via-[#0F172A] to-[#1E3A8A] p-6 text-white shadow-[0_14px_34px_-12px_rgba(15,23,42,0.35)] md:p-8"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -bottom-12 h-56 w-56 rounded-full bg-[#2563EB]/30 blur-3xl"
      />
      <div className="relative flex flex-col justify-between gap-5 md:flex-row md:items-center">
        <div className="max-w-xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#93C5FD]">
            <Megaphone className="h-3.5 w-3.5 text-[#60A5FA]" />
            Mitra Usaha Lokal • Mulai Rp45.000
          </span>
          <h2 className="mt-2.5 text-xl font-bold tracking-tight text-white md:text-2xl">
            Tampilkan Usaha Laundry, Kuliner, atau Servis Kamu di Hero Beranda MarketLayo
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[#CBD5E1] sm:text-sm">
            Slot rotasi transparan &amp; terintegrasi di Beranda dan Linimasa komunitas UNSRI
            Indralaya.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap gap-3">
          <Link
            href="/sponsor"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#2563EB]/30 brutal-interactive hover:bg-[#3B82F6] brutal-hover-lift brutal-press"
          >
            <Sparkles className="h-4 w-4" />
            Pasang Iklan Sponsor →
          </Link>
          <Link
            href="/panduan"
            className="inline-flex min-h-[44px] items-center rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-xs brutal-interactive hover:bg-white/20 brutal-press"
          >
            Panduan COD Aman
          </Link>
        </div>
      </div>
    </section>
  );
}
