"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight, ShoppingBag, Sparkles } from "lucide-react";
import { CartItemRow } from "@/components/cart/CartItemRow";
import { CartCouponSection } from "@/components/cart/CartCouponSection";
import { CartFloatingCheckoutButton } from "@/components/cart/CartFloatingCheckoutButton";
import { CartSimilarProductsSection } from "@/components/cart/CartSimilarProductsSection";
import { CartStockConflictDialog } from "@/components/cart/CartStockConflictDialog";
import { Button } from "@/components/ui/button";
import { calculateCartBenefits } from "@/lib/cartConstants";
import { buildQuickCheckoutAuthUrl } from "@/lib/authRedirect";
import { getDefaultCustomerAddressId, sortCustomerAddresses } from "@/lib/formatCustomerAddress";
import { cartItemToProduct } from "@/lib/mapProduct";
import { formatPrice, formatPriceDecimal } from "@/lib/formatPrice";
import { cartItemToAnalyticsItem, trackViewCart } from "@/lib/analytics";
import { parseCheckoutStockConflicts, isCheckoutStockError, type CartStockConflict } from "@/lib/cartStockConflict";
import { useHeaderScroll } from "@/hooks/useHeaderScroll";
import { cartKeys } from "@/hooks/useCart";
import { getCheckoutErrorMessage } from "@/hooks/useCheckout";
import { useGetMyAddresses } from "@/hooks/useCustomerAddress";
import { checkoutSummaryAPI } from "@/services/api/checkoutAPI";
import { useCart } from "@/provider/CartProvider";
import { useAuth } from "@/provider/AuthProvider";
import { cn } from "@/lib/utils";
import {
  PRODUCT_JEWEL_SHAPE,
  PRODUCT_JEWEL_SHAPE_MD,
  PRODUCT_JEWEL_SHAPE_SM,
} from "@/components/products/productJewelShape";

