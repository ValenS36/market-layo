import React from "react";

type BadgeTone = "yellow" | "mint" | "orange" | "sky" | "lavender" | "coral" | "concrete" | "white";

const TONES: Record<BadgeTone, string> = {
  yellow: "bg-[#FFD23F] text-black",
  mint: "bg-[#88D498] text-black",
  orange: "bg-[#FFA552] text-black",
  sky: "bg-[#74B9FF] text-black",
  lavender: "bg-[#C4B5FD] text-black",
  coral: "bg-[#FF6B6B] text-black",
  concrete: "bg-[#D4D4D8] text-[#111111]",
  white: "bg-white text-black",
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
      className={`inline-flex items-center gap-1 border-2 border-black px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${TONES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
