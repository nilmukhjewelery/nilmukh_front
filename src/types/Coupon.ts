export type AvailableCoupon = {
  id: string;
  code: string;
  title: string;
  description?: string | null;
  scope: "general" | "product" | "category" | "category_type" | "party" | "influencer";
  priority: number;
  discount_type: "percent" | "flat";
  discount_value: number;
  max_discount_amount?: number | null;
  min_order_amount?: number;
  starts_at?: string | null;
  ends_at?: string | null;
  is_auto_apply: boolean;
  discount_amount: number;
  eligible_subtotal: number;
};

export type AvailableCouponsResponse = {
  cart_subtotal: number;
  applied_coupon_id: string | null;
  available: AvailableCoupon[];
  best_auto: AvailableCoupon | null;
};

export type ValidateCouponResponse = {
  valid: boolean;
  coupon: {
    id: string;
    code: string;
    title: string;
    scope: string;
    discount_type: "percent" | "flat";
    discount_value: number;
    max_discount_amount?: number | null;
  };
  discount_amount: number;
  eligible_subtotal: number;
  cart_subtotal: number;
  payable_preview: number;
};

export type ApplyCouponPayload = {
  code?: string;
  coupon_id?: string;
};

export type ApplyCouponResponse = {
  message: string;
  discount_amount: number;
  coupon: {
    id: string;
    code: string;
    title: string;
  };
  cart: import("@/types/Cart").CartSummary;
};

export type RemoveCouponResponse = {
  message: string;
  cart: import("@/types/Cart").CartSummary;
};
