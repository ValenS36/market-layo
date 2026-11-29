import React from "react";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-14 border-t-[2.5px] border-black bg-black pb-20 text-white md:pb-8">
      <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-4 px-4 py-7 md:flex-row md:items-center md:px-6">
        <div>
          <p className="font-display text-base font-bold text-[#FFD23F]">
            MARKETLAYO — KOMUNITAS INDRALAYA
          </p>
          <p className="mt-1 text-xs text-[#D4D4D8]">
            Transaksi P2P Langsung (COD / QR Penjual, Non-Escrow) • Migrasi terstruktur dari grup
            WA &quot;Market Anak Unsri&quot; &amp; IG &quot;Info Barang Bekas Layo&quot;.
          </p>
        </div>
        <div className="flex flex-wrap gap-4 text-xs font-bold">
          <Link href="/panduan" className="underline hover:text-[#FFD23F]">
            Panduan COD Aman
          </Link>
          <Link href="/sponsor" className="underline hover:text-[#FFD23F]">
            Pasang Sponsor Lokal
          </Link>
          <Link href="/linimasa" className="underline hover:text-[#FFD23F]">
            Linimasa Komunitas
          </Link>
          <Link href="/daftar-penjual" className="underline hover:text-[#FFD23F]">
            Daftar Penjual
          </Link>
        </div>
      </div>
    </footer>
  );
}
