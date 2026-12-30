"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  NilmukhBagIcon as ShoppingBag,
  NilmukhCloseIcon as X,
} from "@/components/shared/NilmukhIcons";
import { CartItemRow } from "@/components/cart/CartItemRow";
import { CartStockConflictDialog } from "@/components/cart/CartStockConflictDialog";
import { ProductCard } from "@/components/products/ProductCard";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from "@/components/ui/drawer";
import { cartKeys } from "@/hooks/useCart";
import { getCheckoutErrorMessage } from "@/hooks/useCheckout";
import { useGetMyAddresses } from "@/hooks/useCustomerAddress";
import { useGetCartSimilarProducts } from "@/hooks/useProduct";
import { cartItemToAnalyticsItem, trackViewCart } from "@/lib/analytics";
import { calculateCartBenefits } from "@/lib/cartConstants";
import {
  parseCheckoutStockConflicts,
  isCheckoutStockError,
  type CartStockConflict,
} from "@/lib/cartStockConflict";
import { getDefaultCustomerAddressId, sortCustomerAddresses } from "@/lib/formatCustomerAddress";
import { formatPrice, formatPriceDecimal } from "@/lib/formatPrice";
import { cartItemToProduct } from "@/lib/mapProduct";
import { cn } from "@/lib/utils";
import { useAuth } from "@/provider/AuthProvider";
import { useCart } from "@/provider/CartProvider";
import { checkoutSummaryAPI } from "@/services/api/checkoutAPI";

const OPEN_DESKTOP_CART = "nilmukh-open-cart-drawer";

export function openDesktopCartDrawer() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(OPEN_DESKTOP_CART));
}

