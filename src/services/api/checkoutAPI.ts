import httpRequest from "@/services/httpRequest";
import { clearInfluencerCode, readInfluencerCode } from "@/lib/influencerCode";
import type {
  CheckoutSummaryResponse,
  CreatePaymentOrderPayload,
  CreatePaymentOrderResponse,
  VerifyPaymentPayload,
  VerifyPaymentResponse,
} from "@/types/Checkout";

const CHECKOUT_BASE = "/ecommerce/checkout";
const PAYMENTS_BASE = "/ecommerce/payments";

export const checkoutSummaryAPI = (addressId: string) =>
  httpRequest<CheckoutSummaryResponse>({
    method: "POST",
    url: CHECKOUT_BASE,
    data: { addressId },
  });

/** Backup attach path: pass influencer_code if still in localStorage. */
export const createPaymentOrderAPI = (payload: CreatePaymentOrderPayload) => {
  const influencerCode = readInfluencerCode();
  return httpRequest<CreatePaymentOrderResponse>({
    method: "POST",
    url: `${PAYMENTS_BASE}/create-order`,
    data: {
      ...payload,
      ...(influencerCode ? { influencer_code: influencerCode } : {}),
    },
  }).then((response) => {
    // Drop code after successful create-order (linked or already linked / invalid).
    if (influencerCode) clearInfluencerCode();
    return response;
  });
};

export const verifyPaymentAPI = (payload: VerifyPaymentPayload) =>
  httpRequest<VerifyPaymentResponse>({
    method: "POST",
    url: `${PAYMENTS_BASE}/verify`,
    data: payload,
  });
