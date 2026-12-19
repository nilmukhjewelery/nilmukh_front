"use client";

import { useCallback } from "react";
import { toast } from "sonner";
import { loadRazorpayScript, type RazorpaySuccessResponse } from "@/lib/razorpay";

type OpenRazorpayArgs = {
  key: string;
  amount: number;
  orderId: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  onSuccess: (response: RazorpaySuccessResponse) => void | Promise<void>;
  onDismiss?: () => void;
};

export function useRazorpay() {
  const openRazorpay = useCallback(async ({
    key,
    amount,
    orderId,
    customerName,
    customerEmail,
    customerPhone,
    onSuccess,
    onDismiss,
  }: OpenRazorpayArgs) => {
    const loaded = await loadRazorpayScript();
    if (!loaded || !window.Razorpay) {
      toast.error("Unable to load payment gateway. Please try again.");
      return;
    }

    const razorpay = new window.Razorpay({
      key,
      amount,
      currency: "INR",
      name: "Nilmukh Fine Jewellery",
      description: "Order payment",
      order_id: orderId,
      prefill: {
        name: customerName || "",
        email: customerEmail || "",
        contact: customerPhone || "",
      },
      theme: { color: "#c98a8a" },
      handler: async (response: RazorpaySuccessResponse) => {
        try {
          await onSuccess(response);
        } catch {
          toast.error("Payment verification failed. Contact support if amount was deducted.");
        }
      },
      modal: {
        escape: false,
        confirm_close: true,
        ondismiss: () => {
          onDismiss?.();
          toast.message("Payment cancelled");
        },
      },
    });

    razorpay.open();
  }, []);

  return { openRazorpay };
}
