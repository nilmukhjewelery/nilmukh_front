import type { CartLineItem } from "@/types/Cart";
import type { CustomerAddress } from "@/types/CustomerAddress";

export type CheckoutTotals = {
  subtotal: number;
  shipping: number;
  discount: number;
  discount_percent?: number;
  tax: number;
  taxable?: number;
  tax_percent?: number;
  grand_total: number;
  free_shipping?: boolean;
};

export type CheckoutSummary = {
  cart_id: string;
  address: CustomerAddress;
  items?: CartLineItem[];
  item_count?: number;
  total_quantity?: number;
  subtotal: number;
  shipping: number;
  discount: number;
  discount_percent?: number;
  coupon_id?: string | null;
  coupon_code?: string | null;
  coupon_discount?: number;
  tax: number;
  taxable?: number;
  tax_percent?: number;
  grand_total: number;
  free_shipping?: boolean;
  min_order_amount: number;
  checkout_allowed: boolean;
};

export type CheckoutSummaryResponse = {
  summary: CheckoutSummary;
};

export type RazorpayPaymentOrderResponse = {
  key: string;
  amount: number;
  currency: string;
  razorpayOrderId: string;
  paymentTransactionId: string;
};

export type CreatePaymentOrderPayload = {
  addressId: string;
  is_gst?: boolean;
  gst_number?: string | null;
  company_name?: string | null;
  influencer_code?: string | null;
};

export type RecoveredPaymentOrderResponse = {
  recovered: true;
  success: true;
  orderId: string;
  orderNumber: string;
};

export type CreatePaymentOrderResponse =
  | RazorpayPaymentOrderResponse
  | RecoveredPaymentOrderResponse;

export function isRecoveredPaymentOrder(
  response: CreatePaymentOrderResponse,
): response is RecoveredPaymentOrderResponse {
  return "recovered" in response;
}

export type VerifyPaymentResponse = {
  success: boolean;
  orderId: string;
  orderNumber: string;
  alreadyProcessed?: boolean;
};

export type VerifyPaymentPayload = {
  addressId: string;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

export type PaymentStatusResponse = {
  status: "success" | "pending" | string;
  orderId?: string;
  orderNumber?: string;
};
