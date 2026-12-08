"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { BrutalBadge } from "@/components/ui/BrutalBadge";
import { BrutalButton } from "@/components/ui/BrutalButton";
import { BrutalCard } from "@/components/ui/BrutalCard";
import { BrutalInput } from "@/components/ui/BrutalInput";

export interface AdminSponsorRow {
  id: string;
  businessName: string;
  businessType: string;
  packageTier: string;
  placement: string;
  submissionSource: string;
  status: string;
  rotationWeight: number;
  endAt: string | null;
}

export function AdminSponsorClient({ rows }: { rows: AdminSponsorRow[] }) {
  const router = useRouter();
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [packageTier, setPackageTier] = useState<"W1" | "M1" | "M3">("M1");
  const [placement, setPlacement] = useState<"BERANDA" | "LINIMASA" | "KEDUANYA">("KEDUANYA");
  const [targetUrl, setTargetUrl] = useState("/sponsor");
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function addManualWaSponsor(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/admin/sponsors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessName,
          businessType,
          packageTier,
          placement,
          bannerImageUrl: "/images/seed/sponsor-banner.svg",
          targetUrl,
          rotationWeight: 1,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Gagal menyimpan mitra");
        return;
      }
      setBusinessName("");
      setBusinessType("");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function updateAd(adId: string, body: Record<string, unknown>) {
    setErrorMsg(null);
    const res = await fetch(`/api/admin/sponsors/${adId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) {
      setErrorMsg(data.error || "Gagal memperbarui sponsor");
      return;
    }
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <BrutalCard className="border-[#BFDBFE] bg-[#EFF6FF]/60 p-5 md:p-6">
        <h2 className="text-lg font-bold text-[#0F172A]">
          Input Manual Iklan Sponsor (Jalur WA Admin)
        </h2>
        <form onSubmit={addManualWaSponsor} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <BrutalInput
            id="waBizName"
            placeholder="Nama Usaha / Mitra"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            required
          />
          <BrutalInput
            id="waBizType"
            placeholder="Jenis Usaha (cth: Laundry Kos)"
            value={businessType}
            onChange={(e) => setBusinessType(e.target.value)}
            required
          />
          <select
            value={packageTier}
            onChange={(e) => setPackageTier(e.target.value as typeof packageTier)}
            className="min-h-[44px] rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-sm font-semibold text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
          >
            <option value="W1">1 Minggu (Rp 45.000)</option>
            <option value="M1">1 Bulan (Rp 150.000)</option>
            <option value="M3">3 Bulan (Rp 405.000)</option>
          </select>
          <select
            value={placement}
            onChange={(e) => setPlacement(e.target.value as typeof placement)}
            className="min-h-[44px] rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-sm font-semibold text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
          >
            <option value="KEDUANYA">Beranda &amp; Linimasa</option>
            <option value="BERANDA">Beranda Saja</option>
            <option value="LINIMASA">Linimasa Saja</option>
          </select>
          <BrutalInput
            id="waTargetUrl"
            placeholder="Link tujuan (https://wa.me/...)"
            value={targetUrl}
            onChange={(e) => setTargetUrl(e.target.value)}
            required
          />
          <BrutalButton type="submit" variant="yellow" disabled={saving}>
            <Plus className="h-4 w-4" /> {saving ? "Menyimpan..." : "Aktifkan Mitra WA"}
          </BrutalButton>
        </form>
        {errorMsg && (
          <div className="mt-3 rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs font-semibold text-[#B91C1C]">
            {errorMsg}
          </div>
        )}
      </BrutalCard>

      <div className="space-y-3">
        {rows.map((ad) => (
          <BrutalCard key={ad.id} className="p-4">
            <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-base font-bold text-[#0F172A]">{ad.businessName}</span>
                  <BrutalBadge tone={ad.status === "AKTIF" ? "mint" : "concrete"}>
                    {ad.status}
                  </BrutalBadge>
                  <BrutalBadge tone="white">{ad.submissionSource}</BrutalBadge>
                  <BrutalBadge tone="sky">{ad.placement}</BrutalBadge>
                </div>
                <p className="text-xs text-[#64748B]">
                  {ad.businessType} • Paket {ad.packageTier}
                  {ad.endAt
                    ? ` • Sampai ${new Date(ad.endAt).toLocaleDateString("id-ID")}`
                    : ""}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label={`Penempatan ${ad.businessName}`}
                  value={ad.placement}
                  onChange={(e) => updateAd(ad.id, { placement: e.target.value })}
                  className="min-h-[40px] rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs font-semibold text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                >
                  <option value="KEDUANYA">Beranda &amp; Linimasa</option>
                  <option value="BERANDA">Beranda</option>
                  <option value="LINIMASA">Linimasa</option>
                </select>
                <BrutalButton
                  type="button"
                  variant={ad.status === "AKTIF" ? "white" : "mint"}
                  size="sm"
                  onClick={() =>
                    updateAd(ad.id, { status: ad.status === "AKTIF" ? "NONAKTIF" : "AKTIF" })
                  }
                >
                  {ad.status === "AKTIF" ? "Nonaktifkan" : "Aktifkan"}
                </BrutalButton>
              </div>
            </div>
          </BrutalCard>
        ))}
      </div>
    </div>
  );
}
