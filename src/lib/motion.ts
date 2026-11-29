"use client";

import { animate, spring } from "animejs";

/**
 * Returns true when the user prefers reduced motion or when running on the server.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Runs a snappy 220ms Neo-Brutalist tactile spring pop on an interactive element.
 */
export function popElement(el: HTMLElement | null) {
  if (!el || prefersReducedMotion()) return;
  animate(el, {
    scale: [0.95, 1],
    duration: 220,
    ease: spring({ bounce: 0.25, duration: 220 }),
  });
}
