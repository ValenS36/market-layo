import React from "react";
import Link from "next/link";
import { ShieldAlert, MapPin, Lock, CheckCircle2 } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { BrutalBadge } from "@/components/ui/BrutalBadge";
import { BrutalCard } from "@/components/ui/BrutalCard";
import { BrutalButton } from "@/components/ui/BrutalButton";

export default function PanduanPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-4xl space-y-6">
        <BrutalCard className="bg-[#FFD23F]/30 p-6">
          <BrutalBadge tone="yellow">PANDUAN RESMI KOMUNITAS INDRALAYA</BrutalBadge>
          <h1 className="mt-2 font-display text-2xl font-bold md:text-3xl">
            Panduan COD Aman, Disclaimer P2P &amp; Aturan Anti-Spam
          </h1>
          <p className="mt-1.5 text-sm text-[#111111]">
            Baca panduan singkat ini agar jual-beli barang bekas antar mahasiswa UNSRI &amp; warga
            Indralaya tetap aman, cepat, dan bebas penipuan.
          </p>
        </BrutalCard>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <BrutalCard className="p-5">
            <div className="flex items-center gap-2 font-display text-lg font-bold">
              <MapPin className="h-5 w-5" />
              Titik COD Aman Area Indralaya
            </div>
            <ul className="mt-3 space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  <strong>Gerbang Utama UNSRI Indralaya:</strong> Ramai pada pagi hingga sore hari,
                  mudah dijangkau kendaraan/ojol.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  <strong>Simpang Timbangan / Area Minimarket:</strong> Terang di malam hari dan
                  memiliki kamera pengawas.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  <strong>Area Masjid Al-Anhar / Pos Fakultas:</strong> Aman untuk cek kondisi
                  laptop, HP, atau buku kuliah.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Hindari pertemuan di tempat sepi atau larut malam, serta selalu periksa fungsi
                  barang sebelum menyerahkan uang.
                </span>
              </li>
            </ul>
          </BrutalCard>

          <BrutalCard className="p-5">
            <div className="flex items-center gap-2 font-display text-lg font-bold">
              <ShieldAlert className="h-5 w-5" />
              Disclaimer Non-Escrow &amp; Aturan Anti-Spam
            </div>
            <div className="mt-3 space-y-3 text-sm">
              <p className="border-2 border-black bg-[#F4F1E8] p-3 text-xs">
                <strong>Transaksi P2P Langsung (Non-Escrow):</strong> Pada Versi 1.0, MarketLayo
                tidak menahan dana pembeli maupun menarik komisi transaksi. Pembayaran COD tunai
                atau transfer QRIS pribadi dilakukan langsung antara pembeli dan penjual.
              </p>
              <ul className="space-y-2 text-xs text-[#111111]">
                <li>
                  • <strong>Privasi Nomor HP:</strong> Jangan sembarangan membagikan data pribadi
                  sensitif; gunakan Chat Sistem.
                </li>
                <li>
                  • <strong>Aturan Linimasa:</strong> Dilarang spam postingan berulang untuk produk
                  yang sama (maks. 1 produk 1 postingan DIJUAL aktif).
                </li>
                <li>
                  • <strong>Pelaporan Cepat:</strong> Gunakan tombol <strong>Lapor</strong> di
                  detail barang, linimasa, atau chat bila menemukan penipuan/spam.
                </li>
              </ul>
            </div>
          </BrutalCard>
        </div>

        <BrutalCard className="flex flex-col justify-between gap-4 bg-[#C4B5FD]/40 p-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <Lock className="h-6 w-6 shrink-0" />
            <div>
              <p className="font-display text-base font-bold">
                KTP/KTM Penjual Disimpan Privat &amp; Terproteksi
              </p>
              <p className="text-xs text-[#111111]">
                Hanya pemilik dan Admin yang dapat melihat dokumen identitas penjual, dan dapat
                dihapus permanen pasca verifikasi.
              </p>
            </div>
          </div>
          <Link href="/" className="shrink-0">
            <BrutalButton variant="yellow">Kembali ke Beranda →</BrutalButton>
          </Link>
        </BrutalCard>
      </div>
    </AppShell>
  );
}
