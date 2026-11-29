"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function ProductGallery({
  title,
  images,
  isSold,
  isPromoted,
}: {
  title: string;
  images: string[];
  isSold: boolean;
  isPromoted: boolean;
}) {
  const safeImages = images.length > 0 ? images : ["/images/seed/kasur.svg"];
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/3] w-full overflow-hidden border-2 md:border-[2.5px] border-black bg-[#F4F1E8] brutal-shadow-sm md:brutal-shadow-md">
        <img
          src={safeImages[activeIndex]}
          alt={`${title} foto ${activeIndex + 1}`}
          className={`h-full w-full object-contain bg-white ${isSold ? "grayscale opacity-75" : ""}`}
        />

        <div className="absolute left-3 top-3 flex gap-1.5">
          <span
            className={`border-2 border-black px-2.5 py-0.5 text-xs font-bold uppercase ${
              isSold ? "bg-[#D4D4D8]" : "bg-[#88D498]"
            }`}
          >
            {isSold ? "TERJUAL" : "TERSEDIA"}
          </span>
          {isPromoted && !isSold && (
            <span className="border-2 border-black bg-[#FFD23F] px-2.5 py-0.5 text-xs font-bold uppercase">
              ★ BOOST
            </span>
          )}
        </div>

        <span className="absolute right-3 top-3 border-2 border-black bg-black px-2.5 py-1 font-mono text-xs font-bold text-white">
          {activeIndex + 1} / {safeImages.length} FOTO
        </span>

        {isSold && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/30">
            <div className="border-[3px] border-black bg-[#D4D4D8] px-5 py-2 font-display text-lg font-bold uppercase brutal-shadow-md">
              SUDAH TERJUAL
            </div>
          </div>
        )}

        {safeImages.length > 1 && (
          <div className="absolute bottom-3 left-3 right-3 flex justify-between">
            <button
              type="button"
              onClick={() =>
                setActiveIndex((prev) => (prev - 1 + safeImages.length) % safeImages.length)
              }
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1 border-2 border-black bg-white px-3 text-xs font-bold brutal-shadow-sm"
            >
              <ChevronLeft className="h-4 w-4" /> Sebelumnya
            </button>
            <button
              type="button"
              onClick={() => setActiveIndex((prev) => (prev + 1) % safeImages.length)}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1 border-2 border-black bg-white px-3 text-xs font-bold brutal-shadow-sm"
            >
              Berikutnya <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {safeImages.length > 1 && (
        <div className="grid grid-cols-5 gap-2">
          {safeImages.map((img, idx) => (
            <button
              key={`${img}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`aspect-square cursor-pointer overflow-hidden border-2 border-black bg-white ${
                activeIndex === idx ? "ring-2 ring-black bg-[#FFD23F] p-0.5" : "opacity-80"
              }`}
            >
              <img src={img} alt={`Thumb ${idx + 1}`} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
