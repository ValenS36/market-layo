"use client";

import React, { useEffect, useRef } from "react";
import { animate, createScope, stagger } from "animejs";
import { prefersReducedMotion } from "@/lib/motion";

export function StaggerGrid({
  children,
  className = "",
  animKey,
}: {
  children: React.ReactNode;
  className?: string;
  animKey?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;

    const targets = Array.from(root.children).slice(0, 12) as HTMLElement[];
    if (targets.length === 0) return;

    const scope = createScope({ root: rootRef }).add(() => {
      animate(targets, {
        opacity: [0, 1],
        y: [14, 0],
        duration: 280,
        delay: stagger(32, { start: 10 }),
        ease: "outQuad",
      });
    });

    return () => {
      scope.revert();
    };
  }, [animKey]);

  return (
    <div ref={rootRef} className={className}>
      {children}
    </div>
  );
}
