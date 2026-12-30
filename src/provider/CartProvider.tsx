"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import {
  cartKeys,
  getCartErrorMessage,
  invalidateCartListQueries,
  isCartProductUnavailableError,
  markCartLineRemoved,
  unmarkCartLineRemoved,
  useClearCart,
  useGetCart,
  useMergeGuestCart,
  useUpsertCartItem,
} from "@/hooks/useCart";
import {
  guestCartTotals,
  guestLinesToCartItems,
  readGuestCart,
  syncGuestCartToServer,
  upsertGuestCartLine,
  writeGuestCart,
  type GuestCartLine,
} from "@/lib/guestCart";
import {
  clearGuestCoupon,
  guestLinesToCouponItems,
  readGuestCoupon,
  writeGuestCoupon,
  type GuestCoupon,
} from "@/lib/guestCoupon";
import { applyCartCouponAPI, removeCartCouponAPI, validateGuestCouponAPI } from "@/services/api/couponAPI";
import { mapCartSummaryToItems, stripCartLineFromSummary } from "@/lib/mapCart";
import { requireStoreId } from "@/lib/storeConfig";
import {
  cartItemToAnalyticsItem,
  productToAnalyticsItem,
  trackAddToCart,
  trackRemoveFromCart,
} from "@/lib/analytics";
import { useAuth } from "@/provider/AuthProvider";
import { useQueryClient } from "@tanstack/react-query";
import { checkoutKeys } from "@/hooks/useCheckout";
import type { ApplyCouponPayload } from "@/types/Coupon";
import type { CartItem, CartSummary } from "@/types/Cart";
import type { Product } from "@/types/Product";

type AddToCartOptions = {
  boxQuantity?: number;
  /** `increment` (default) adds to cart qty; `replace` sets cart qty to the given value */
  mode?: "increment" | "replace";
};

