"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import { BrutalButton } from "@/components/ui/BrutalButton";
import { BrutalCard } from "@/components/ui/BrutalCard";
import { BrutalInput } from "@/components/ui/BrutalInput";
import { ImageCompressorInput } from "@/components/ui/ImageCompressorInput";

interface PackageOption {
  tier: "W1" | "M1" | "M3" | "ONE_TIME";
  label: string;
  price: number;
  note?: string;
}

export function ServiceCheckoutForm({
  serviceKind,
  title,
  subtitle,
  platformQrisUrl,
  packages,
  productId,
}: {
  serviceKind: "BOOST" | "LENCANA" | "IKLAN_SPONSOR";
  title: string;
  subtitle: string;
  platformQrisUrl: string;
  packages: PackageOption[];
  productId?: string;
}) {
  const router = useRouter();
  const [selectedTier, setSelectedTier] = useState(packages[0].tier);
  const [proofPath, setProofPath] = useState("");

  // Sponsor-specific fields
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [placement, setPlacement] = useState<"BERANDA" | "LINIMASA" | "KEDUANYA">("KEDUANYA");
  const [bannerImageUrl, setBannerImageUrl] = useState("");
  const [targetUrl, setTargetUrl] = useState("https://wa.me/6281234567890");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const selectedPkg = packages.find((p) => p.tier === selectedTier) || packages[0];

  async function submitCheckout(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const endpoint =
        serviceKind === "BOOST"
          ? "/api/monetization/boost"
          : serviceKind === "LENCANA"
          ? "/api/monetization/badge"
          : "/api/monetization/sponsor";

      const body =
        serviceKind === "BOOST"
          ? { productId, packageTier: selectedTier, proofStoragePath: proofPath }
          : serviceKind === "LENCANA"
          ? { proofStoragePath: proofPath }
          : {
              businessName,
              businessType,
              packageTier: selectedTier,
              placement,
              bannerImageUrl,
              targetUrl,
              proofStoragePath: proofPath,
            };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mengirim pengajuan");
      setDone(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <BrutalCard className="mx-auto max-w-xl space-y-4 p-6">
        <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-4">
          <div className="flex items-center gap-2 text-lg font-bold text-[#047857]">
            <CheckCircle2 className="h-5 w-5" /> Pengajuan &amp; Bukti Bayar Diterima!
          </div>
          <p className="mt-1.5 text-sm text-[#065F46]">
            Pembayaran sebesar <strong>{formatRupiah(selectedPkg.price)}</strong> sedang menunggu
            verifikasi mutasi Admin. Layanan otomatis aktif segera setelah disetujui.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/transaksi-jasa">
            <BrutalButton variant="yellow">Pantau Status di Riwayat Jasa →</BrutalButton>
          </Link>
          <Link href="/profil">
            <BrutalButton variant="white">Kembali ke Profil</BrutalButton>
          </Link>
        </div>
      </BrutalCard>
    );
  }

  return (
    <BrutalCard className="mx-auto max-w-2xl p-6 md:p-7">
      <h1 className="text-2xl font-bold text-[#0F172A]">{title}</h1>
      <p className="mt-1 text-sm text-[#64748B]">{subtitle}</p>

      <form onSubmit={submitCheckout} className="mt-5 space-y-5">
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-[#475569]">
            Pilih Paket (Opsi 1)
          </label>
          <div className={`grid gap-3 ${packages.length > 1 ? "sm:grid-cols-3" : "grid-cols-1"}`}>
            {packages.map((pkg) => (
              <button
                key={pkg.tier}
                type="button"
                onClick={() => setSelectedTier(pkg.tier)}
                className={`flex min-h-[80px] cursor-pointer flex-col items-start justify-between rounded-xl border p-3.5 text-left transition-all ${
                  selectedTier === pkg.tier
                    ? "border-[#2563EB] bg-[#EFF6FF] ring-2 ring-[#2563EB]/20 shadow-xs"
                    : "border-[#E2E8F0] bg-white hover:bg-[#F8FAFC]"
                }`}
              >
                <span className="text-xs font-semibold uppercase text-[#475569]">{pkg.label}</span>
                <span className="font-mono text-lg font-bold text-[#0F172A]">
                  {formatRupiah(pkg.price)}
                </span>
                {pkg.note && <span className="text-[11px] text-[#64748B]">{pkg.note}</span>}
              </button>
            ))}
          </div>
        </div>

        {serviceKind === "IKLAN_SPONSOR" && (
          <div className="space-y-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <BrutalInput
              id="bizName"
              label="Nama Usaha / Mitra"
              placeholder="Contoh: Laundry Express Timbangan"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              required
            />
            <BrutalInput
              id="bizType"
              label="Jenis Usaha"
              placeholder="Contoh: Jasa Laundry Kos / Percetakan / Kuliner"
              value={businessType}
              onChange={(e) => setBusinessType(e.target.value)}
              required
            />
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-[#334155]">
                Penempatan Slot Rotasi (Tanpa Tambahan Biaya)
              </label>
              <select
                value={placement}
                onChange={(e) => setPlacement(e.target.value as typeof placement)}
                className="min-h-[44px] w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-sm font-semibold text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
              >
                <option value="KEDUANYA">Beranda &amp; Linimasa Komunitas</option>
                <option value="BERANDA">Banner Beranda Saja</option>
                <option value="LINIMASA">Sisipan Feed Linimasa Saja</option>
              </select>
            </div>
            <ImageCompressorInput
              scope="banner"
              label="Unggah Banner Iklan Sponsor"
              helperText="Rekomendasi rasio lebar horizontal (cth: 1080x240)."
              onUploaded={({ url }) => setBannerImageUrl(url)}
            />
            <BrutalInput
              id="targetUrl"
              label="Tautan WhatsApp / Instagram / Website Usaha"
              placeholder="https://wa.me/628..."
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              required
            />
          </div>
        )}

        {/* QR Platform + Private Proof Upload */}
        <div className="space-y-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <img
              src={platformQrisUrl}
              alt="QRIS Statis Platform MarketLayo"
              className="h-52 w-48 shrink-0 rounded-xl border border-[#E2E8F0] bg-white object-contain p-2 shadow-xs"
            />
            <div className="space-y-2 text-xs">
              <p className="text-base font-bold text-[#0F172A]">
                Scan QR Platform MarketLayo — {formatRupiah(selectedPkg.price)}
              </p>
              <p className="leading-relaxed text-[#475569]">
                Transfer tepat sesuai nominal paket yang dipilih melalui M-Banking / DANA / GoPay /
                OVO / ShopeePay, lalu unggah screenshot bukti bayar di bawah ini.
              </p>
              <p className="rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-1.5 font-semibold text-[#1D4ED8]">
                Bukti bayar disimpan privat dan hanya diperiksa oleh Admin.
              </p>
            </div>
          </div>

          <ImageCompressorInput
            scope="payment-proof"
            label="Unggah Bukti Pembayaran QR (Wajib)"
            onUploaded={({ relativePath }) => setProofPath(relativePath)}
          />
          {proofPath && (
            <p className="font-mono text-xs font-semibold text-[#047857]">
              ✓ Bukti terunggah privat
            </p>
          )}
        </div>

        {error && (
          <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3 text-sm font-semibold text-[#B91C1C]">
            {error}
          </div>
        )}

        <BrutalButton
          type="submit"
          variant="yellow"
          fullWidth
          size="lg"
          disabled={
            submitting || !proofPath || (serviceKind === "IKLAN_SPONSOR" && !bannerImageUrl)
          }
        >
          {submitting
            ? "Mengirim Pengajuan..."
            : `Kirim Bukti & Ajukan (${formatRupiah(selectedPkg.price)}) →`}
        </BrutalButton>
      </form>
    </BrutalCard>
  );
}
