import React from "react";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-[#1E293B] bg-[#0F172A] pb-20 text-white md:pb-10">
      <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-4 px-4 py-8 md:flex-row md:items-center md:px-6">
        <div className="flex items-start gap-3.5">
          <Link href="/" aria-label="MarketLayo — Beranda" className="shrink-0">
            <img
              src="/images/marketlayo-icon.png"
              alt="Logo MarketLayo"
              width={40}
              height={40}
              className="h-10 w-10 rounded-xl object-contain shadow-sm"
            />
          </Link>
          <div>
            <p className="text-base font-bold tracking-tight text-white">
              Market<span className="text-[#FFB000]">Layo</span>{" "}
              <span className="font-semibold text-[#60A5FA]">— Komunitas Indralaya</span>
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">
              Transaksi P2P Langsung (COD / QR Penjual, Non-Escrow) • Migrasi terstruktur dari grup
              WA &quot;Market Anak Unsri&quot; &amp; IG &quot;Info Barang Bekas Layo&quot;.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-5 text-xs font-semibold text-[#CBD5E1]">
          <Link href="/panduan" className="transition-colors hover:text-white">
            Panduan COD Aman
          </Link>
          <Link href="/sponsor" className="transition-colors hover:text-white">
            Pasang Sponsor Lokal
          </Link>
          <Link href="/linimasa" className="transition-colors hover:text-white">
            Linimasa Komunitas
          </Link>
          <Link href="/daftar-penjual" className="transition-colors hover:text-white">
            Daftar Penjual
          </Link>
        </div>
      </div>
    </footer>
  );
}
