import httpRequest from "@/services/httpRequest";
import type {
  ApplyCouponPayload,
  ApplyCouponResponse,
  AvailableCouponsResponse,
  RemoveCouponResponse,
  ValidateCouponResponse,
} from "@/types/Coupon";

export type GuestCouponCartItem = {
  product_id: string;
  quantity: number;
  price: number;
  box_quantity?: number;
};

export const listAvailableCouponsAPI = () =>
  httpRequest<AvailableCouponsResponse>({
    method: "GET",
    url: "/ecommerce/coupons/available",
  });

export const listGuestAvailableCouponsAPI = (
  storeId: string,
  items: GuestCouponCartItem[],
) =>
  httpRequest<AvailableCouponsResponse>({
    method: "POST",
    url: "/ecommerce/coupons/guest/available",
    data: { store_id: storeId, items },
  });

export const validateCouponAPI = (code: string) =>
  httpRequest<ValidateCouponResponse>({
    method: "POST",
    url: "/ecommerce/coupons/validate",
    data: { code },
  });

export const validateGuestCouponAPI = (
  storeId: string,
  items: GuestCouponCartItem[],
  payload: ApplyCouponPayload,
) =>
  httpRequest<ValidateCouponResponse>({
    method: "POST",
    url: "/ecommerce/coupons/guest/validate",
    data: { store_id: storeId, items, ...payload },
  });

export const applyCartCouponAPI = (payload: ApplyCouponPayload) =>
  httpRequest<ApplyCouponResponse>({
    method: "POST",
    url: "/ecommerce/cart/coupon",
    data: payload,
  });

export const removeCartCouponAPI = () =>
  httpRequest<RemoveCouponResponse>({
    method: "DELETE",
    url: "/ecommerce/cart/coupon",
  });
