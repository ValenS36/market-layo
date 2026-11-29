"use client";

import React, { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { animate, createScope } from "animejs";
import { prefersReducedMotion } from "@/lib/motion";

export function PageReveal({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;

    const scope = createScope({ root: rootRef }).add(() => {
      animate(root, {
        opacity: [0.35, 1],
        y: [8, 0],
        duration: 210,
        ease: "outQuad",
      });
    });

    return () => {
      scope.revert();
    };
  }, [pathname]);

  return <div ref={rootRef}>{children}</div>;
}