type CartContextValue = {
  items: CartItem[];
  hydrated: boolean;
  isLoading: boolean;
  count: number;
  totalQuantity: number;
  subtotal: number;
  minOrderAmount: number;
  checkoutAllowed: boolean;
  isMergingGuest: boolean;
  isGuestFallback: boolean;
  couponId: string | null;
  couponCode: string | null;
  couponDiscount: number;
  grandTotal: number | null;
  applyCoupon: (payload: ApplyCouponPayload) => Promise<void>;
  removeCoupon: () => Promise<void>;
  addToCart: (product: Product, quantity?: number, options?: AddToCartOptions) => Promise<boolean>;
  removeFromCart: (productId: string, boxQuantity?: number) => Promise<void>;
  updateQuantity: (productId: string, quantity: number, boxQuantity?: number) => Promise<void>;
  clearCart: () => Promise<void>;
  getQuantity: (productId: string, boxQuantity?: number) => number;
  checkoutModalOpen: boolean;
  openCheckoutModal: () => void;
  closeCheckoutModal: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

const TOAST_DURATION_MS = 3500;

const EMPTY_CART_STATE = {
  items: [] as CartItem[],
  totalQuantity: 0,
  subtotal: 0,
  minOrderAmount: 1000,
  checkoutAllowed: false,
};

function showCartError(error: unknown, fallback: string) {
  const message = getCartErrorMessage(error, fallback);
  toast.error(message);
  return message;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const { isAuthenticated, hydrated: authHydrated } = useAuth();
  const cartQuery = useGetCart(authHydrated && isAuthenticated);
  const upsertCartMutation = useUpsertCartItem();
  const clearCartMutation = useClearCart();
  const mergeGuestCartMutation = useMergeGuestCart();

  const [guestLines, setGuestLines] = useState<GuestCartLine[]>([]);
  const [guestCoupon, setGuestCoupon] = useState<GuestCoupon | null>(null);
  const [guestHydrated, setGuestHydrated] = useState(false);
  const [isMergingGuest, setIsMergingGuest] = useState(false);
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const mergeStartedRef = useRef(false);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setGuestLines(readGuestCart());
    setGuestCoupon(readGuestCoupon());
    setGuestHydrated(true);
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      mergeStartedRef.current = false;
      setGuestLines(readGuestCart());
      setGuestCoupon(readGuestCoupon());
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!authHydrated || !isAuthenticated || !guestHydrated || mergeStartedRef.current) {
      return;
    }

    if (readGuestCart().length === 0) {
      mergeStartedRef.current = true;
      setGuestLines([]);
      return;
    }

    // Lock immediately so a failed merge cannot re-trigger this effect in a loop.
    mergeStartedRef.current = true;
    setIsMergingGuest(true);
    const pendingCoupon = readGuestCoupon();

    void syncGuestCartToServer(async (items) => {
      const response = await mergeGuestCartMutation.mutateAsync({ items });
      return response;
    })
      .then(async () => {
        setGuestLines([]);
        setGuestCoupon(null);
        if (pendingCoupon?.code) {
          try {
            await applyCartCouponAPI({ code: pendingCoupon.code });
            invalidateCartListQueries(queryClient);
          } catch (error) {
            showCartError(error, "Unable to re-apply coupon.");
          }
        }
      })
      .catch(() => {
        // Allow another merge attempt; keep guest lines visible
        mergeStartedRef.current = false;
      })
      .finally(() => {
        setIsMergingGuest(false);
      });
    // Intentionally omit mergeGuestCartMutation — locking via mergeStartedRef.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authHydrated, guestHydrated, isAuthenticated, queryClient]);

  const cartSummary = cartQuery.data;
  const serverItems = useMemo(
    () => (cartSummary ? mapCartSummaryToItems(cartSummary) : []),
    [cartSummary],
  );
  const guestItems = useMemo(() => guestLinesToCartItems(guestLines), [guestLines]);
  const guestTotals = useMemo(
    () => guestCartTotals(guestLines, guestCoupon?.discount ?? 0),
    [guestLines, guestCoupon],
  );

  const useGuestFallback =
    isAuthenticated && serverItems.length === 0 && guestItems.length > 0;
  const items = !isAuthenticated || useGuestFallback ? guestItems : serverItems;
  const count = !isAuthenticated || useGuestFallback
    ? guestTotals.count
    : (cartSummary?.item_count ?? 0);
  const totalQuantity = !isAuthenticated || useGuestFallback
    ? guestTotals.totalQuantity
    : (cartSummary?.total_quantity ?? 0);
  const subtotal = !isAuthenticated || useGuestFallback
    ? guestTotals.subtotal
    : (cartSummary?.subtotal ?? 0);
  const minOrderAmount = !isAuthenticated || useGuestFallback
    ? guestTotals.minOrderAmount
    : (cartSummary?.min_order_amount ?? EMPTY_CART_STATE.minOrderAmount);
  const checkoutAllowed = !isAuthenticated || useGuestFallback
    ? guestTotals.checkoutAllowed
    : (cartSummary?.checkout_allowed ?? false);
  const couponId = isAuthenticated
    ? (cartSummary?.coupon_id ?? null)
    : (guestCoupon?.id ?? null);
  const couponCode = isAuthenticated
    ? (cartSummary?.coupon_code ?? null)
    : (guestCoupon?.code ?? null);
  const couponDiscount = isAuthenticated
    ? (Number(cartSummary?.coupon_discount) || 0)
    : (guestCoupon?.discount ?? 0);
  const grandTotal = isAuthenticated
    ? (cartSummary?.grand_total ?? null)
    : guestTotals.grandTotal;

  const dismissAddedToast = useCallback(() => {
    // setAddedToast(null);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
  }, []);

  const showAddedToast = useCallback(
    (product: Product, quantity: number) => {
      // setAddedToast({ product, quantity });
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      toastTimerRef.current = window.setTimeout(() => {
        // setAddedToast(null);
        toastTimerRef.current = null;
      }, TOAST_DURATION_MS);
    },
    [],
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const persistGuestLines = useCallback((next: GuestCartLine[]) => {
    setGuestLines(next);
    writeGuestCart(next);
  }, []);

  const persistGuestCoupon = useCallback((next: GuestCoupon | null) => {
    setGuestCoupon(next);
    writeGuestCoupon(next);
  }, []);

  // Keep guest coupon valid as cart lines change
  useEffect(() => {
    if (isAuthenticated || !guestHydrated || !guestCoupon) return;
    if (guestLines.length === 0) {
      persistGuestCoupon(null);
      return;
    }

    let cancelled = false;
    void validateGuestCouponAPI(
      requireStoreId(),
      guestLinesToCouponItems(guestLines),
      { coupon_id: guestCoupon.id },
    )
      .then((result) => {
        if (cancelled) return;
        persistGuestCoupon({
          id: result.coupon.id,
          code: result.coupon.code,
          title: result.coupon.title,
          discount: result.discount_amount,
        });
      })
      .catch(() => {
        if (!cancelled) persistGuestCoupon(null);
      });

    return () => {
      cancelled = true;
    };
  }, [
    guestCoupon?.id,
    guestHydrated,
    guestLines,
    isAuthenticated,
    persistGuestCoupon,
  ]);

  const applyCoupon = useCallback(
    async (payload: ApplyCouponPayload) => {
      if (isAuthenticated) {
        const response = await applyCartCouponAPI(payload);
        queryClient.setQueryData(cartKeys.summary(), response.cart);
        invalidateCartListQueries(queryClient);
        return;
      }

      const result = await validateGuestCouponAPI(
        requireStoreId(),
        guestLinesToCouponItems(guestLines),
        payload,
      );
      persistGuestCoupon({
        id: result.coupon.id,
        code: result.coupon.code,
        title: result.coupon.title,
        discount: result.discount_amount,
      });
    },
    [guestLines, isAuthenticated, persistGuestCoupon, queryClient],
  );

  const removeCoupon = useCallback(async () => {
    if (isAuthenticated) {
      const response = await removeCartCouponAPI();
      queryClient.setQueryData(cartKeys.summary(), response.cart);
      invalidateCartListQueries(queryClient);
      return;
    }
    persistGuestCoupon(null);
  }, [isAuthenticated, persistGuestCoupon, queryClient]);

  const addToCart = useCallback(
    async (product: Product, quantity = 1, options?: AddToCartOptions) => {
      if (quantity < 1) return false;
      const boxQuantity = options?.boxQuantity ?? 0;
      const mode = options?.mode ?? "increment";
      const maxStock = product.availableStock ?? 0;

      const resolveNextQuantity = (currentQuantity: number) => {
        const nextQuantity =
          mode === "replace" ? quantity : currentQuantity + quantity;
        if (nextQuantity < 1) {
          return { nextQuantity: 0, hitStockLimit: false };
        }
        // e.g. stock 24, cart 20, add 20 → error + set cart to 24
        if (maxStock > 0 && nextQuantity > maxStock) {
          /* toast.error(`Only ${maxStock} box(es) available in stock.`); */
          toast.error(`Only ${maxStock} item(s) available in stock.`);
          if (currentQuantity >= maxStock) {
            return { nextQuantity: currentQuantity, hitStockLimit: true, alreadyMax: true };
          }
          return { nextQuantity: maxStock, hitStockLimit: true, alreadyMax: false };
        }
        return { nextQuantity, hitStockLimit: false, alreadyMax: false };
      };

      if (!isAuthenticated) {
        const currentQuantity =
          guestLines.find(
            (item) =>
              item.productId === product.id
              && (item.boxQuantity || 0) === boxQuantity,
          )?.quantity ?? 0;
        const { nextQuantity, alreadyMax } = resolveNextQuantity(currentQuantity);
        if (nextQuantity < 1 || alreadyMax) return false;

        persistGuestLines(
          upsertGuestCartLine(
            guestLines,
            product,
            nextQuantity,
            boxQuantity,
          ),
        );
        const addedQty = Math.max(1, nextQuantity - currentQuantity);
        trackAddToCart(
          productToAnalyticsItem(
            product,
            addedQty,
            boxQuantity ? `box_${boxQuantity}` : undefined,
          ),
        );
        showAddedToast(product, addedQty);
        return true;
      }

      const currentQuantity =
        serverItems.find(
          (item) =>
            item.productId === product.id
            && (boxQuantity ? item.boxQuantity === boxQuantity : true),
        )?.quantity ?? 0;
      const { nextQuantity, alreadyMax } = resolveNextQuantity(currentQuantity);
      if (nextQuantity < 1 || alreadyMax) return false;

      try {
        unmarkCartLineRemoved(product.id, boxQuantity);
        await upsertCartMutation.mutateAsync({
          product_id: product.id,
          quantity: nextQuantity,
          ...(boxQuantity ? { box_quantity: boxQuantity } : {}),
        });
        const addedQty = Math.max(1, nextQuantity - currentQuantity);
        trackAddToCart(
          productToAnalyticsItem(
            product,
            addedQty,
            boxQuantity ? `box_${boxQuantity}` : undefined,
          ),
        );
        showAddedToast(product, addedQty);
        return true;
      } catch (error) {
        showCartError(error, "Unable to add item to cart.");
        return false;
      }
    },
    [
      guestLines,
      isAuthenticated,
      persistGuestLines,
      serverItems,
      showAddedToast,
      upsertCartMutation,
    ],
  );

  const dropCartLineLocally = useCallback(
    (productId: string, boxQuantity?: number) => {
      markCartLineRemoved(productId, boxQuantity);
      queryClient.setQueryData<CartSummary | undefined>(
        cartKeys.summary(),
        (prev) =>
          prev ? stripCartLineFromSummary(prev, productId, boxQuantity) : prev,
      );
      void queryClient.invalidateQueries({ queryKey: checkoutKeys.all });
      void queryClient.invalidateQueries({ queryKey: ["coupons"] });
    },
    [queryClient],
  );

  const removeFromCart = useCallback(
    async (productId: string, boxQuantity?: number) => {
      const existing = items.find(
        (item) =>
          item.productId === productId
          && (boxQuantity === undefined
            || (item.boxQuantity || 0) === (boxQuantity || 0)),
      );

      if (!isAuthenticated) {
        persistGuestLines(
          guestLines.filter(
            (line) =>
              !(
                line.productId === productId
                && (line.boxQuantity || 0) === (boxQuantity || 0)
              ),
          ),
        );
        if (existing) {
          trackRemoveFromCart(cartItemToAnalyticsItem(existing));
        }
        return;
      }

      const previousCart = queryClient.getQueryData<CartSummary>(cartKeys.summary());
      dropCartLineLocally(productId, boxQuantity);
      // Keep guest fallback from resurrecting lines after server cart is emptied.
      if (guestLines.length > 0) {
        persistGuestLines(
          guestLines.filter(
            (line) =>
              !(
                line.productId === productId
                && (line.boxQuantity || 0) === (boxQuantity || 0)
              ),
          ),
        );
      }

      try {
        await upsertCartMutation.mutateAsync({
          product_id: productId,
          quantity: 0,
          ...(boxQuantity ? { box_quantity: boxQuantity } : {}),
        });
        if (existing) {
          trackRemoveFromCart(cartItemToAnalyticsItem(existing));
        }
      } catch (error) {
        if (isCartProductUnavailableError(error)) {
          dropCartLineLocally(productId, boxQuantity);
          if (existing) {
            trackRemoveFromCart(cartItemToAnalyticsItem(existing));
          }
          toast.message("Item removed — it is no longer available.");
          return;
        }
        unmarkCartLineRemoved(productId, boxQuantity);
        queryClient.setQueryData(cartKeys.summary(), previousCart);
        showCartError(error, "Unable to remove item from cart.");
      }
    },
    [
      dropCartLineLocally,
      guestLines,
      isAuthenticated,
      items,
      persistGuestLines,
      queryClient,
      upsertCartMutation,
    ],
  );

  const updateQuantity = useCallback(
    async (productId: string, quantity: number, boxQuantity?: number) => {
      let nextQty = Math.max(0, quantity);

      const line = items.find(
        (item) =>
          item.productId === productId
          && (boxQuantity === undefined
            || (item.boxQuantity || 0) === (boxQuantity || 0)),
      );
      const maxStock = line?.availableStock ?? 0;
      if (maxStock > 0 && nextQty > maxStock) {
        nextQty = maxStock;
        /* toast.error(`Only ${maxStock} box(es) available in stock.`); */
        toast.error(`Only ${maxStock} item(s) available in stock.`);
      }

      if (!isAuthenticated) {
        if (nextQty < 1) {
          persistGuestLines(
            guestLines.filter(
              (lineItem) =>
                !(
                  lineItem.productId === productId
                  && (lineItem.boxQuantity || 0) === (boxQuantity || 0)
                ),
            ),
          );
          return;
        }

        persistGuestLines(
          guestLines.map((lineItem) =>
            lineItem.productId === productId
            && (lineItem.boxQuantity || 0) === (boxQuantity || 0)
              ? { ...lineItem, quantity: nextQty }
              : lineItem,
          ),
        );
        return;
      }

      if (nextQty < 1) {
        await removeFromCart(productId, boxQuantity);
        return;
      }

      const latest = queryClient.getQueryData<CartSummary>(cartKeys.summary());
      const stillInCart = latest?.items.some(
        (item) =>
          item.product_id === productId
          && (boxQuantity === undefined
            || (item.box_quantity || 0) === (boxQuantity || 0)),
      );
      if (!stillInCart) return;

      try {
        await upsertCartMutation.mutateAsync({
          product_id: productId,
          quantity: nextQty,
          ...(boxQuantity ? { box_quantity: boxQuantity } : {}),
        });
      } catch (error) {
        if (isCartProductUnavailableError(error)) {
          dropCartLineLocally(productId, boxQuantity);
          try {
            await upsertCartMutation.mutateAsync({
              product_id: productId,
              quantity: 0,
              ...(boxQuantity ? { box_quantity: boxQuantity } : {}),
            });
          } catch {
            // already removed in UI
          }
          toast.message("Item removed — it is no longer available.");
          return;
        }
        showCartError(error, "Unable to update cart quantity.");
      }
    },
    [
      dropCartLineLocally,
      guestLines,
      isAuthenticated,
      items,
      persistGuestLines,
      queryClient,
      removeFromCart,
      upsertCartMutation,
    ],
  );

  const clearCart = useCallback(async () => {
    if (!isAuthenticated) {
      persistGuestLines([]);
      persistGuestCoupon(null);
      return;
    }
    try {
      await clearCartMutation.mutateAsync();
    } catch (error) {
      showCartError(error, "Unable to clear cart.");
    }
  }, [clearCartMutation, isAuthenticated, persistGuestCoupon, persistGuestLines]);

  const getQuantity = useCallback(
    (productId: string, boxQuantity?: number) => {
      const matched = items.filter((item) => {
        if (item.productId !== productId) return false;
        if (boxQuantity === undefined) return true;
        return (item.boxQuantity || 0) === boxQuantity;
      });
      return matched.reduce((sum, item) => sum + item.quantity, 0);
    },
    [items],
  );

  const openCheckoutModal = useCallback(() => setCheckoutModalOpen(true), []);
  const closeCheckoutModal = useCallback(() => setCheckoutModalOpen(false), []);

  const value = useMemo(
    () => ({
      items,
      hydrated:
        authHydrated
        && guestHydrated
        && (!isAuthenticated || !cartQuery.isLoading),
      isLoading:
        (isAuthenticated && cartQuery.isLoading)
        || upsertCartMutation.isPending
        || mergeGuestCartMutation.isPending
        || isMergingGuest,
      count,
      totalQuantity,
      subtotal,
      minOrderAmount,
      checkoutAllowed,
      isMergingGuest,
      isGuestFallback: useGuestFallback,
      couponId,
      couponCode,
      couponDiscount,
      grandTotal,
      applyCoupon,
      removeCoupon,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      getQuantity,
      checkoutModalOpen,
      openCheckoutModal,
      closeCheckoutModal,
    }),
    [
      items,
      authHydrated,
      guestHydrated,
      isAuthenticated,
      cartQuery.isLoading,
      upsertCartMutation.isPending,
      mergeGuestCartMutation.isPending,
      isMergingGuest,
      count,
      totalQuantity,
      subtotal,
      minOrderAmount,
      checkoutAllowed,
      useGuestFallback,
      couponId,
      couponCode,
      couponDiscount,
      grandTotal,
      applyCoupon,
      removeCoupon,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      getQuantity,
      checkoutModalOpen,
      openCheckoutModal,
      closeCheckoutModal,
    ],
  );

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }
  return context;
}

export type { CartItem };
