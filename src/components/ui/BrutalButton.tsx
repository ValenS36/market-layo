"use client";

import React from "react";
import { popElement } from "@/lib/motion";

type Variant = "yellow" | "white" | "mint" | "orange" | "sky" | "lavender" | "coral" | "concrete";

const VARIANT_CLASSES: Record<Variant, string> = {
  yellow: "bg-[#2563EB] text-white border-[#2563EB] hover:bg-[#1D4ED8] shadow-sm",
  white: "bg-white text-[#0F172A] border-[#E2E8F0] hover:bg-[#F8FAFC] hover:border-[#CBD5E1] shadow-sm",
  mint: "bg-[#10B981] text-white border-[#10B981] hover:bg-[#059669] shadow-sm",
  orange: "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE] hover:bg-[#DBEAFE]",
  sky: "bg-[#0EA5E9] text-white border-[#0EA5E9] hover:bg-[#0284C7] shadow-sm",
  lavender: "bg-[#4F46E5] text-white border-[#4F46E5] hover:bg-[#4338CA] shadow-sm",
  coral: "bg-[#EF4444] text-white border-[#EF4444] hover:bg-[#DC2626] shadow-sm",
  concrete: "bg-[#F1F5F9] text-[#94A3B8] border-[#E2E8F0] cursor-not-allowed",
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
      ? "min-h-[40px] px-3.5 py-2 text-xs"
      : size === "lg"
      ? "min-h-[48px] px-6 py-3 text-base"
      : "min-h-[44px] px-4.5 py-2.5 text-sm";

  return (
    <button
      disabled={disabled}
      onClick={(e) => {
        if (!disabled) popElement(e.currentTarget);
        onClick?.(e);
      }}
      className={`inline-flex items-center justify-center gap-2 rounded-full border font-semibold tracking-[-0.01em] ${
        disabled ? "" : "brutal-interactive brutal-hover-lift brutal-press cursor-pointer"
      } ${VARIANT_CLASSES[effectiveVariant]} ${sizeClass} ${fullWidth ? "w-full" : ""} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
