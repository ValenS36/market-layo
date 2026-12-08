import React from "react";

export function BrutalCard({
  className = "",
  shadow = "md",
  children,
}: {
  className?: string;
  shadow?: "sm" | "md" | "lg" | "none";
  children: React.ReactNode;
}) {
  const shadowClass =
    shadow === "none"
      ? ""
      : shadow === "sm"
      ? "brutal-shadow-sm"
      : shadow === "lg"
      ? "brutal-shadow-lg"
      : "brutal-shadow-sm md:brutal-shadow-md";

  return (
    <div className={`rounded-2xl border border-[#E2E8F0] bg-white ${shadowClass} ${className}`}>
      {children}
    </div>
  );
}
