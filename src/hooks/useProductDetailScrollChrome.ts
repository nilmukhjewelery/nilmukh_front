"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";

const SCROLL_THRESHOLD = 64;
const SAFE_BOTTOM = "env(safe-area-inset-bottom)";
const NAV_BOTTOM = `calc(4.25rem + ${SAFE_BOTTOM})`;

/** Shared PDP mobile fixed ATC visibility for floating chrome. */
let pdpFixedCartBarVisible = false;
const pdpFixedCartBarListeners = new Set<() => void>();

export function setPdpFixedCartBarVisible(visible: boolean) {
  if (pdpFixedCartBarVisible === visible) return;
  pdpFixedCartBarVisible = visible;
  pdpFixedCartBarListeners.forEach((listener) => listener());
}

function subscribePdpFixedCartBar(listener: () => void) {
  pdpFixedCartBarListeners.add(listener);
  return () => {
    pdpFixedCartBarListeners.delete(listener);
  };
}

function getPdpFixedCartBarSnapshot() {
  return pdpFixedCartBarVisible;
}

export function usePdpFixedCartBarVisible() {
  return useSyncExternalStore(
    subscribePdpFixedCartBar,
    getPdpFixedCartBarSnapshot,
    () => false,
  );
}

export function isProductDetailPath(pathname: string) {
  return /^\/products\/[^/]+$/.test(pathname);
}

export function useProductDetailScrollChrome() {
  const pathname = usePathname() ?? "/";
  const isProductDetail = isProductDetailPath(pathname);
  const [isScrolled, setIsScrolled] = useState(false);
  const showFixedCartBar = usePdpFixedCartBarVisible();

  useEffect(() => {
    if (!isProductDetail) {
      setIsScrolled(false);
      setPdpFixedCartBarVisible(false);
      return;
    }

    const onScroll = () => setIsScrolled(window.scrollY > SCROLL_THRESHOLD);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isProductDetail, pathname]);

  const showMobileBottomNav = !isProductDetail;

  return {
    showMobileBottomNav,
    showDesktopPurchaseCard: isProductDetail && isScrolled,
    showFixedCartBar: isProductDetail && showFixedCartBar,
    stickyBottom: showMobileBottomNav ? NAV_BOTTOM : SAFE_BOTTOM,
    pagePadding: isProductDetail
      ? "pb-[calc(7.25rem+env(safe-area-inset-bottom))] lg:pb-8"
      : "pb-[calc(5.5rem+env(safe-area-inset-bottom))]",
  };
}
