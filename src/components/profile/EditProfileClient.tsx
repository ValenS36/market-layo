"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { LOCATIONS_MASTER } from "@/config/master-data";
import { BrutalButton } from "@/components/ui/BrutalButton";
import { BrutalCard } from "@/components/ui/BrutalCard";
import { BrutalInput } from "@/components/ui/BrutalInput";
import { ImageCompressorInput } from "@/components/ui/ImageCompressorInput";

export function EditProfileClient({
  isSeller,
  initialData,
}: {
  isSeller: boolean;
  initialData: {
    fullName: string;
    defaultLocationId: string;
    displayName: string;
    codAreaNote: string;
    qrisImageUrl: string;
  };
}) {
  const router = useRouter();
  const [fullName, setFullName] = useState(initialData.fullName);
  const [defaultLocationId, setDefaultLocationId] = useState(initialData.defaultLocationId);
  const [displayName, setDisplayName] = useState(initialData.displayName);
  const [codAreaNote, setCodAreaNote] = useState(initialData.codAreaNote);
  const [qrisImageUrl, setQrisImageUrl] = useState(initialData.qrisImageUrl);

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submitProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const payload = isSeller
        ? { fullName, defaultLocationId, displayName, codAreaNote, qrisImageUrl: qrisImageUrl || null }
        : { fullName, defaultLocationId };

      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan profil");
      setMessage("Profil berhasil disimpan!");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Link
        href="/profil"
        className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#E2E8F0] bg-white px-4 text-sm font-semibold text-[#0F172A] shadow-xs hover:bg-[#F8FAFC]"
      >
        <ArrowLeft className="h-4 w-4" /> Kembali ke Profil
      </Link>

      <BrutalCard className="p-6 md:p-7">
        <h1 className="text-2xl font-bold text-[#0F172A]">
          {isSeller ? "Edit Profil & QRIS Pribadi Penjual" : "Edit Profil Akun"}
        </h1>
        <p className="mt-1 text-xs text-[#64748B]">
          {isSeller
            ? "Perbarui identitas toko dan gambar QRIS pribadi yang muncul pada pop-up P2P pembeli."
            : "Perbarui nama tampilan dan area kos Indralaya kamu."}
        </p>

        <form onSubmit={submitProfile} className="mt-5 space-y-4">
          <BrutalInput
            id="fullName"
            label="Nama Lengkap"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-[#334155]">
              Area Kos Default
            </label>
            <select
              value={defaultLocationId}
              onChange={(e) => setDefaultLocationId(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm font-semibold text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
            >
              {LOCATIONS_MASTER.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>

          {isSeller && (
            <div className="space-y-4 border-t border-[#E2E8F0] pt-4">
              <BrutalInput
                id="displayName"
                label="Nama Toko / Lapak Penjual"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
              />
              <BrutalInput
                id="codAreaNote"
                label="Catatan Titik COD Indralaya"
                value={codAreaNote}
                onChange={(e) => setCodAreaNote(e.target.value)}
                required
              />
              <div className="space-y-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <ImageCompressorInput
                  scope="qris"
                  label="QRIS Pribadi Penjual (Opsional)"
                  helperText="Ditampilkan ke pembeli login pada modal Ajukan Beli (non-escrow)."
                  onUploaded={({ url }) => setQrisImageUrl(url)}
                />
                {qrisImageUrl && (
                  <div className="space-y-2">
                    <img
                      src={qrisImageUrl}
                      alt="Pratinjau QRIS"
                      className="max-h-56 rounded-xl border border-[#E2E8F0] bg-white object-contain p-2"
                    />
                    <button
                      type="button"
                      onClick={() => setQrisImageUrl("")}
                      className="text-xs font-semibold text-[#DC2626] hover:underline"
                    >
                      Hapus QRIS
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3 text-sm font-semibold text-[#B91C1C]">
              {error}
            </div>
          )}
          {message && (
            <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-3 text-sm font-semibold text-[#047857]">
              {message}
            </div>
          )}

          <BrutalButton type="submit" variant="yellow" fullWidth disabled={saving}>
            {saving ? "Menyimpan..." : "Simpan Perubahan →"}
          </BrutalButton>
        </form>
      </BrutalCard>
    </div>
  );
}
