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

  async function addManualWaSponsor(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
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
      if (res.ok) {
        setBusinessName("");
        setBusinessType("");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  async function toggleAdStatus(ad: AdminSponsorRow) {
    const nextStatus = ad.status === "AKTIF" ? "NONAKTIF" : "AKTIF";
    const res = await fetch(`/api/admin/sponsors/${ad.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) router.refresh();
  }

  return (
    <div className="space-y-6">
      <BrutalCard className="bg-[#C4B5FD]/30 p-5">
        <h2 className="font-display text-lg font-bold">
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
            className="min-h-[44px] border-2 border-black bg-white px-3 text-sm font-bold"
          >
            <option value="W1">1 Minggu (Rp 45.000)</option>
            <option value="M1">1 Bulan (Rp 150.000)</option>
            <option value="M3">3 Bulan (Rp 405.000)</option>
          </select>
          <select
            value={placement}
            onChange={(e) => setPlacement(e.target.value as typeof placement)}
            className="min-h-[44px] border-2 border-black bg-white px-3 text-sm font-bold"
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
      </BrutalCard>

      <div className="space-y-3">
        {rows.map((ad) => (
          <BrutalCard key={ad.id} className="p-4">
            <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-base font-bold">{ad.businessName}</span>
                  <BrutalBadge tone={ad.status === "AKTIF" ? "mint" : "concrete"}>
                    {ad.status}
                  </BrutalBadge>
                  <BrutalBadge tone="white">{ad.submissionSource}</BrutalBadge>
                  <BrutalBadge tone="orange">{ad.placement}</BrutalBadge>
                </div>
                <p className="text-xs text-[#52525B]">
                  {ad.businessType} • Paket {ad.packageTier}
                  {ad.endAt
                    ? ` • Sampai ${new Date(ad.endAt).toLocaleDateString("id-ID")}`
                    : ""}
                </p>
              </div>
              <BrutalButton
                type="button"
                variant={ad.status === "AKTIF" ? "concrete" : "mint"}
                size="sm"
                onClick={() => toggleAdStatus(ad)}
              >
                {ad.status === "AKTIF" ? "Nonaktifkan" : "Aktifkan"}
              </BrutalButton>
            </div>
          </BrutalCard>
        ))}
      </div>
    </div>
  );
}
