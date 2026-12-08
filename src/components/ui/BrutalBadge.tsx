import React from "react";

type BadgeTone = "yellow" | "mint" | "orange" | "sky" | "lavender" | "coral" | "concrete" | "white";

const TONES: Record<BadgeTone, string> = {
  yellow: "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]",
  mint: "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]",
  orange: "bg-[#FFF7ED] text-[#C2410C] border-[#FED7AA]",
  sky: "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]",
  lavender: "bg-[#EEF2FF] text-[#4338CA] border-[#C7D2FE]",
  coral: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]",
  concrete: "bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]",
  white: "bg-white text-[#334155] border-[#E2E8F0]",
};

export function BrutalBadge({
  tone = "mint",
  className = "",
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${TONES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
