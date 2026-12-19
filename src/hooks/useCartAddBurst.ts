"use client";

import { createElement, useCallback, useRef, useState, type ReactNode, type RefObject } from "react";
import {
  CART_ADD_BURST_EASE,
  CartAddBurstPortal,
  type CartBurst,
} from "@/components/products/CartAddBurstPortal";

const TOAST_HALF_WIDTH = 84;
const VIEWPORT_EDGE_MARGIN = 12;

export type CartAddBurstApi = {
  buttonRef: RefObject<HTMLButtonElement | null>;
  buttonPulseKey: number;
  spawnCartBurst: (qty?: number) => void;
  burstPortal: ReactNode;
  easeOut: typeof CART_ADD_BURST_EASE;
};

export function useCartAddBurst(): CartAddBurstApi {
  const [cartBursts, setCartBursts] = useState<CartBurst[]>([]);
  const [buttonPulseKey, setButtonPulseKey] = useState(0);
  const burstIdRef = useRef(0);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const removeCartBurst = useCallback((id: number) => {
    setCartBursts((prev) => prev.filter((burst) => burst.id !== id));
  }, []);

  const spawnCartBurst = useCallback((qty = 1) => {
    burstIdRef.current += 1;
    const id = burstIdRef.current;
    const rect = buttonRef.current?.getBoundingClientRect();
    const viewportWidth = typeof window !== "undefined" ? window.innerWidth : 0;
    const addedQty = Number.isFinite(qty) && qty > 0 ? Math.floor(qty) : 1;

    let x = rect ? rect.left + rect.width / 2 : viewportWidth / 2;
    if (viewportWidth > 0) {
      x = Math.min(
        Math.max(x, VIEWPORT_EDGE_MARGIN + TOAST_HALF_WIDTH),
        viewportWidth - VIEWPORT_EDGE_MARGIN - TOAST_HALF_WIDTH,
      );
    }

    const y = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
    const maxDrift =
      viewportWidth > 0
        ? Math.min(
            20,
            x - VIEWPORT_EDGE_MARGIN - TOAST_HALF_WIDTH,
            viewportWidth - VIEWPORT_EDGE_MARGIN - TOAST_HALF_WIDTH - x,
          )
        : 0;
    const drift = maxDrift > 6 ? ((id % 5) - 2) * (maxDrift / 2) : 0;

    setCartBursts((prev) => [...prev, { id, x, y, drift, qty: addedQty }]);
    setButtonPulseKey((k) => k + 1);
  }, []);

  const burstPortal = createElement(CartAddBurstPortal, {
    bursts: cartBursts,
    onBurstComplete: removeCartBurst,
  });

  return {
    buttonRef,
    buttonPulseKey,
    spawnCartBurst,
    burstPortal,
    easeOut: CART_ADD_BURST_EASE,
  };
}
