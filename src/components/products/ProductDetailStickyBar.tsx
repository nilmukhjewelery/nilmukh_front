"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus } from "lucide-react";
import { NilmukhBagIcon as ShoppingBag } from "@/components/shared/NilmukhIcons";
import { useCartAddBurst } from "@/hooks/useCartAddBurst";
import { cn } from "@/lib/utils";
import { PRODUCT_JEWEL_SHAPE_MD } from "@/components/products/productJewelShape";

type ProductDetailStickyBarProps = {
  quantity: number;
  qtyDraft: string;
  maxBoxes: number;
  inStock: boolean;
  selectedBoxQty: number;
  totalPieces: number;
  hasPackOptions: boolean;
  variant?: "fixed" | "inline";
  onQtyDraftChange: (value: string) => void;
  onCommitQty: (raw: string) => void;
  onDecrease: () => void;
  onIncrease: () => void;
  onAddToCart: () => void;
};

export function ProductDetailStickyBar({
  quantity,
  qtyDraft,
  maxBoxes,
  inStock,
  totalPieces,
  variant = "fixed",
  onQtyDraftChange,
  onCommitQty,
  onDecrease,
  onIncrease,
  onAddToCart,
}: ProductDetailStickyBarProps) {
  const { buttonRef, buttonPulseKey, spawnCartBurst, burstPortal, easeOut } =
    useCartAddBurst();
  const isInline = variant === "inline";

  const handleClick = () => {
    if (!inStock) return;
    spawnCartBurst(Math.max(1, totalPieces));
    onAddToCart();
  };

  const controls = (
    <div className="flex flex-nowrap items-center gap-2">
      <div
        className={cn(
          "flex h-11 shrink-0 items-center border border-eyoliz-beige bg-eyoliz-white",
          PRODUCT_JEWEL_SHAPE_MD,
        )}
      >
        <button
          type="button"
          aria-label="Decrease quantity"
          onClick={onDecrease}
          className="flex size-10 items-center justify-center text-eyoliz-black/60 transition-colors hover:text-eyoliz-black"
        >
          <Minus className="size-3.5" strokeWidth={1.5} />
        </button>
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          aria-label="Quantity"
          value={qtyDraft}
          onChange={(e) => onQtyDraftChange(e.target.value.replace(/\D/g, ""))}
          onBlur={() => onCommitQty(qtyDraft)}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
          }}
          className="w-10 min-w-8 bg-transparent text-center text-sm font-semibold text-eyoliz-black outline-none"
        />
        <button
          type="button"
          aria-label="Increase quantity"
          onClick={onIncrease}
          disabled={maxBoxes > 0 && quantity >= maxBoxes}
          className="flex size-10 items-center justify-center text-eyoliz-black/60 transition-colors hover:text-eyoliz-black disabled:opacity-40"
        >
          <Plus className="size-3.5" strokeWidth={1.5} />
        </button>
      </div>

      <div className="relative min-w-0 flex-1 overflow-hidden">
        <AnimatePresence>
          {buttonPulseKey > 0 ? (
            <>
              <motion.span
                key={`ring-a-${buttonPulseKey}`}
                initial={{ scale: 0.96, opacity: 0.65 }}
                animate={{ scale: 1.08, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.05, ease: easeOut }}
                className={cn(
                  "pointer-events-none absolute inset-0 border-2 border-eyoliz-gold",
                  PRODUCT_JEWEL_SHAPE_MD,
                )}
                aria-hidden="true"
              />
              <motion.span
                key={`ring-b-${buttonPulseKey}`}
                initial={{ scale: 0.96, opacity: 0.4 }}
                animate={{ scale: 1.14, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.25, ease: easeOut, delay: 0.08 }}
                className={cn(
                  "pointer-events-none absolute inset-0 border border-eyoliz-pink",
                  PRODUCT_JEWEL_SHAPE_MD,
                )}
                aria-hidden="true"
              />
            </>
          ) : null}
        </AnimatePresence>

        <motion.button
          ref={buttonRef}
          type="button"
          disabled={!inStock}
          onClick={handleClick}
          animate={
            buttonPulseKey > 0
              ? { scale: [1, 1.02, 0.99, 1.01, 1] }
              : { scale: 1 }
          }
          transition={{ duration: 0.85, ease: easeOut }}
          className={cn(
            "relative z-10 inline-flex h-11 w-full max-w-full items-center justify-center gap-2 rounded-none border-0 px-4 text-[11px] font-semibold tracking-[0.14em] uppercase transition-colors duration-300",
            PRODUCT_JEWEL_SHAPE_MD,
            inStock
              ? "bg-eyoliz-black text-eyoliz-white shadow-[0_8px_24px_rgba(22,22,22,0.28)] hover:bg-eyoliz-gold-dark"
              : "cursor-not-allowed bg-eyoliz-black/25 text-eyoliz-white/70",
          )}
        >
          <ShoppingBag className="size-3.5" strokeWidth={1.5} />
          {inStock ? "Add to Cart" : "Out of Stock"}
        </motion.button>
      </div>
    </div>
  );

  if (isInline) {
    return (
      <>
        <div
          className="w-full lg:hidden"
          aria-label="Add to cart"
        >
          {controls}
        </div>
        {burstPortal}
      </>
    );
  }

  return (
    <>
      <div
        className="fixed inset-x-0 bottom-0 z-[100] px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden"
        aria-label="Add to cart"
      >
        <div
          className={cn(
            "mx-auto max-w-md bg-eyoliz-gold/55 p-px drop-shadow-[0_-10px_28px_rgba(17,17,17,0.14)]",
            PRODUCT_JEWEL_SHAPE_MD,
          )}
        >
          <div
            className={cn(
              "bg-eyoliz-white px-2.5 py-2",
              PRODUCT_JEWEL_SHAPE_MD,
            )}
          >
            {controls}
          </div>
        </div>
      </div>
      {burstPortal}
    </>
  );
}
