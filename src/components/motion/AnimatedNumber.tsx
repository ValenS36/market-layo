"use client";

import React, { useEffect, useRef, useState } from "react";
import { animate } from "animejs";
import { formatRupiah } from "@/lib/format";
import { prefersReducedMotion } from "@/lib/motion";

export function AnimatedNumber({
  value,
  format = "number",
  suffix = "",
  className = "",
}: {
  value: number;
  format?: "number" | "rupiah";
  suffix?: string;
  className?: string;
}) {
  const [displayValue, setDisplayValue] = useState<number>(value);
  const currentRef = useRef<number>(0);

  useEffect(() => {
    if (prefersReducedMotion()) {
      currentRef.current = value;
      setDisplayValue(value);
      return;
    }

    const tracker = { val: currentRef.current };
    const anim = animate(tracker, {
      val: value,
      duration: 460,
      ease: "outExpo",
      onUpdate: () => {
        const rounded = Math.round(tracker.val);
        currentRef.current = rounded;
        setDisplayValue(rounded);
      },
      onComplete: () => {
        currentRef.current = value;
        setDisplayValue(value);
      },
    });

    return () => {
      anim.revert();
    };
  }, [value]);

  const formatted =
    format === "rupiah" ? formatRupiah(displayValue) : displayValue.toLocaleString("id-ID");

  return (
    <span className={className}>
      {formatted}
      {suffix}
    </span>
  );
}
