"use client";

import { usePathname } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { calculateCartBenefits } from "@/lib/cartConstants";
import { formatPrice } from "@/lib/formatPrice";
import { useCart } from "@/provider/CartProvider";
import {
  PRODUCT_JEWEL_SHAPE_MD,
  PRODUCT_JEWEL_SHAPE_SM,
} from "@/components/products/productJewelShape";
import { cn } from "@/lib/utils";

type Props = {
 onCheckout?: () => void;
  checkoutBusy?: boolean;
};

export function CartFloatingCheckoutButton({
  onCheckout,
  checkoutBusy,
}: Props) {
  const pathname = usePathname() ?? "/";
  const {
    totalQuantity,
    subtotal,
    couponDiscount,
    grandTotal,
    checkoutAllowed,
    isMergingGuest,
    isGuestFallback,
    hydrated,
    openCheckoutModal,
  } = useCart();

  if (!hydrated || totalQuantity < 1) return null;

  const benefits = calculateCartBenefits(subtotal, couponDiscount);
  const displayTotal = grandTotal != null ? grandTotal : benefits.grandTotal;
  const isCartPage = pathname.startsWith("/cart");
  const isSyncingCart = isMergingGuest || isGuestFallback;
  const canCheckout = checkoutAllowed && !checkoutBusy && !isSyncingCart;

  const buttonClass = cn(
    "group inline-flex h-9 items-center gap-1.5 bg-eyoliz-black px-3.5 text-[10px] font-semibold tracking-[0.11em] text-eyoliz-white uppercase transition-colors hover:bg-eyoliz-charcoal sm:px-4 sm:text-[11px]",
    PRODUCT_JEWEL_SHAPE_SM,
    (!canCheckout) && "pointer-events-none opacity-50",
  );

  return (
    <div
      className={cn(
        "fixed z-[92] border border-eyoliz-gold/30 bg-eyoliz-white/95 px-2 pb-[max(0.4rem,env(safe-area-inset-bottom,0px))] pt-1.5 shadow-[0_-12px_30px_rgba(17,17,17,0.08)] backdrop-blur-sm lg:hidden",
        "inset-x-2.5",
        isCartPage ? "bottom-2" : "bottom-0",
        PRODUCT_JEWEL_SHAPE_MD,
      )}
    >
      <div className="mx-auto flex w-full max-w-md items-center justify-between gap-2">
        <div
          className={cn(
            "flex min-w-0 items-center gap-1.5 border border-eyoliz-gold/30 bg-eyoliz-champagne/35 px-2 py-1.5",
            PRODUCT_JEWEL_SHAPE_SM,
          )}
        >
          <p className="shrink-0 text-[9px] font-medium tracking-[0.08em] text-eyoliz-black/55 uppercase">
            Total
          </p>
          <p className="truncate font-mono text-sm font-semibold leading-none text-eyoliz-black sm:text-base">
            {formatPrice(displayTotal)}
          </p>
        </div>

        <div className="ml-auto flex items-center gap-2">
          {!checkoutAllowed ? (
            <div
              aria-disabled="true"
              className={cn(
                "inline-flex h-9 cursor-not-allowed items-center bg-eyoliz-black/40 px-3.5 text-[9px] font-semibold tracking-[0.09em] text-eyoliz-white/85 uppercase sm:px-4 sm:text-[10px]",
                PRODUCT_JEWEL_SHAPE_SM,
              )}
            >
              Min order required
            </div>
          ) : onCheckout ? (
            <button
              type="button"
              disabled={!canCheckout}
              onClick={onCheckout}
              aria-label="Proceed to checkout"
              className={buttonClass}
            >
              {isSyncingCart ? "Syncing..." : checkoutBusy ? "Checking…" : "Checkout"}
              <ArrowRight
                className="size-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5"
                strokeWidth={1.75}
              />
            </button>
          ) : (
            <button
              type="button"
              disabled={!canCheckout}
              onClick={openCheckoutModal}
              aria-label="Proceed to checkout"
              className={buttonClass}
            >
              {isSyncingCart ? "Syncing..." : "Checkout"}
              <ArrowRight
                className="size-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5"
                strokeWidth={1.75}
              />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
