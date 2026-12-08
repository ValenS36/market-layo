"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { animate, createScope } from "animejs";
import { prefersReducedMotion, popElement } from "@/lib/motion";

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
  const safeImages = images.length > 0 ? images : ["/images/seed/kasur-1.jpg"];
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const rootRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const hasMounted = useRef(false);

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }
    const img = imgRef.current;
    if (!img || prefersReducedMotion()) return;

    const scope = createScope({ root: rootRef }).add(() => {
      animate(img, {
        x: [direction * 24, 0],
        opacity: [0.45, 1],
        duration: 240,
        ease: "outQuad",
      });
    });

    return () => {
      scope.revert();
    };
  }, [activeIndex, direction]);

  return (
    <div ref={rootRef} className="space-y-3">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#F1F5F9] brutal-shadow-sm">
        <img
          ref={imgRef}
          src={safeImages[activeIndex]}
          alt={`${title} foto ${activeIndex + 1}`}
          className={`h-full w-full object-cover bg-[#F1F5F9] ${isSold ? "grayscale opacity-70" : ""}`}
        />

        <div className="absolute left-3 top-3 flex gap-1.5">
          <span
            className={`rounded-full border px-3 py-0.5 text-xs font-semibold uppercase shadow-xs backdrop-blur-xs ${
              isSold
                ? "border-[#E2E8F0] bg-[#F1F5F9] text-[#475569]"
                : "border-[#A7F3D0] bg-[#ECFDF5]/95 text-[#047857]"
            }`}
          >
            {isSold ? "Terjual" : "Tersedia"}
          </span>
          {isPromoted && !isSold && (
            <span className="rounded-full border border-[#BFDBFE] bg-[#EFF6FF]/95 px-3 py-0.5 text-xs font-semibold uppercase text-[#1D4ED8] shadow-xs backdrop-blur-xs">
              ★ Boost
            </span>
          )}
        </div>

        <span className="absolute right-3 top-3 rounded-full bg-white/90 px-3 py-1 font-mono text-xs font-bold text-[#0F172A] shadow-xs backdrop-blur-xs">
          {activeIndex + 1} / {safeImages.length} Foto
        </span>

        {isSold && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#0F172A]/25 backdrop-blur-[1px]">
            <div className="rounded-full bg-[#0F172A]/85 px-5 py-2 text-sm font-semibold uppercase tracking-wide text-white shadow-md">
              Sudah Terjual
            </div>
          </div>
        )}

        {safeImages.length > 1 && (
          <div className="absolute bottom-3 left-3 right-3 flex justify-between">
            <button
              type="button"
              onClick={(e) => {
                popElement(e.currentTarget);
                setDirection(-1);
                setActiveIndex((prev) => (prev - 1 + safeImages.length) % safeImages.length);
              }}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1 rounded-full bg-white/95 px-3.5 text-xs font-semibold text-[#0F172A] shadow-sm backdrop-blur-xs brutal-interactive hover:bg-white brutal-press"
            >
              <ChevronLeft className="h-4 w-4" /> Sebelumnya
            </button>
            <button
              type="button"
              onClick={(e) => {
                popElement(e.currentTarget);
                setDirection(1);
                setActiveIndex((prev) => (prev + 1) % safeImages.length);
              }}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1 rounded-full bg-white/95 px-3.5 text-xs font-semibold text-[#0F172A] shadow-sm backdrop-blur-xs brutal-interactive hover:bg-white brutal-press"
            >
              Berikutnya <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {safeImages.length > 1 && (
        <div className="grid grid-cols-5 gap-2.5">
          {safeImages.map((img, idx) => (
            <button
              key={`${img}-${idx}`}
              type="button"
              onClick={(e) => {
                popElement(e.currentTarget);
                setDirection(idx >= activeIndex ? 1 : -1);
                setActiveIndex(idx);
              }}
              className={`aspect-square cursor-pointer overflow-hidden rounded-xl border bg-white brutal-interactive ${
                activeIndex === idx
                  ? "border-[#2563EB] ring-2 ring-[#2563EB] ring-offset-1"
                  : "border-[#E2E8F0] opacity-75 hover:opacity-100"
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
