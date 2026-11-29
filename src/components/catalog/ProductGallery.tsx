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
      <div className="relative aspect-[4/3] w-full overflow-hidden border-2 md:border-[2.5px] border-black bg-[#F4F1E8] brutal-shadow-sm md:brutal-shadow-md">
        <img
          ref={imgRef}
          src={safeImages[activeIndex]}
          alt={`${title} foto ${activeIndex + 1}`}
          className={`h-full w-full object-cover bg-[#F4F1E8] ${isSold ? "grayscale opacity-75" : ""}`}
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
              onClick={(e) => {
                popElement(e.currentTarget);
                setDirection(-1);
                setActiveIndex((prev) => (prev - 1 + safeImages.length) % safeImages.length);
              }}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1 border-2 border-black bg-white px-3 text-xs font-bold brutal-shadow-sm brutal-interactive brutal-press"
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
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1 border-2 border-black bg-white px-3 text-xs font-bold brutal-shadow-sm brutal-interactive brutal-press"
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
              onClick={(e) => {
                popElement(e.currentTarget);
                setDirection(idx >= activeIndex ? 1 : -1);
                setActiveIndex(idx);
              }}
              className={`aspect-square cursor-pointer overflow-hidden border-2 border-black bg-white brutal-interactive ${
                activeIndex === idx ? "ring-2 ring-black bg-[#FFD23F] p-0.5" : "opacity-80 hover:opacity-100"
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
