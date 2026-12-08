import React from "react";
import Link from "next/link";
import { ShieldAlert, MapPin, Lock, CheckCircle2 } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { BrutalCard } from "@/components/ui/BrutalCard";
import { BrutalButton } from "@/components/ui/BrutalButton";

export default function PanduanPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB] p-6 text-white shadow-md md:p-8">
          <span className="inline-flex items-center rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-white">
            Panduan Resmi Komunitas Indralaya
          </span>
          <h1 className="mt-3 text-2xl font-bold leading-tight text-white md:text-3xl">
            Panduan COD Aman, Disclaimer P2P &amp; Aturan Anti-Spam
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-[#CBD5E1]">
            Baca panduan singkat ini agar jual-beli barang bekas antar mahasiswa UNSRI &amp; warga
            Indralaya tetap aman, cepat, dan bebas penipuan.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <BrutalCard className="p-5 md:p-6">
            <div className="flex items-center gap-2 text-lg font-bold text-[#0F172A]">
              <MapPin className="h-5 w-5 text-[#2563EB]" />
              Titik COD Aman Area Indralaya
            </div>
            <ul className="mt-3.5 space-y-2.5 text-sm leading-relaxed text-[#334155]">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                <span>
                  <strong className="text-[#0F172A]">Gerbang Utama UNSRI Indralaya:</strong> Ramai
                  pada pagi hingga sore hari, mudah dijangkau kendaraan/ojol.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                <span>
                  <strong className="text-[#0F172A]">Simpang Timbangan / Area Minimarket:</strong>{" "}
                  Terang di malam hari dan memiliki kamera pengawas.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                <span>
                  <strong className="text-[#0F172A]">Area Masjid Al-Anhar / Pos Fakultas:</strong>{" "}
                  Aman untuk cek kondisi laptop, HP, atau buku kuliah.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                <span>
                  Hindari pertemuan di tempat sepi atau larut malam, serta selalu periksa fungsi
                  barang sebelum menyerahkan uang.
                </span>
              </li>
            </ul>
          </BrutalCard>

          <BrutalCard className="p-5 md:p-6">
            <div className="flex items-center gap-2 text-lg font-bold text-[#0F172A]">
              <ShieldAlert className="h-5 w-5 text-[#2563EB]" />
              Disclaimer Non-Escrow &amp; Aturan Anti-Spam
            </div>
            <div className="mt-3.5 space-y-3 text-sm">
              <p className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-xs leading-relaxed text-[#334155]">
                <strong className="text-[#0F172A]">Transaksi P2P Langsung (Non-Escrow):</strong>{" "}
                Pada Versi 1.0, MarketLayo tidak menahan dana pembeli maupun menarik komisi
                transaksi. Pembayaran COD tunai atau transfer QRIS pribadi dilakukan langsung antara
                pembeli dan penjual.
              </p>
              <ul className="space-y-2 text-xs leading-relaxed text-[#334155]">
                <li>
                  • <strong className="text-[#0F172A]">Privasi Nomor HP:</strong> Jangan
                  sembarangan membagikan data pribadi sensitif; gunakan Chat Sistem.
                </li>
                <li>
                  • <strong className="text-[#0F172A]">Aturan Linimasa:</strong> Dilarang spam
                  postingan berulang untuk produk yang sama (maks. 1 produk 1 postingan Dijual
                  aktif).
                </li>
                <li>
                  • <strong className="text-[#0F172A]">Pelaporan Cepat:</strong> Gunakan tombol{" "}
                  <strong className="text-[#0F172A]">Lapor</strong> di detail barang, linimasa,
                  atau chat bila menemukan penipuan/spam.
                </li>
              </ul>
            </div>
          </BrutalCard>
        </div>

        <BrutalCard className="flex flex-col justify-between gap-4 border-[#BFDBFE] bg-[#EFF6FF]/60 p-5 sm:flex-row sm:items-center md:p-6">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#2563EB] text-white">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-base font-bold text-[#0F172A]">
                KTP/KTM Penjual Disimpan Privat &amp; Terproteksi
              </p>
              <p className="text-xs text-[#475569]">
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
