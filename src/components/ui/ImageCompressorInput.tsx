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
      <label className="block text-sm font-bold text-black">{label}</label>
      <label
        className={`flex min-h-[48px] cursor-pointer items-center justify-center gap-2 border-2 border-dashed border-black bg-[#FFFDF5] px-4 py-3 text-sm font-bold text-black transition-colors hover:bg-[#FFD23F]/40 ${
          disabled || uploading ? "cursor-not-allowed opacity-60" : ""
        }`}
      >
        {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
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
      <p className="text-xs text-[#52525B]">{helperText}</p>
      {statusText && !errorText && (
        <p className="flex items-center gap-1 text-xs font-semibold text-black bg-[#88D498] border border-black px-2 py-1 inline-flex">
          <CheckCircle2 className="h-3.5 w-3.5" />
          {statusText}
        </p>
      )}
      {errorText && (
        <p className="text-xs font-bold text-black bg-[#FF6B6B] border-2 border-black px-2.5 py-1.5">
          {errorText}
        </p>
      )}
    </div>
  );
}
