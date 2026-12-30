"use client";

import Image from "next/image";
import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
import { Button } from "@/components/ui/button";
import { CartBenefitProgress } from "@/components/cart/CartBenefitProgress";
import {
  PRODUCT_JEWEL_SHAPE,
  PRODUCT_JEWEL_SHAPE_MD,
  PRODUCT_JEWEL_SHAPE_SM,
  PRODUCT_JEWEL_SHAPE_XS,
} from "@/components/products/productJewelShape";
import { calculateCartBenefits, MIN_ORDER_AMOUNT } from "@/lib/cartConstants";
import { IncludedGstRows } from "@/components/checkout/IncludedGstRows";
import { formatPrice, formatPriceDecimal } from "@/lib/formatPrice";
import type { CheckoutSummary } from "@/types/Checkout";
import type { CartItem } from "@/types/Cart";
import { cn } from "@/lib/utils";

type CheckoutSummaryPanelProps = {
  summary?: CheckoutSummary;
  /** Cart list items (from cart API / useCart) — used for line display. */
  previewItems?: CartItem[];
  previewSubtotal?: number;
  isLoading?: boolean;
  isPaying?: boolean;
  onPayNow?: () => void;
  payDisabled?: boolean;
  needsAddress?: boolean;
  previewCheckoutAllowed?: boolean;
  previewMinOrderAmount?: number;
};

function CartItemsList({ items }: { items: CartItem[] }) {
  if (items.length === 0) return null;
  return (
    <div className="max-h-44 space-y-2 overflow-y-auto pr-1 sm:max-h-56">
      {items.map((item) => (
        <div
          key={`${item.productId}:${item.boxQuantity}`}
          className="flex gap-2.5 sm:gap-3"
        >
          <div
            className={cn(
              "relative size-12 shrink-0 overflow-hidden border border-eyoliz-beige bg-eyoliz-ivory sm:size-14",
              PRODUCT_JEWEL_SHAPE_SM,
            )}
          >
            {item.image ? (
              <Image
                src={item.image}
                alt={item.name}
                fill
                className="object-cover"
                sizes="56px"
              />
            ) : null}
          </div>
          <div className="min-w-0 flex-1">
            <p className="line-clamp-2 text-[13px] font-medium leading-snug text-eyoliz-black sm:truncate sm:text-sm">
              {item.name}
            </p>
            <p className="text-[11px] text-eyoliz-black/50 sm:text-xs">
              Qty {item.quantity} × {formatPriceDecimal(item.price)}
            </p>
          </div>
          <p
            className={cn(
              "shrink-0 bg-eyoliz-pink/70 px-2 py-0.5 text-[13px] font-medium text-eyoliz-black sm:text-sm",
              PRODUCT_JEWEL_SHAPE_XS,
            )}
          >
            {formatPriceDecimal(item.price * item.quantity)}
          </p>
        </div>
      ))}
    </div>
  );
}

function CheckoutBenefitNote({
  subtotal,
  checkoutAllowed,
  minOrderAmount,
}: {
  subtotal: number;
  checkoutAllowed: boolean;
  minOrderAmount: number;
}) {
  return (
    <>
      <CartBenefitProgress
        subtotal={subtotal}
        compact
        className="rounded-xl border border-eyoliz-beige/70 bg-eyoliz-champagne/30 px-3 py-2.5"
      />
      {!checkoutAllowed ? (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-center text-[11px] leading-snug text-red-600">
          Min. order {formatPrice(minOrderAmount)} on product total (after coupon).
          Shipping is charged separately and is not included in this amount.
        </p>
      ) : null}
    </>
  );
}

