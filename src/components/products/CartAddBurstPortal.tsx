"use client";

import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { PRODUCT_JEWEL_SHAPE_SM } from "@/components/products/productJewelShape";
import { cn } from "@/lib/utils";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const BURST_DURATION = 1.55;

export type CartBurst = {
  id: number;
  x: number;
  y: number;
  drift: number;
  qty: number;
};

type CartAddBurstPortalProps = {
  bursts: CartBurst[];
  onBurstComplete: (id: number) => void;
};

export function CartAddBurstPortal({
  bursts,
  onBurstComplete,
}: CartAddBurstPortalProps) {
  if (typeof document === "undefined") return null;

  return createPortal(
    <div className="pointer-events-none fixed inset-0 z-[220] overflow-hidden">
      <AnimatePresence>
        {bursts.map((burst) => (
          <motion.div
            key={burst.id}
            style={{ left: burst.x, top: burst.y }}
            initial={{ opacity: 0, scale: 0.4, x: "-50%", y: "-40%" }}
            animate={{
              opacity: [0, 1, 1, 1, 0],
              scale: [0.4, 1.12, 1.04, 1, 0.9],
              x: [
                "-50%",
                `calc(-50% + ${burst.drift * 0.35}px)`,
                `calc(-50% + ${burst.drift}px)`,
              ],
              y: ["-40%", "-70px", "-110px", "-150px", "-175px"],
            }}
            exit={{ opacity: 0, scale: 0.75 }}
            transition={{ duration: BURST_DURATION, ease: EASE_OUT }}
            onAnimationComplete={() => onBurstComplete(burst.id)}
            className="absolute flex max-w-[min(18rem,calc(100%-1.5rem))] flex-col items-center gap-1.5"
            aria-hidden="true"
          >
            <motion.span
              initial={{ rotate: -10 }}
              animate={{ rotate: [-10, 8, -3, 0] }}
              transition={{ duration: BURST_DURATION, ease: EASE_OUT }}
              className={cn(
                "inline-flex items-center gap-1.5 bg-eyoliz-black px-3 py-1.5 text-[11px] font-bold tracking-wide text-eyoliz-cream sm:text-xs",
                PRODUCT_JEWEL_SHAPE_SM,
              )}
            >
              <Sparkles className="size-3.5 text-eyoliz-gold" strokeWidth={2} />
              +{burst.qty} Added
            </motion.span>
            <motion.span
              initial={{ scale: 0.35, opacity: 0.85 }}
              animate={{
                scale: [0.35, 1.3, 2],
                opacity: [0.7, 0.3, 0],
              }}
              transition={{ duration: BURST_DURATION * 0.9, ease: EASE_OUT }}
              className="size-3.5 rounded-full bg-eyoliz-pink"
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>,
    document.body,
  );
}

export { EASE_OUT as CART_ADD_BURST_EASE };
