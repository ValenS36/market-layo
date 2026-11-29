"use client";

import React from "react";
import { popElement } from "@/lib/motion";

type Variant = "yellow" | "white" | "mint" | "orange" | "sky" | "lavender" | "coral" | "concrete";

const VARIANT_CLASSES: Record<Variant, string> = {
  yellow: "bg-[#FFD23F] text-black hover:bg-[#f7c82c]",
  white: "bg-white text-black hover:bg-[#F4F1E8]",
  mint: "bg-[#88D498] text-black hover:bg-[#77c988]",
  orange: "bg-[#FFA552] text-black hover:bg-[#f5973d]",
  sky: "bg-[#74B9FF] text-black hover:bg-[#5caaf7]",
  lavender: "bg-[#C4B5FD] text-black hover:bg-[#b4a1fc]",
  coral: "bg-[#FF6B6B] text-black hover:bg-[#f55656]",
  concrete: "bg-[#D4D4D8] text-[#52525B] cursor-not-allowed",
};

interface BrutalButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  fullWidth?: boolean;
  size?: "sm" | "md" | "lg";
}

export function BrutalButton({
  variant = "yellow",
  fullWidth = false,
  size = "md",
  className = "",
  children,
  disabled,
  onClick,
  ...props
}: BrutalButtonProps) {
  const effectiveVariant = disabled ? "concrete" : variant;
  const sizeClass =
    size === "sm"
      ? "min-h-[44px] px-3 py-2 text-xs"
      : size === "lg"
      ? "min-h-[48px] px-6 py-3 text-base"
      : "min-h-[44px] px-4 py-2.5 text-sm";

  return (
    <button
      disabled={disabled}
      onClick={(e) => {
        if (!disabled) popElement(e.currentTarget);
        onClick?.(e);
      }}
      className={`inline-flex items-center justify-center gap-2 border-2 md:border-[2.5px] border-black font-bold font-display ${
        disabled ? "" : "brutal-shadow-sm md:brutal-shadow-md brutal-interactive brutal-hover-lift brutal-press cursor-pointer"
      } ${VARIANT_CLASSES[effectiveVariant]} ${sizeClass} ${fullWidth ? "w-full" : ""} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
