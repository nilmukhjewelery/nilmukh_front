"use client";

import { useEffect, useRef, useState } from "react";

/** Past this → treat as left page top (announcement can hide). */
const ANNOUNCE_HIDE_Y = 56;
/** At/below this → force header + announcement visible. */
const AT_TOP_Y = 12;
/** Need this much scroll in one direction before show/hide toggles. */
const DIR_DELTA = 56;
/** Ignore scroll while header transform finishes (matches CSS duration). */
const LOCK_MS = 340;

export function useHeaderScroll() {
  const [scrolled, setScrolled] = useState(false);
  const [headerVisible, setHeaderVisible] = useState(true);
  const [headerHeight, setHeaderHeight] = useState(0);

  const lastY = useRef(0);
  const lockedUntil = useRef(0);
  const visibleRef = useRef(true);
  const scrolledRef = useRef(false);

  useEffect(() => {
    const header = document.querySelector("header");
    if (!header) return;

    const updateHeight = () => {
      setHeaderHeight(header.getBoundingClientRect().height);
    };

    updateHeight();
    const resizeObserver = new ResizeObserver(updateHeight);
    resizeObserver.observe(header);
    window.addEventListener("resize", updateHeight);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateHeight);
    };
  }, []);

  // Re-measure after announcement / visibility layout settles
  useEffect(() => {
    const header = document.querySelector("header");
    if (!header) return;
    const id = window.setTimeout(() => {
      setHeaderHeight(header.getBoundingClientRect().height);
    }, LOCK_MS);
    return () => window.clearTimeout(id);
  }, [scrolled, headerVisible]);

  useEffect(() => {
    lastY.current = window.scrollY;

    const setVisible = (next: boolean) => {
      if (visibleRef.current === next) return;
      visibleRef.current = next;
      setHeaderVisible(next);
      lockedUntil.current = Date.now() + LOCK_MS;
    };

    const setScrolledState = (next: boolean) => {
      if (scrolledRef.current === next) return;
      scrolledRef.current = next;
      setScrolled(next);
    };

    const onScroll = () => {
      const y = Math.max(0, window.scrollY);
      const now = Date.now();

      // Announcement: hysteresis so it does not flash near the top
      if (scrolledRef.current) {
        if (y <= AT_TOP_Y) setScrolledState(false);
      } else if (y >= ANNOUNCE_HIDE_Y) {
        setScrolledState(true);
      }

      if (now < lockedUntil.current) {
        lastY.current = y;
        return;
      }

      if (y <= AT_TOP_Y) {
        setVisible(true);
        lastY.current = y;
        return;
      }

      const delta = y - lastY.current;
      // Accumulate small moves — do not reset lastY (prevents blink on tiny scroll)
      if (Math.abs(delta) < DIR_DELTA) return;

      if (delta > 0) setVisible(false);
      else setVisible(true);

      lastY.current = y;
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const stickyTop = headerVisible ? headerHeight : 0;

  return { scrolled, headerVisible, headerHeight, stickyTop };
}