export function CheckoutSummaryPanel({
  summary,
  previewItems = [],
  previewSubtotal = 0,
  isLoading,
  isPaying,
  onPayNow,
  payDisabled,
  needsAddress,
  previewCheckoutAllowed = previewSubtotal >= MIN_ORDER_AMOUNT,
  previewMinOrderAmount = MIN_ORDER_AMOUNT,
}: CheckoutSummaryPanelProps) {
  const previewBenefits = calculateCartBenefits(previewSubtotal);

  return (
    <aside className="min-w-0 w-full lg:sticky lg:top-24 lg:z-10 lg:max-h-[calc(100dvh-6.5rem)] lg:self-start lg:overflow-y-auto lg:overscroll-y-contain xl:top-28">
      <div
        className={cn(
          "bg-eyoliz-gold/40 p-px drop-shadow-[0_8px_28px_rgba(22,22,22,0.08)]",
          PRODUCT_JEWEL_SHAPE,
        )}
      >
        <div className={cn("overflow-hidden bg-eyoliz-white", PRODUCT_JEWEL_SHAPE)}>
          <div className="border-b border-eyoliz-beige/60 bg-eyoliz-champagne/30 px-3.5 py-2.5 sm:px-4 sm:py-3">
            <h2 className="font-mono text-sm text-eyoliz-black sm:text-base">
              Order Summary
            </h2>
          </div>

          <div className="space-y-3 px-3.5 py-3 sm:space-y-4 sm:px-4 sm:py-4">
            {isLoading ? (
              <div className="flex justify-center py-6">
                <NilmukhLoader className="size-6 text-eyoliz-gold-dark"/>
              </div>
            ) : summary ? (
              <>
                <CartItemsList items={previewItems} />

                <div className="eyoliz-gold-line h-px w-full opacity-40" />

                <div className="space-y-2 text-[12px] sm:text-sm">
                  <div className="flex justify-between text-eyoliz-black/60">
                    <span>Product Price</span>
                    <span>{formatPriceDecimal(summary.subtotal)}</span>
                  </div>
                  {summary.discount > 0 ? (
                    <div className="flex justify-between text-eyoliz-gold-dark">
                      <span>
                        Discount
                        {summary.discount_percent
                          ? ` (${summary.discount_percent}%)`
                          : ""}
                      </span>
                      <span>−{formatPriceDecimal(summary.discount)}</span>
                    </div>
                  ) : null}
                  {(summary.coupon_discount ?? 0) > 0 ? (
                    <div className="flex justify-between text-emerald-700">
                      <span>
                        Coupon
                        {summary.coupon_code ? ` (${summary.coupon_code})` : ""}
                      </span>
                      <span>−{formatPriceDecimal(summary.coupon_discount ?? 0)}</span>
                    </div>
                  ) : null}
                  <IncludedGstRows
                    subtotal={summary.subtotal}
                    discount={summary.discount}
                    couponDiscount={summary.coupon_discount ?? 0}
                    tax={summary.tax}
                    taxPercent={summary.tax_percent || 3}
                  />
                  <div className="flex justify-between text-eyoliz-black/60">
                    <span>Shipping</span>
                    <span
                      className={
                        summary.shipping === 0 || summary.free_shipping
                          ? "font-medium text-emerald-700"
                          : undefined
                      }
                    >
                      {summary.shipping === 0 || summary.free_shipping
                        ? "FREE"
                        : formatPriceDecimal(summary.shipping)}
                    </span>
                  </div>
                </div>

                <div className="eyoliz-gold-line h-px w-full opacity-40" />

                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[13px] text-eyoliz-black sm:text-sm">
                    Grand Total
                  </span>
                  <span
                    className={cn(
                      "bg-eyoliz-pink px-2.5 py-1 font-mono text-base font-semibold text-eyoliz-black sm:text-lg",
                      PRODUCT_JEWEL_SHAPE_SM,
                    )}
                  >
                    {formatPriceDecimal(summary.grand_total)}
                  </span>
                </div>

                <CheckoutBenefitNote
                  subtotal={summary.subtotal}
                  checkoutAllowed={summary.checkout_allowed}
                  minOrderAmount={summary.min_order_amount || MIN_ORDER_AMOUNT}
                />

                <Button
                  type="button"
                  disabled={payDisabled || isPaying || !summary.checkout_allowed}
                  onClick={onPayNow}
                  className={cn(
                    "hidden h-10 w-full text-[11px] font-semibold tracking-[0.12em] uppercase lg:flex",
                    PRODUCT_JEWEL_SHAPE_MD,
                    summary.checkout_allowed
                      ? "bg-eyoliz-black text-eyoliz-white hover:bg-eyoliz-charcoal"
                      : "cursor-not-allowed bg-eyoliz-black/35",
                  )}
                >
                  {isPaying ? "Processing…" : "Pay Now"}
                </Button>
              </>
            ) : (
              <>
                <CartItemsList items={previewItems} />

                <div className="eyoliz-gold-line h-px w-full opacity-40" />

                <div className="space-y-2 text-[12px] sm:text-sm">
                  <div className="flex justify-between text-eyoliz-black/60">
                    <span>Product Price</span>
                    <span>{formatPriceDecimal(previewSubtotal)}</span>
                  </div>
                  <IncludedGstRows
                    subtotal={previewSubtotal}
                    tax={previewBenefits.tax}
                    taxPercent={previewBenefits.taxPercent}
                  />
                  <div className="flex justify-between text-eyoliz-black/60">
                    <span>Shipping</span>
                    <span
                      className={
                        previewBenefits.freeShipping || previewBenefits.shipping === 0
                          ? "font-medium text-emerald-700"
                          : undefined
                      }
                    >
                      {previewBenefits.freeShipping || previewBenefits.shipping === 0
                        ? "FREE"
                        : formatPriceDecimal(previewBenefits.shipping)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <span className="font-mono text-[13px] text-eyoliz-black sm:text-sm">
                      Grand Total
                    </span>
                    <span className="font-mono text-sm font-semibold text-eyoliz-black">
                      {formatPriceDecimal(previewBenefits.grandTotal)}
                    </span>
                  </div>
                </div>

                <CheckoutBenefitNote
                  subtotal={previewSubtotal}
                  checkoutAllowed={previewCheckoutAllowed}
                  minOrderAmount={previewMinOrderAmount}
                />

                <p className="rounded-lg bg-eyoliz-champagne/40 px-3 py-2 text-center text-[11px] leading-snug text-eyoliz-black/60">
                  {needsAddress
                    ? "Add a delivery address to continue checkout."
                    : "Select a delivery address to unlock payment."}
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
