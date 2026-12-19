"use client";

import { useRef } from "react";

type UseGsapMarqueeOptions = {
  speed?: number;
  direction?: "left" | "right";
  enabled?: boolean;
};

/**
 * Lightweight stub (GSAP marquees removed for low-end performance).
 * Call sites that still import this get a no-op scroll container ref.
 */
export function useGsapMarquee(_options: UseGsapMarqueeOptions = {}) {
  const trackRef = useRef<HTMLDivElement>(null);
  return {
    trackRef,
    pause: () => undefined,
    play: () => undefined,
  };
}
