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
    <div className={`border-2 md:border-[2.5px] border-black bg-white ${shadowClass} ${className}`}>
      {children}
    </div>
  );
}
