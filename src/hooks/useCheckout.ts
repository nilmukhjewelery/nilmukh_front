import axios from "axios";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  checkoutSummaryAPI,
  createPaymentOrderAPI,
  verifyPaymentAPI,
} from "@/services/api/checkoutAPI";
import type { CreatePaymentOrderPayload, VerifyPaymentPayload } from "@/types/Checkout";

export const checkoutKeys = {
  all: ["checkout"] as const,
  summary: (addressId: string) => [...checkoutKeys.all, "summary", addressId] as const,
};

export function getCheckoutErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (typeof message === "string" && message) return message;
    if (error.message) return error.message;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export function useCheckoutSummary(addressId?: string) {
  return useQuery({
    queryKey: checkoutKeys.summary(addressId ?? ""),
    queryFn: () => checkoutSummaryAPI(addressId!),
    enabled: !!addressId,
    select: (data) => data.summary,
    staleTime: 0,
    retry: false,
    refetchOnMount: "always",
    refetchOnWindowFocus: false,
  });
}

export function useCreatePaymentOrder() {
  return useMutation({
    mutationFn: (payload: CreatePaymentOrderPayload) => createPaymentOrderAPI(payload),
  });
}

export function useVerifyPayment() {
  return useMutation({
    mutationFn: (payload: VerifyPaymentPayload) => verifyPaymentAPI(payload),
  });
}
