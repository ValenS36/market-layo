"use client";

import React, { useState } from "react";
import imageCompression from "browser-image-compression";
import { Upload, CheckCircle2, Loader2 } from "lucide-react";

interface ImageCompressorInputProps {
  scope: "product" | "avatar" | "qris" | "banner" | "seller-identity" | "payment-proof";
  label: string;
  helperText?: string;
  accept?: string;
  multiple?: boolean;
  onUploaded: (result: { relativePath: string; url: string }) => void;
  disabled?: boolean;
}

export function ImageCompressorInput({
  scope,
  label,
  helperText = "Otomatis dikompres di browser (<300 KB, JPEG/PNG/WebP)",
  accept = "image/jpeg,image/png,image/webp",
  multiple = false,
  onUploaded,
  disabled = false,
}: ImageCompressorInputProps) {
  const [uploading, setUploading] = useState(false);
  const [statusText, setStatusText] = useState<string | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);

  async function handleFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setErrorText(null);
    setUploading(true);
    setStatusText("Mengompres & mengunggah...");

    try {
      for (const file of files) {
        const compressed = await imageCompression(file, {
          maxSizeMB: 0.28,
          maxWidthOrHeight: 1280,
          useWebWorker: true,
        });

        const formData = new FormData();
        formData.append("scope", scope);
        formData.append("file", compressed, file.name);

        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Gagal mengunggah gambar");
        }
        onUploaded({ relativePath: data.relativePath, url: data.url });
      }
      setStatusText(`Berhasil diunggah (${files.length} file terkompresi)`);
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : "Gagal memproses foto");
      setStatusText(null);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-semibold text-[#334155]">{label}</label>
      <label
        className={`flex min-h-[52px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-4 py-3 text-sm font-semibold text-[#334155] transition-colors hover:border-[#2563EB] hover:bg-[#EFF6FF]/60 hover:text-[#1D4ED8] ${
          disabled || uploading ? "cursor-not-allowed opacity-60" : ""
        }`}
      >
        {uploading ? <Loader2 className="h-4 w-4 animate-spin text-[#2563EB]" /> : <Upload className="h-4 w-4 text-[#2563EB]" />}
        <span>{uploading ? "Mengompres & Mengunggah..." : "Pilih / Ambil Foto"}</span>
        <input
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled || uploading}
          onChange={handleFiles}
          className="hidden"
        />
      </label>
      <p className="text-xs text-[#64748B]">{helperText}</p>
      {statusText && !errorText && (
        <p className="inline-flex items-center gap-1.5 rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-1 text-xs font-semibold text-[#047857]">
          <CheckCircle2 className="h-3.5 w-3.5" />
          {statusText}
        </p>
      )}
      {errorText && (
        <p className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-1.5 text-xs font-medium text-[#B91C1C]">
          {errorText}
        </p>
      )}
    </div>
  );
}
