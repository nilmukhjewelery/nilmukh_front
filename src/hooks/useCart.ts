import axios from "axios";
import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import {
  clearCartAPI,
  listCartAPI,
  mergeGuestCartAPI,
  upsertCartItemAPI,
} from "@/services/api/cartAPI";
import { checkoutKeys } from "@/hooks/useCheckout";
import type { CartSummary, MergeGuestCartPayload, UpsertCartItemPayload } from "@/types/Cart";

export const cartKeys = {
  all: ["cart"] as const,
  /** GET /ecommerce/cart — list cart summary */
  summary: () => [...cartKeys.all, "summary"] as const,
};

/** Refetch list-cart + related checkout/coupon queries after cart mutations. */
export function invalidateCartListQueries(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: cartKeys.summary() });
  void queryClient.invalidateQueries({ queryKey: checkoutKeys.all });
  // Matches couponKeys.all — avoid importing useCoupon (circular with cartKeys).
  void queryClient.invalidateQueries({ queryKey: ["coupons"] });
}

const removedLineKeys = new Set<string>();

function lineKey(productId: string, boxQuantity?: number | null) {
  return `${productId}:${Number(boxQuantity) || 0}`;
}

export function markCartLineRemoved(productId: string, boxQuantity?: number) {
  removedLineKeys.add(lineKey(productId, boxQuantity));
}

export function unmarkCartLineRemoved(productId: string, boxQuantity?: number) {
  removedLineKeys.delete(lineKey(productId, boxQuantity));
}

function withoutRemovedLines(cart: CartSummary): CartSummary {
  if (removedLineKeys.size === 0) return cart;

  const items = cart.items.filter(
    (item) => !removedLineKeys.has(lineKey(item.product_id, item.box_quantity)),
  );
  if (items.length === cart.items.length) return cart;

  const total_quantity = items.reduce((sum, item) => sum + (item.quantity || 0), 0);
  const subtotal = Number(
    items.reduce((sum, item) => sum + (item.line_total || 0), 0).toFixed(2),
  );
  const coupon_discount = Number(cart.coupon_discount) || 0;
  const payable = Math.max(0, subtotal - coupon_discount);

  return {
    ...cart,
    items,
    item_count: items.length,
    total_quantity,
    subtotal,
    grand_total: payable,
    checkout_allowed: payable >= (cart.min_order_amount || 0),
  };
}

export function getCartErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (typeof message === "string" && message) return message;
    if (error.message) return error.message;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export function isCartProductUnavailableError(error: unknown): boolean {
  if (!axios.isAxiosError(error)) return false;

  const code = String(error.response?.data?.code ?? "").toLowerCase();
  const message = String(error.response?.data?.message ?? "").toLowerCase();

  return (
    error.response?.status === 404
    || code === "not_found"
    || code === "out_of_stock"
    || message.includes("product not found")
    || message.includes("out of stock")
  );
}

export function useGetCart(enabled = true) {
  return useQuery({
    queryKey: cartKeys.summary(),
    queryFn: async () => withoutRemovedLines((await listCartAPI()).cart),
    enabled,
  });
}

export function useUpsertCartItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpsertCartItemPayload) => upsertCartItemAPI(payload),
    onSuccess: (_response, variables) => {
      if (variables.quantity === 0) {
        markCartLineRemoved(variables.product_id, variables.box_quantity);
      } else {
        unmarkCartLineRemoved(variables.product_id, variables.box_quantity);
      }
      // POST returns line action only — refresh cart from GET /ecommerce/cart.
      invalidateCartListQueries(queryClient);
    },
  });
}

export function useMergeGuestCart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: MergeGuestCartPayload) => mergeGuestCartAPI(payload),
    onSuccess: (response) => {
      removedLineKeys.clear();
      queryClient.setQueryData(cartKeys.summary(), response.cart);
      invalidateCartListQueries(queryClient);
    },
  });
}

export function useClearCart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: clearCartAPI,
    onSuccess: (response) => {
      removedLineKeys.clear();
      queryClient.setQueryData(cartKeys.summary(), response.cart);
      invalidateCartListQueries(queryClient);
    },
  });
}
