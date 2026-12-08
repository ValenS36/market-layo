"use client";

import React, { useEffect, useRef } from "react";
import { animate, createScope, spring } from "animejs";
import { prefersReducedMotion } from "@/lib/motion";

export function AnimatedModal({
  open,
  onClose,
  variant = "center",
  overlayClassName = "",
  containerClassName = "",
  children,
}: {
  open: boolean;
  onClose: () => void;
  variant?: "center" | "sheet";
  overlayClassName?: string;
  containerClassName?: string;
  children: React.ReactNode;
}) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || prefersReducedMotion()) return;
    const overlay = overlayRef.current;
    const panel = panelRef.current;
    if (!overlay || !panel) return;

    const scope = createScope({ root: overlayRef }).add(() => {
      animate(overlay, {
        opacity: [0, 1],
        duration: 160,
        ease: "outQuad",
      });

      if (variant === "sheet") {
        animate(panel, {
          y: [36, 0],
          opacity: [0.3, 1],
          duration: 260,
          ease: spring({ bounce: 0.16, duration: 260 }),
        });
      } else {
        animate(panel, {
          y: [16, 0],
          scale: [0.96, 1],
          opacity: [0.2, 1],
          duration: 250,
          ease: spring({ bounce: 0.22, duration: 250 }),
        });
      }
    });

    return () => {
      scope.revert();
    };
  }, [open, variant]);

  if (!open) return null;

  return (
    <div
      ref={overlayRef}
      onClick={(e) => {
        if (e.target === overlayRef.current) onClose();
      }}
      className={`fixed inset-0 z-50 flex justify-center bg-slate-900/45 backdrop-blur-xs ${
        variant === "sheet" ? "items-end md:items-center md:p-4" : "items-center p-4"
      } ${overlayClassName}`}
    >
      <div ref={panelRef} className={containerClassName}>
        {children}
      </div>
    </div>
  );
}
