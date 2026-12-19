import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  applyCartCouponAPI,
  listAvailableCouponsAPI,
  listGuestAvailableCouponsAPI,
  removeCartCouponAPI,
  validateCouponAPI,
  validateGuestCouponAPI,
  type GuestCouponCartItem,
} from "@/services/api/couponAPI";
import { cartKeys, getCartErrorMessage } from "@/hooks/useCart";
import { checkoutKeys } from "@/hooks/useCheckout";
import { requireStoreId } from "@/lib/storeConfig";
import type { ApplyCouponPayload } from "@/types/Coupon";

export const couponKeys = {
  all: ["coupons"] as const,
  available: () => [...couponKeys.all, "available"] as const,
  guestAvailable: (itemsKey: string) =>
    [...couponKeys.all, "guest-available", itemsKey] as const,
};

export function useAvailableCoupons(enabled = true) {
  return useQuery({
    queryKey: couponKeys.available(),
    queryFn: () => listAvailableCouponsAPI(),
    enabled,
  });
}

export function useGuestAvailableCoupons(
  items: GuestCouponCartItem[],
  enabled = true,
) {
  const itemsKey = JSON.stringify(items);
  return useQuery({
    queryKey: couponKeys.guestAvailable(itemsKey),
    queryFn: () => listGuestAvailableCouponsAPI(requireStoreId(), items),
    enabled: enabled && items.length > 0,
  });
}

export function useValidateCoupon() {
  return useMutation({
    mutationFn: (code: string) => validateCouponAPI(code),
  });
}

export function useValidateGuestCoupon() {
  return useMutation({
    mutationFn: ({
      items,
      payload,
    }: {
      items: GuestCouponCartItem[];
      payload: ApplyCouponPayload;
    }) => validateGuestCouponAPI(requireStoreId(), items, payload),
  });
}

export function useApplyCartCoupon() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ApplyCouponPayload) => applyCartCouponAPI(payload),
    onSuccess: (response) => {
      queryClient.setQueryData(cartKeys.summary(), response.cart);
      queryClient.invalidateQueries({ queryKey: couponKeys.available() });
      queryClient.invalidateQueries({ queryKey: checkoutKeys.all });
    },
  });
}

export function useRemoveCartCoupon() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => removeCartCouponAPI(),
    onSuccess: (response) => {
      queryClient.setQueryData(cartKeys.summary(), response.cart);
      queryClient.invalidateQueries({ queryKey: couponKeys.available() });
      queryClient.invalidateQueries({ queryKey: checkoutKeys.all });
    },
  });
}

export { getCartErrorMessage as getCouponErrorMessage };
