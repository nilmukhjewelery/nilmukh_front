"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export function useHeaderDropdown() {
  const containerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [panelTop, setPanelTop] = useState(0);
  const [panelRight, setPanelRight] = useState(16);
  const [overlayTop, setOverlayTop] = useState(0);

  const updatePositions = useCallback(() => {
    const rect = containerRef.current?.getBoundingClientRect();
    const headerBottom =
      document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;

    if (rect) {
      setPanelTop(rect.bottom + 8);
      setPanelRight(Math.max(16, window.innerWidth - rect.right));
    }
    setOverlayTop(headerBottom);
  }, []);

  const toggle = () => {
    updatePositions();
    setOpen((current) => !current);
  };

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;

    updatePositions();

    const onResize = () => updatePositions();
    const onScroll = () => updatePositions();

    const onOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      if (containerRef.current?.contains(target)) return;
      if (panelRef.current?.contains(target)) return;

      close();
    };

    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };

    const outsideTimer = window.setTimeout(() => {
      document.addEventListener("mousedown", onOutside, true);
    }, 0);

    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, true);
    document.addEventListener("keydown", onEscape);

    return () => {
      clearTimeout(outsideTimer);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll, true);
      document.removeEventListener("mousedown", onOutside, true);
      document.removeEventListener("keydown", onEscape);
    };
  }, [open, close, updatePositions]);

  return {
    containerRef,
    panelRef,
    open,
    panelTop,
    panelRight,
    overlayTop,
    toggle,
    close,
  };
}

/** @deprecated use useHeaderDropdown */
export const useMobileHeaderDropdown = useHeaderDropdown;