export function CartPageContent() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();
  const { stickyTop } = useHeaderScroll();
  const {
    items,
    totalQuantity,
    subtotal,
    minOrderAmount,
    checkoutAllowed,
    isMergingGuest,
    isGuestFallback,
    couponCode,
    couponDiscount,
    grandTotal: serverGrandTotal,
    clearCart,
    hydrated,
    isLoading,
    openCheckoutModal,
  } = useCart();
  const { data: addresses = [] } = useGetMyAddresses(isAuthenticated);
  const [isCheckingStock, setIsCheckingStock] = useState(false);
  const [stockOpen, setStockOpen] = useState(false);
  const [stockSeed, setStockSeed] = useState<CartStockConflict[] | null>(null);
  const viewedCartRef = useRef(false);

  useEffect(() => {
    if (!hydrated || items.length === 0 || viewedCartRef.current) return;
    viewedCartRef.current = true;
    trackViewCart(
      items.map(cartItemToAnalyticsItem),
      serverGrandTotal ?? subtotal,
    );
  }, [hydrated, items, serverGrandTotal, subtotal]);

  const isSyncingCart = isMergingGuest || isGuestFallback;

  const handleProceedToCheckout = async () => {
    if (!checkoutAllowed || isCheckingStock || isLoading || isSyncingCart) return;

    // Guest → open GoKwik-style checkout modal (shows login step first, then checkout)
    if (!isAuthenticated) {
      openCheckoutModal();
      return;
    }

    const addressId = getDefaultCustomerAddressId(
      sortCustomerAddresses(addresses),
    );

    if (!addressId) {
      openCheckoutModal();
      return;
    }

    setIsCheckingStock(true);
    try {
      await checkoutSummaryAPI(addressId);
      openCheckoutModal();
    } catch (error) {
      const conflicts = parseCheckoutStockConflicts(error, items);
      if (conflicts?.length) {
        setStockSeed(conflicts);
        setStockOpen(true);
      } else if (!isCheckoutStockError(error)) {
        toast.error(
          getCheckoutErrorMessage(error, "Unable to proceed to checkout."),
        );
        void queryClient.invalidateQueries({ queryKey: cartKeys.summary() });
      }
    } finally {
      setIsCheckingStock(false);
    }
  };

  const cartProductIds = useMemo(
    () => items.map((item) => item.productId).filter(Boolean),
    [items],
  );

  const cartProducts = items.map((item) => ({
    product: cartItemToProduct(item),
    quantity: item.quantity,
    boxQuantity: item.boxQuantity,
  }));

  const originalTotal = cartProducts.reduce(
    (sum, { product, quantity }) => sum + product.originalPrice * quantity,
    0,
  );
  const savings = originalTotal - subtotal;
  const benefits = calculateCartBenefits(subtotal, couponDiscount);
  const displayGrandTotal =
    serverGrandTotal != null ? serverGrandTotal : benefits.grandTotal;

  if (!hydrated) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-eyoliz-ivory">
        <p className="text-sm text-eyoliz-black/50">Loading…</p>
      </div>
    );
  }

  return (
    <div className="relative bg-eyoliz-ivory py-4 pb-28 sm:py-5 sm:pb-5 lg:py-6 lg:pb-6">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,rgba(20,184,166,0.12)_0%,transparent_55%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_90%_90%,rgba(20,184,166,0.08)_0%,transparent_45%)]" />

      <div className="relative mx-auto max-w-[1440px] px-3 sm:px-4 lg:px-8">
        {hydrated && totalQuantity > 0 ? (
          <>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-eyoliz-gold/20 pb-3 sm:mb-4 sm:gap-3 sm:pb-4">
              <div className="flex items-center gap-2.5 sm:gap-3">
                <div
                  className={cn(
                    "flex size-9 items-center justify-center border border-eyoliz-gold/30 bg-eyoliz-champagne/50 sm:size-10",
                    PRODUCT_JEWEL_SHAPE_SM,
                  )}
                >
                  <ShoppingBag className="size-4 text-eyoliz-gold-dark sm:size-[18px]" strokeWidth={1.5} />
                </div>
                <div>
                  <p className="font-mono text-sm text-eyoliz-black sm:text-base">
                    {totalQuantity} {totalQuantity === 1 ? "Item" : "Items"} in your bag
                  </p>
                  <p className="text-[11px] text-eyoliz-black/50 sm:text-xs">
                    {cartProducts.length}{" "}
                    {cartProducts.length === 1 ? "product" : "products"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={clearCart}
                className={cn(
                  "border border-red-300 bg-red-300/30 px-3 py-1.5 text-[10px] font-medium tracking-wide text-red-600 uppercase transition-all duration-300 hover:border-red-200 hover:bg-red-50 hover:text-red-600 sm:px-4 sm:py-2 sm:text-xs",
                  PRODUCT_JEWEL_SHAPE_SM,
                )}
              >
                Clear
              </button>
            </div>

            {/* Sticky only while cart items scroll — similar section is outside this grid */}
            <div className="flex flex-col gap-3 lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
              <div className="order-1 min-w-0 space-y-1.5 sm:space-y-2">
                {cartProducts.map(({ product, quantity, boxQuantity }) => (
                  <CartItemRow
                    key={`${product.id}-${boxQuantity || 0}`}
                    product={product}
                    quantity={quantity}
                    boxQuantity={boxQuantity}
                  />
                ))}
              </div>

              <aside className="order-2 min-w-0">
                <div
                  style={{ top: stickyTop + 12 }}
                  className={cn(
                    "border border-eyoliz-beige/80 bg-eyoliz-white shadow-[0_4px_24px_rgba(15,118,110,0.1)]",
                    "lg:sticky lg:z-20 lg:transition-[top] lg:duration-300",
                    PRODUCT_JEWEL_SHAPE_MD,
                  )}
                >
                  <div className="border-b border-eyoliz-beige/60 bg-eyoliz-champagne/30 px-3.5 py-2.5 sm:px-4 sm:py-3">
                    <h2 className="font-mono text-sm text-eyoliz-black sm:text-base">
                      Order Summary
                    </h2>
                  </div>

                  <div className="space-y-2.5 px-3.5 py-3 sm:space-y-3 sm:px-4 sm:py-3.5">
                    <div id="cart-coupon-section">
                      <CartCouponSection />
                    </div>

                    <div className="flex items-center justify-between text-[12px] sm:text-[13px]">
                      <span className="text-eyoliz-black/55">
                        Subtotal ({totalQuantity}{" "}
                        {totalQuantity === 1 ? "item" : "items"})
                      </span>
                      <span className="font-medium text-eyoliz-black">
                        {formatPriceDecimal(subtotal)}
                      </span>
                    </div>

                    {savings > 0 ? (
                      <div className="flex items-center justify-between text-[12px] sm:text-[13px]">
                        <span className="flex items-center gap-1 text-eyoliz-gold-dark">
                          <Sparkles className="size-3" strokeWidth={1.5} />
                          Savings
                        </span>
                        <span className="font-medium text-eyoliz-gold-dark">
                          −{formatPriceDecimal(savings)}
                        </span>
                      </div>
                    ) : null}

                    {benefits.discount > 0 ? (
                      <div className="flex items-center justify-between text-[12px] sm:text-[13px]">
                        <span className="text-eyoliz-gold-dark">
                          Discount ({benefits.discountPercent}%)
                        </span>
                        <span className="font-medium text-eyoliz-gold-dark">
                          −{formatPriceDecimal(benefits.discount)}
                        </span>
                      </div>
                    ) : null}

                    {couponDiscount > 0 ? (
                      <div className="flex items-center justify-between text-[12px] sm:text-[13px]">
                        <span className="text-emerald-700">
                          Coupon{couponCode ? ` (${couponCode})` : ""}
                        </span>
                        <span className="font-medium text-emerald-700">
                          −{formatPriceDecimal(couponDiscount)}
                        </span>
                      </div>
                    ) : null}

                    <div className="flex items-center justify-between text-[12px] sm:text-[13px]">
                      <span className="text-eyoliz-black/55">Shipping</span>
                      <span
                        className={cn(
                          "font-medium",
                          benefits.freeShipping || benefits.shipping === 0
                            ? "text-emerald-700"
                            : "text-eyoliz-black",
                        )}
                      >
                        {benefits.freeShipping || benefits.shipping === 0
                          ? benefits.freeShipping
                            ? "FREE"
                            : formatPriceDecimal(0)
                          : formatPriceDecimal(benefits.shipping)}
                      </span>
                    </div>

                    <div className="eyoliz-gold-line h-px w-full opacity-40" />

                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[13px] text-eyoliz-black sm:text-sm">
                        Total
                      </span>
                      <span className="font-mono text-base font-semibold text-eyoliz-black sm:text-lg">
                        {formatPriceDecimal(displayGrandTotal)}
                      </span>
                    </div>

                    <Button
                      type="button"
                      disabled={!checkoutAllowed || isCheckingStock || isLoading || isSyncingCart}
                      onClick={() => {
                        void handleProceedToCheckout();
                      }}
                      className={cn(
                        "h-9 w-full rounded-none border-0 text-[10px] font-semibold tracking-[0.12em] uppercase sm:h-10 sm:text-[11px]",
                        PRODUCT_JEWEL_SHAPE_SM,
                        checkoutAllowed && !isCheckingStock && !isSyncingCart
                          ? "bg-eyoliz-black text-eyoliz-white shadow-[0_6px_18px_rgba(15,118,110,0.25)] hover:bg-eyoliz-gold-dark"
                          : "cursor-not-allowed bg-eyoliz-black/35 text-eyoliz-white/80",
                      )}
                    >
                      {!checkoutAllowed
                        ? `Min. ${formatPrice(minOrderAmount)} product total`
                        : isSyncingCart
                          ? "Syncing cart..."
                          : isCheckingStock
                            ? "Checking stock…"
                            : "Proceed to Checkout"}
                    </Button>

                    <Button
                      asChild
                      variant="outline"
                      className={cn(
                        "h-8 w-full rounded-none border-eyoliz-gold/40 bg-transparent text-[10px] font-semibold tracking-[0.1em] text-eyoliz-black uppercase hover:bg-eyoliz-champagne sm:h-9 sm:text-[11px]",
                        PRODUCT_JEWEL_SHAPE_SM,
                      )}
                    >
                      <Link 
prefetch={false}  href="/">
                        Continue Shopping
                        <ArrowRight className="size-3.5" strokeWidth={1.5} />
                      </Link>
                    </Button>
                  </div>
                </div>
              </aside>
            </div>

            {cartProductIds.length > 0 ? (
              <CartSimilarProductsSection
                productIds={cartProductIds}
                className="mt-6 border-t border-eyoliz-gold/15 pt-4 sm:mt-8 sm:pt-6"
              />
            ) : null}
          </>
        ) : hydrated ? (
          <div
            className={cn(
              "mx-auto max-w-lg border border-eyoliz-beige/80 bg-eyoliz-white px-10 py-6 text-center shadow-[0_12px_48px_rgba(15,118,110,0.1)]",
              PRODUCT_JEWEL_SHAPE,
            )}
          >
            <div
              className={cn(
                "mx-auto mb-6 flex size-20 items-center justify-center border border-eyoliz-gold/25 bg-eyoliz-champagne/40",
                PRODUCT_JEWEL_SHAPE_MD,
              )}
            >
              <ShoppingBag className="size-8 text-eyoliz-gold-dark" strokeWidth={1.5} />
            </div>
            <h2 className="font-mono text-3xl text-eyoliz-black">Your bag is empty</h2>
            <p className="mx-auto mt-4 max-w-sm text-sm leading-relaxed text-eyoliz-black/55">
              Discover our premium jewellery collections and add your favourite pieces
              to the bag when you&apos;re ready to shop.
            </p>
            <Button
              asChild
              className={cn(
                "mt-8 h-11 gap-2 rounded-none border-0 bg-eyoliz-black px-8 text-xs font-semibold tracking-[0.16em] text-eyoliz-white uppercase hover:bg-eyoliz-gold-dark",
                PRODUCT_JEWEL_SHAPE_MD,
              )}
            >
              <Link 
prefetch={false}  href="/">
                Explore Collection
                <ArrowRight className="size-4" strokeWidth={1.5} />
              </Link>
            </Button>
          </div>
        ) : (
          <div
            className={cn(
              "mx-auto max-w-lg animate-pulse border border-eyoliz-beige/80 bg-eyoliz-white px-10 py-6 text-center shadow-[0_12px_48px_rgba(15,118,110,0.1)]",
              PRODUCT_JEWEL_SHAPE,
            )}
          >
            <div
              className={cn(
                "mx-auto mb-6 size-20 bg-eyoliz-champagne/60",
                PRODUCT_JEWEL_SHAPE_MD,
              )}
            />
            <div
              className={cn(
                "mx-auto h-8 w-48 bg-eyoliz-champagne/50",
                PRODUCT_JEWEL_SHAPE_SM,
              )}
            />
            <div className="mx-auto mt-4 h-4 w-full max-w-sm rounded-full bg-eyoliz-champagne/40" />
          </div>
        )}
      </div>

      {totalQuantity > 0 ? (
        <CartFloatingCheckoutButton
          onCheckout={() => void handleProceedToCheckout()}
          checkoutBusy={isCheckingStock || isLoading}
        />
      ) : null}

      <CartStockConflictDialog
        open={stockOpen}
        conflicts={stockSeed ?? []}
        onOpenChange={(next) => {
          setStockOpen(next);
          if (!next) setStockSeed(null);
        }}
        onSaved={async () => {
          setStockSeed(null);
          await queryClient.invalidateQueries({ queryKey: cartKeys.summary() });

          await queryClient.refetchQueries({ queryKey: cartKeys.summary() });
          const cart = queryClient.getQueryData<import("@/types/Cart").CartSummary>(cartKeys.summary());

          if (cart && cart.items.length > 0 && cart.checkout_allowed) {
            openCheckoutModal();
          }
        }}
      />
    </div>
  );
}
