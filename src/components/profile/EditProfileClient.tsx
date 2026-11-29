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
        className="inline-flex min-h-[44px] items-center gap-2 border-2 border-black bg-white px-3 text-sm font-bold brutal-shadow-sm"
      >
        <ArrowLeft className="h-4 w-4" /> Kembali ke Profil
      </Link>

      <BrutalCard className="p-6">
        <h1 className="font-display text-2xl font-bold">
          {isSeller ? "Edit Profil & QRIS Pribadi Penjual" : "Edit Profil Akun"}
        </h1>
        <p className="mt-1 text-xs text-[#52525B]">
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
            <label className="mb-1.5 block text-sm font-bold">Area Kos Default</label>
            <select
              value={defaultLocationId}
              onChange={(e) => setDefaultLocationId(e.target.value)}
              className="min-h-[44px] w-full border-2 border-black bg-white px-3 text-sm font-bold"
            >
              {LOCATIONS_MASTER.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>

          {isSeller && (
            <div className="space-y-4 border-t-2 border-black pt-4">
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
              <div className="border-2 border-black bg-[#F4F1E8] p-4 space-y-3">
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
                      className="max-h-56 border-2 border-black bg-white object-contain"
                    />
                    <button
                      type="button"
                      onClick={() => setQrisImageUrl("")}
                      className="text-xs font-bold underline"
                    >
                      Hapus QRIS
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {error && (
            <div className="border-2 border-black bg-[#FF6B6B] p-3 text-sm font-bold">{error}</div>
          )}
          {message && (
            <div className="border-2 border-black bg-[#88D498] p-3 text-sm font-bold">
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
