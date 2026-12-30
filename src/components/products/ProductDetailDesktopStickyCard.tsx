"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import { useCartAddBurst } from "@/hooks/useCartAddBurst";
import { useProductDetailScrollChrome } from "@/hooks/useProductDetailScrollChrome";
import { formatPrice } from "@/lib/formatPrice";
import {
  resolveProductImageSrc,
  type ProductImageSource,
} from "@/lib/productImage";
import { cn } from "@/lib/utils";
import {
  PRODUCT_JEWEL_SHAPE_MD,
  PRODUCT_JEWEL_SHAPE_SM,
} from "@/components/products/productJewelShape";

type ProductDetailDesktopStickyCardProps = {
  name: string;
  categoryLabel: string;
  price: number;
  image: ProductImageSource;
  inStock: boolean;
  quantity: number;
  selectedBoxQty: number;
  totalPieces: number;
  hasPackOptions: boolean;
  onAddToCart: () => void;
};

export function ProductDetailDesktopStickyCard({
  name,
  categoryLabel,
  price,
  image,
  inStock,
  quantity,
  totalPieces,
  onAddToCart,
}: ProductDetailDesktopStickyCardProps) {
  const { showDesktopPurchaseCard } = useProductDetailScrollChrome();
  const { buttonRef, buttonPulseKey, spawnCartBurst, burstPortal, easeOut } = useCartAddBurst();
  const imageSrc = resolveProductImageSrc(image);

  const handleClick = () => {
    if (!inStock) return;
    spawnCartBurst(totalPieces);
    onAddToCart();
  };

  return (
    <>
      <div
        className={cn(
          "pointer-events-none fixed right-6 bottom-6 z-50 hidden max-w-[min(100%,28rem)] transition-all duration-300 ease-in-out lg:block",
          showDesktopPurchaseCard
            ? "translate-y-0 opacity-100"
            : "translate-y-3 opacity-0",
        )}
        aria-hidden={!showDesktopPurchaseCard}
      >
        <div
          className={cn(
            "pointer-events-auto flex items-center gap-3 rounded-md border border-eyoliz-beige/90 bg-white/95 p-3 shadow-[0_8px_32px_rgba(17,17,17,0.12),0_0_0_1px_rgba(140,104,48,0.18)] backdrop-blur-md",
            !showDesktopPurchaseCard && "pointer-events-none",
          )}
        >
          <div className="relative size-16 shrink-0 overflow-hidden rounded-md border border-eyoliz-beige/60 bg-eyoliz-ivory">
            <Image
              src={imageSrc}
              alt={name}
              fill
              sizes="64px"
              className="object-cover object-center"
            />
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate font-sans text-sm font-semibold leading-tight text-eyoliz-black">
              {name}
            </p>
            <p className="mt-0.5 truncate text-xs text-eyoliz-black/50">{categoryLabel}</p>
            <p className="mt-1 font-sans text-base font-bold leading-none text-eyoliz-black">
              {formatPrice(price)}
            </p>
            <p className="mt-1 text-xs font-medium text-eyoliz-black/55">
              Qty:{" "}
              <span className="font-semibold text-eyoliz-gold-dark">{quantity}</span>
              {/* {hasPackOptions && selectedBoxQty > 0 ? (
                <>
                  <span className="text-eyoliz-black">{quantity}</span>
                  {" × "}
                  <span className="text-eyoliz-black">{selectedBoxQty}</span>
                  {" = "}
                  <span className="font-semibold text-eyoliz-gold-dark">{totalPieces}</span>
                  {" Qty"}
                </>
              ) : (
                <>
                  Qty:{" "}
                  <span className="font-semibold text-eyoliz-gold-dark">{totalPieces}</span>
                </>
              )} */}
            </p>
          </div>

          <div className="relative overflow-hidden">
            <AnimatePresence>
              {buttonPulseKey > 0 ? (
                <>
                  <motion.span
                    key={`ring-a-${buttonPulseKey}`}
                    initial={{ scale: 0.9, opacity: 0.65 }}
                    animate={{ scale: 1.18, opacity: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.05, ease: easeOut }}
                    className={cn(
                      "pointer-events-none absolute inset-0 border-2 border-eyoliz-gold",
                      PRODUCT_JEWEL_SHAPE_SM,
                    )}
                    aria-hidden="true"
                  />
                  <motion.span
                    key={`ring-b-${buttonPulseKey}`}
                    initial={{ scale: 0.9, opacity: 0.4 }}
                    animate={{ scale: 1.3, opacity: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.25, ease: easeOut, delay: 0.08 }}
                    className={cn(
                      "pointer-events-none absolute inset-0 border border-eyoliz-pink",
                      PRODUCT_JEWEL_SHAPE_SM,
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
                  ? { scale: [1, 1.04, 0.98, 1.02, 1] }
                  : { scale: 1 }
              }
              transition={{ duration: 0.85, ease: easeOut }}
              className={cn(
                "relative z-10 inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-none px-5 text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors duration-300",
                PRODUCT_JEWEL_SHAPE_MD,
                inStock
                  ? "bg-eyoliz-black text-eyoliz-white shadow-[0_6px_18px_rgba(22,22,22,0.25)] hover:bg-eyoliz-gold-dark"
                  : "cursor-not-allowed bg-eyoliz-black/25 text-eyoliz-white/70",
              )}
            >
              <ShoppingBag className="size-4" strokeWidth={1.5} />
              {inStock ? "Add to Cart" : "Out of Stock"}
            </motion.button>
          </div>
        </div>
      </div>
      {burstPortal}
    </>
  );
}
