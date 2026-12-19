"use client";

import { useEffect, type RefObject } from "react";

const LOCK_THRESHOLD = 8;

/**
 * Locks touch gestures to horizontal scrolling inside a carousel container
 * so vertical swipes still scroll the page.
 */
export function useHorizontalScrollAxisLock(
  scrollRef: RefObject<HTMLDivElement | null>,
  enabled = true,
) {
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || !enabled) return;

    let startX = 0;
    let startY = 0;
    let startScrollLeft = 0;
    let axis: "x" | "y" | null = null;

    const reset = () => {
      axis = null;
    };

    const onTouchStart = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!touch) return;

      startX = touch.clientX;
      startY = touch.clientY;
      startScrollLeft = el.scrollLeft;
      axis = null;
    };

    const onTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!touch) return;

      const deltaX = touch.clientX - startX;
      const deltaY = touch.clientY - startY;

      if (!axis) {
        if (
          Math.abs(deltaX) < LOCK_THRESHOLD &&
          Math.abs(deltaY) < LOCK_THRESHOLD
        ) {
          return;
        }
        axis = Math.abs(deltaX) >= Math.abs(deltaY) ? "x" : "y";
      }

      if (axis !== "x") return;

      const maxScrollLeft = Math.max(0, el.scrollWidth - el.clientWidth);
      const targetScrollLeft = startScrollLeft - deltaX;

      if (targetScrollLeft < 0 && deltaX > 0) return;
      if (targetScrollLeft > maxScrollLeft && deltaX < 0) return;

      event.preventDefault();
      el.scrollLeft = Math.max(0, Math.min(maxScrollLeft, targetScrollLeft));
    };

    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", reset, { passive: true });
    el.addEventListener("touchcancel", reset, { passive: true });

    return () => {
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", reset);
      el.removeEventListener("touchcancel", reset);
    };
  }, [scrollRef, enabled]);
}