export function CartDesktopDrawer() {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();
  const {
    items,
    totalQuantity,
    subtotal,
    minOrderAmount,
    checkoutAllowed,
    isMergingGuest,
    isGuestFallback,
    couponDiscount,
    grandTotal: serverGrandTotal,
    hydrated,
    isLoading,
    openCheckoutModal,
  } = useCart();
  const { data: addresses = [] } = useGetMyAddresses(isAuthenticated);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [isCheckingStock, setIsCheckingStock] = useState(false);
  const [stockOpen, setStockOpen] = useState(false);
  const [stockSeed, setStockSeed] = useState<CartStockConflict[] | null>(null);

  const cartProductIds = useMemo(
    () => items.map((item) => item.productId).filter(Boolean),
    [items],
  );

  const seedIdsRef = useRef<string[]>([]);
  if (cartProductIds.length === 0) {
    seedIdsRef.current = [];
  } else if (seedIdsRef.current.length === 0) {
    seedIdsRef.current = [...new Set(cartProductIds)];
  }
  const seedIds = seedIdsRef.current;

  const { data: similar } = useGetCartSimilarProducts(seedIds, {
    enabled: open && seedIds.length > 0,
  });

  useEffect(() => {
    setReady(true);
    const openDrawer = () => setOpen(true);
    window.addEventListener(OPEN_DESKTOP_CART, openDrawer);
    return () => window.removeEventListener(OPEN_DESKTOP_CART, openDrawer);
  }, []);

  const hasTrackedOpenRef = useRef(false);

  useEffect(() => {
    if (!open) {
      hasTrackedOpenRef.current = false;
      return;
    }

    if (open && hydrated && items.length > 0 && !hasTrackedOpenRef.current) {
      hasTrackedOpenRef.current = true;
      trackViewCart(
        items.map(cartItemToAnalyticsItem),
        serverGrandTotal ?? subtotal,
      );
    }
  }, [open, hydrated, items, serverGrandTotal, subtotal]);

  const cartProducts = items.map((item) => ({
    product: cartItemToProduct(item),
    quantity: item.quantity,
    boxQuantity: item.boxQuantity,
  }));

  const inCartIds = useMemo(
    () => new Set(cartProductIds),
    [cartProductIds],
  );

  const suggestions = useMemo(() => {
    const seen = new Set<string>();
    const products = [];
    for (const group of similar?.groups ?? []) {
      for (const product of group.products) {
        if (inCartIds.has(product.id) || seen.has(product.id)) continue;
        seen.add(product.id);
        products.push(product);
      }
    }
    return products;
  }, [inCartIds, similar]);

  const benefits = calculateCartBenefits(subtotal, couponDiscount);
  const displayGrandTotal =
    serverGrandTotal != null ? serverGrandTotal : benefits.grandTotal;
  const isSyncingCart = isMergingGuest || isGuestFallback;

  const close = () => setOpen(false);

  const handleProceedToCheckout = async () => {
    if (!checkoutAllowed || isCheckingStock || isLoading || isSyncingCart) return;

    if (!isAuthenticated) {
      close();
      openCheckoutModal();
      return;
    }

    const addressId = getDefaultCustomerAddressId(sortCustomerAddresses(addresses));
    if (!addressId) {
      close();
      openCheckoutModal();
      return;
    }

    setIsCheckingStock(true);
    try {
      await checkoutSummaryAPI(addressId);
      close();
      openCheckoutModal();
    } catch (error) {
      const conflicts = parseCheckoutStockConflicts(error, items);
      if (conflicts?.length) {
        close();
        setStockSeed(conflicts);
        setStockOpen(true);
      } else if (!isCheckoutStockError(error)) {
        toast.error(getCheckoutErrorMessage(error, "Unable to proceed to checkout."));
        void queryClient.invalidateQueries({ queryKey: cartKeys.summary() });
      }
    } finally {
      setIsCheckingStock(false);
    }
  };

  if (!ready) return null;

  return (
    <>
      <Drawer open={open} onOpenChange={setOpen} direction="right" repositionInputs={false}>
        <DrawerContent
          className={cn(
            "inset-y-0 right-0 left-auto h-full w-[min(100vw,440px)] max-w-[440px] border-l border-eyoliz-beige bg-eyoliz-white lg:overflow-visible",
            "data-[vaul-drawer-direction=right]:inset-y-0 data-[vaul-drawer-direction=right]:right-0 data-[vaul-drawer-direction=right]:left-auto data-[vaul-drawer-direction=right]:w-[min(100vw,440px)] data-[vaul-drawer-direction=right]:max-w-[440px] data-[vaul-drawer-direction=right]:border-l data-[vaul-drawer-direction=right]:border-eyoliz-beige",
          )}
        >
          {suggestions.length > 0 ? (
            <aside
              aria-label="Similar products"
              onClick={(event) => {
                event.stopPropagation();
                const link = (event.target as HTMLElement).closest("a");
                if (link) close();
              }}
              className="pointer-events-auto hidden flex-col overflow-hidden rounded-2xl border border-eyoliz-beige bg-eyoliz-white shadow-[0_18px_50px_rgba(17,17,17,0.18)] animate-in fade-in-0 slide-in-from-right-6 duration-300 ease-out lg:absolute lg:top-4 lg:right-[calc(100%+12px)] lg:bottom-4 lg:flex lg:w-[238px]"
            >
              <div className="flex shrink-0 items-center justify-between border-b border-eyoliz-beige/80 bg-eyoliz-champagne/30 px-4 py-3">
                <h3 className="font-serif text-base font-medium tracking-tight text-eyoliz-gold-dark">
                  People Also Bought
                </h3>
                <span className="rounded-full bg-eyoliz-white px-2 py-0.5 text-[10px] font-semibold text-eyoliz-black/65">
                  {suggestions.length}
                </span>
              </div>
              <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-y-contain p-3 eyoliz-scrollbar-hide">
                {suggestions.map((product, index) => (
                  <div key={product.id} className="w-full">
                    <ProductCard product={product} index={index} layout="grid" flat />
                  </div>
                ))}
              </div>
            </aside>
          ) : null}

          <div className="flex h-full min-h-0 w-full flex-col overflow-hidden bg-eyoliz-white">
          <div className="flex items-center justify-between px-5 pt-5 pb-3">
            <DrawerTitle className="font-serif text-[1.65rem] font-medium tracking-tight text-eyoliz-gold-dark">
              Your Cart
            </DrawerTitle>
            <button
              type="button"
              onClick={close}
              aria-label="Close cart"
              className="flex size-8 items-center justify-center rounded-full text-eyoliz-black/45 transition-colors hover:bg-eyoliz-champagne hover:text-eyoliz-black"
            >
              <X className="size-4" strokeWidth={1.75} />
            </button>
          </div>
          <DrawerDescription className="sr-only">
            Shopping bag side panel
          </DrawerDescription>

          <div className="bg-eyoliz-pink-deep px-4 py-2 text-center text-[11px] font-semibold tracking-[0.18em] text-white uppercase">
            Free Shipping Above ₹5000
          </div>

          <div
            className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain"
            onClick={(event) => {
              const link = (event.target as HTMLElement).closest("a");
              if (link) close();
            }}
          >
            {!hydrated ? (
              <p className="px-5 py-16 text-center text-sm text-eyoliz-black/45">Loading…</p>
            ) : totalQuantity === 0 ? (
              <div className="px-6 pt-10 pb-6 text-center">
                <div className="relative mx-auto w-fit">
                  <ShoppingBag className="size-16 text-eyoliz-black" strokeWidth={1.25} />
                  <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-semibold text-white">
                    0
                  </span>
                </div>
                <p className="mt-4 text-sm text-eyoliz-black/70">Your Cart is Empty</p>
              </div>
            ) : (
              <div className="space-y-2 px-4 py-4">
                {cartProducts.map(({ product, quantity, boxQuantity }) => (
                  <CartItemRow
                    key={`${product.id}-${boxQuantity || 0}`}
                    product={product}
                    quantity={quantity}
                    boxQuantity={boxQuantity}
                  />
                ))}

                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between text-lg">
                    <span className="text-eyoliz-black/55">
                      Subtotal ({totalQuantity} {totalQuantity === 1 ? "item" : "items"})
                    </span>
                    <span className="font-medium text-eyoliz-black text-lg">
                      {formatPriceDecimal(subtotal)}
                    </span>
                  </div>

                  {/* <div className="flex items-center justify-between">
                    <span className="font-mono text-sm text-eyoliz-black">Total</span>
                    <span className="font-mono text-lg font-semibold text-eyoliz-black">
                      {formatPriceDecimal(displayGrandTotal)}
                    </span>
                  </div> */}
                </div>
              </div>
            )}

            {suggestions.length > 0 ? (
              <div className="px-4 pt-3 pb-4 lg:hidden">
                <h3 className="mb-3 text-sm font-medium text-eyoliz-gold-dark">
                  People Also Bought
                </h3>
                <div className="flex items-stretch gap-3 overflow-x-auto pb-1 eyoliz-scrollbar-hide [-webkit-overflow-scrolling:touch]">
                  {suggestions.map((product, index) => (
                    <div key={product.id} className="flex w-[186px] shrink-0">
                      <ProductCard product={product} index={index} layout="grid" flat />
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <div className="flex shrink-0 items-center gap-2.5 border-t border-eyoliz-beige bg-eyoliz-white px-4 pt-3 pb-4">
            <button
              type="button"
              onClick={close}
              className="flex h-11 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full border border-eyoliz-beige bg-eyoliz-white px-3 text-[11px] font-semibold tracking-[0.1em] text-eyoliz-black uppercase transition-colors hover:bg-eyoliz-champagne/40"
            >
              <ShoppingBag className="size-3.5 shrink-0" strokeWidth={1.5} />
              <span className="truncate">Continue Shopping</span>
            </button>
            {hydrated && totalQuantity > 0 ? (
              <button
                type="button"
                disabled={!checkoutAllowed || isCheckingStock || isLoading || isSyncingCart}
                onClick={() => {
                  void handleProceedToCheckout();
                }}
                className={cn(
                  "flex h-11 min-w-0 flex-1 items-center justify-center rounded-full px-3 text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors",
                  checkoutAllowed && !isCheckingStock && !isSyncingCart
                    ? "bg-eyoliz-pink-deep text-white hover:bg-eyoliz-gold-dark"
                    : "cursor-not-allowed bg-eyoliz-black/25 text-white",
                )}
              >
                <span className="truncate">
                  {!checkoutAllowed
                    ? `Min. ${formatPrice(minOrderAmount)}`
                    : isSyncingCart
                      ? "Syncing..."
                      : isCheckingStock
                        ? "Checking…"
                        : "Checkout"}
                </span>
              </button>
            ) : null}
          </div>
          </div>
        </DrawerContent>
      </Drawer>

      <CartStockConflictDialog
        open={stockOpen}
        conflicts={stockSeed ?? []}
        onOpenChange={(next) => {
          setStockOpen(next);
          if (!next) {
            setStockSeed(null);
            setOpen(true);
          }
        }}
        onSaved={async () => {
          setStockSeed(null);
          await queryClient.invalidateQueries({ queryKey: cartKeys.summary() });
          await queryClient.refetchQueries({ queryKey: cartKeys.summary() });
          const cart = queryClient.getQueryData<import("@/types/Cart").CartSummary>(
            cartKeys.summary(),
          );
          if (cart && cart.items.length > 0 && cart.checkout_allowed) {
            close();
            openCheckoutModal();
          }
        }}
      />
    </>
  );
}
