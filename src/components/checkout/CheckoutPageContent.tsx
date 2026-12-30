"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { MapPin } from "lucide-react";
import { CheckoutAddressSelector } from "@/components/checkout/CheckoutAddressSelector";
import { CheckoutSummaryPanel } from "@/components/checkout/CheckoutSummaryPanel";
import { CartCouponSection } from "@/components/cart/CartCouponSection";
import { CartStockConflictDialog } from "@/components/cart/CartStockConflictDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  PRODUCT_JEWEL_SHAPE,
  PRODUCT_JEWEL_SHAPE_MD,
  PRODUCT_JEWEL_SHAPE_SM,
} from "@/components/products/productJewelShape";
import { formatPrice, formatPriceDecimal } from "@/lib/formatPrice";
import {
  checkoutKeys,
  getCheckoutErrorMessage,
  useCheckoutSummary,
  useCreatePaymentOrder,
  useVerifyPayment,
} from "@/hooks/useCheckout";
import { useGetMyAddresses } from "@/hooks/useCustomerAddress";
import { useRazorpay } from "@/hooks/useRazorpay";
import { cartKeys } from "@/hooks/useCart";
import { orderKeys } from "@/hooks/useOrder";
import { getDefaultCustomerAddressId, sortCustomerAddresses } from "@/lib/formatCustomerAddress";
import { buildQuickCheckoutAuthUrl } from "@/lib/authRedirect";
import { clearGuestCart } from "@/lib/guestCart";
import { clearGuestCoupon } from "@/lib/guestCoupon";
import { isRecoveredPaymentOrder } from "@/types/Checkout";
import type { CartSummary } from "@/types/Cart";
import { isValidGstNumber, normalizeGstNumber } from "@/lib/gstin";
import {
  cartItemToAnalyticsItem,
  trackAddPaymentInfo,
  trackBeginCheckout,
} from "@/lib/analytics";
import {
  isCheckoutStockError,
  parseCheckoutStockConflicts,
  type CartStockConflict,
} from "@/lib/cartStockConflict";
import { cn } from "@/lib/utils";
import { useAuth } from "@/provider/AuthProvider";
import { useCart } from "@/provider/CartProvider";

/** Prevents post-order /cart/merge from re-adding already-purchased guest lines. */
function discardGuestCartAfterOrder() {
  clearGuestCart();
  clearGuestCoupon();
}

export function CheckoutPageContent() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { hydrated: authHydrated, isAuthenticated, user } = useAuth();
  const { data: addresses, isLoading: addressesLoading } = useGetMyAddresses(
    authHydrated && isAuthenticated,
  );

  const [selectedAddressId, setSelectedAddressId] = useState<string>();
  const [isGst, setIsGst] = useState(false);
  const [gstNumber, setGstNumber] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [isPaying, setIsPaying] = useState(false);

  const sortedAddresses = useMemo(
    () => sortCustomerAddresses(addresses ?? []),
    [addresses],
  );

  const {
    data: summaryData,
    isLoading: summaryLoading,
    isError: summaryError,
    error: summaryFetchError,
    refetch: refetchSummary,
  } = useCheckoutSummary(selectedAddressId);

  const summary = summaryError ? undefined : summaryData;

  const createPaymentOrderMutation = useCreatePaymentOrder();
  const verifyPaymentMutation = useVerifyPayment();
  const { openRazorpay } = useRazorpay();
  const { items: cartItems, couponCode, subtotal: cartSubtotal, checkoutAllowed, minOrderAmount } = useCart();
  const beginCheckoutTracked = useRef(false);
  const dismissedStockKeyRef = useRef<string | null>(null);
  const [stockOpen, setStockOpen] = useState(false);
  const [stockConflicts, setStockConflicts] = useState<CartStockConflict[]>([]);
  const needsAddress = !addressesLoading && sortedAddresses.length === 0;

  const openStockModal = (error: unknown) => {
    const conflicts = parseCheckoutStockConflicts(error, cartItems);
    if (!conflicts?.length) return false;
    setStockConflicts(conflicts);
    setStockOpen(true);
    return true;
  };

  const stockErrorKey = (error: unknown) =>
    `${selectedAddressId ?? ""}:${getCheckoutErrorMessage(error, "stock")}`;

  useEffect(() => {
    if (authHydrated && !isAuthenticated) {
      router.replace(buildQuickCheckoutAuthUrl("/checkout"));
    }
  }, [authHydrated, isAuthenticated, router]);

  useEffect(() => {
    if (!summary || beginCheckoutTracked.current || cartItems.length === 0) return;
    beginCheckoutTracked.current = true;
    trackBeginCheckout(
      cartItems.map(cartItemToAnalyticsItem),
      summary.grand_total,
      couponCode,
    );
  }, [summary, cartItems, couponCode]);

  useEffect(() => {
    if (!selectedAddressId && sortedAddresses.length > 0) {
      setSelectedAddressId(getDefaultCustomerAddressId(sortedAddresses));
    }
  }, [selectedAddressId, sortedAddresses]);

  useEffect(() => {
    dismissedStockKeyRef.current = null;
  }, [selectedAddressId]);

  useEffect(() => {
    if (!selectedAddressId || !summaryError || stockOpen) return;

    if (isCheckoutStockError(summaryFetchError)) {
      if (dismissedStockKeyRef.current === stockErrorKey(summaryFetchError)) return;
      openStockModal(summaryFetchError);
      return;
    }

    toast.error(
      getCheckoutErrorMessage(summaryFetchError, "Unable to load checkout."),
    );
    void queryClient.invalidateQueries({ queryKey: cartKeys.summary() });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedAddressId, summaryError, summaryFetchError, stockOpen, cartItems]);

  useEffect(() => {
    if (summary && !summaryError) {
      dismissedStockKeyRef.current = null;
    }
  }, [summary, summaryError]);

  const handlePayNow = async () => {
    if (!selectedAddressId || !summary?.checkout_allowed) return;

    const gstValue = isGst ? normalizeGstNumber(gstNumber) : "";
    const companyValue = isGst ? companyName.trim() : "";
    if (isGst) {
      if (!companyValue) {
        toast.error("Enter company name for GST billing.");
        return;
      }
      if (!isValidGstNumber(gstValue)) {
        toast.error("Enter a valid 15-character GSTIN.");
        return;
      }
    }

    setIsPaying(true);

    try {
      const paymentOrder = await createPaymentOrderMutation.mutateAsync({
        addressId: selectedAddressId,
        is_gst: isGst,
        gst_number: isGst ? gstValue : null,
        company_name: isGst ? companyValue : null,
      });

      if (isRecoveredPaymentOrder(paymentOrder)) {
        discardGuestCartAfterOrder();
        await queryClient.invalidateQueries({ queryKey: cartKeys.summary() });
        await queryClient.invalidateQueries({ queryKey: orderKeys.list() });
        setIsPaying(false);
        router.push(`/order-success/${paymentOrder.orderId}`);
        return;
      }

      trackAddPaymentInfo(summary.grand_total, "razorpay");

      await openRazorpay({
        key: paymentOrder.key,
        amount: paymentOrder.amount,
        orderId: paymentOrder.razorpayOrderId,
        customerName: user?.name,
        customerPhone: user?.mobile,
        onSuccess: async (response) => {
          try {
            const result = await verifyPaymentMutation.mutateAsync({
              addressId: selectedAddressId,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            discardGuestCartAfterOrder();
            await queryClient.invalidateQueries({ queryKey: cartKeys.summary() });
            await queryClient.invalidateQueries({ queryKey: orderKeys.list() });
            setIsPaying(false);
            router.push(`/order-success/${result.orderId}`);
          } catch (error) {
            setIsPaying(false);
            toast.error(
              getCheckoutErrorMessage(error, "Payment verification failed."),
            );
          }
        },
        onDismiss: () => setIsPaying(false),
      });
    } catch (error) {
      setIsPaying(false);
      if (isCheckoutStockError(error)) {
        openStockModal(error);
        return;
      }
      toast.error(getCheckoutErrorMessage(error, "Unable to start payment."));
      void queryClient.invalidateQueries({ queryKey: cartKeys.summary() });
      if (selectedAddressId) {
        void queryClient.invalidateQueries({
          queryKey: checkoutKeys.summary(selectedAddressId),
        });
      }
    }
  };

  if (!authHydrated || !isAuthenticated) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-eyoliz-ivory">
        <p className="text-sm text-eyoliz-black/50">Loading…</p>
      </div>
    );
  }

  const gstInvalid = isGst && (!companyName.trim() || !isValidGstNumber(gstNumber));
  const payDisabled = !selectedAddressId || !summary?.checkout_allowed || gstInvalid;
  const isPaymentBusy = isPaying || createPaymentOrderMutation.isPending;

  return (
    <>
      <div className="relative bg-white py-5 pb-24 sm:py-6 sm:pb-24 lg:py-8 lg:pb-12">

        <div className="site-container relative">
          <div className="mb-3 flex flex-wrap items-start gap-2.5 border-b border-eyoliz-gold/20 pb-3 sm:mb-4 sm:gap-3 sm:pb-4">
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
              <div
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center border border-eyoliz-gold/30 bg-eyoliz-champagne/50 sm:size-10",
                  PRODUCT_JEWEL_SHAPE_SM,
                )}
              >
                <MapPin className="size-4 text-eyoliz-gold-dark sm:size-[18px]" strokeWidth={1.5} />
              </div>
              <div className="min-w-0">
                <h1 className="font-mono text-xl text-eyoliz-black sm:text-2xl lg:text-3xl">
                  Checkout
                </h1>
                <p className="mt-0.5 text-[11px] leading-snug text-eyoliz-black/50 sm:text-xs">
                  Select delivery address and review your order before payment.
                </p>
              </div>
            </div>
          </div>

          <div className="grid w-full items-start gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(400px,0.85fr)] lg:gap-8">
            <div
              className={cn(
                "min-w-0 w-full bg-eyoliz-gold/40 p-px drop-shadow-[0_8px_28px_rgba(22,22,22,0.06)]",
                PRODUCT_JEWEL_SHAPE,
              )}
            >
              <div
                className={cn(
                  "overflow-hidden bg-eyoliz-white p-3.5 sm:p-4 lg:p-5",
                  PRODUCT_JEWEL_SHAPE,
                )}
              >
                {addressesLoading ? (
                  <div className="flex justify-center py-6 sm:py-4">
                    <NilmukhLoader className="size-6 text-eyoliz-gold-dark"/>
                  </div>
                ) : (
                  <CheckoutAddressSelector
                    addresses={sortedAddresses}
                    selectedAddressId={selectedAddressId}
                    onSelect={setSelectedAddressId}
                  />
                )}

                <div className="mt-4 border-t border-eyoliz-beige/70 pt-4">
                  <label className="flex cursor-pointer items-start gap-3">
                    <input
                      type="checkbox"
                      checked={isGst}
                      onChange={(event) => setIsGst(event.target.checked)}
                      className="mt-0.5 size-4 shrink-0 accent-eyoliz-gold-dark"
                    />
                    <span>
                      <span className="block text-sm font-medium text-eyoliz-black">
                        GST Include
                      </span>
                      <span className="mt-0.5 block text-[11px] leading-snug text-eyoliz-black/45">
                        Tick this to add GST number and company name on your bill.
                      </span>
                    </span>
                  </label>

                  {isGst ? (
                    <div className="mt-3 space-y-3">
                      <div>
                        <label className="mb-1.5 block text-[10px] font-medium tracking-[0.14em] text-eyoliz-mauve uppercase">
                          Company name
                        </label>
                        <Input
                          value={companyName}
                          onChange={(event) => setCompanyName(event.target.value)}
                          maxLength={200}
                          placeholder="Registered company name"
                          className={cn(
                            "h-10 border-eyoliz-beige/80 bg-eyoliz-ivory/50",
                            PRODUCT_JEWEL_SHAPE_SM,
                          )}
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 flex items-center gap-1.5 text-[10px] font-medium tracking-[0.14em] text-eyoliz-mauve uppercase">
                          <svg
                            viewBox="0 0 24 24"
                            className="size-3"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            aria-hidden="true"
                          >
                            <path d="M6 3h12v18l-2-1.5L14 21l-2-1.5L10 21l-2-1.5L6 21V3z" />
                            <path d="M9 8h6M9 12h6" />
                          </svg>
                          GST number
                        </label>
                        <Input
                          value={gstNumber}
                          onChange={(event) =>
                            setGstNumber(normalizeGstNumber(event.target.value).slice(0, 15))
                          }
                          maxLength={15}
                          autoComplete="off"
                          spellCheck={false}
                          placeholder="22AAAAA0000A1Z5"
                          className={cn(
                            "h-10 border-eyoliz-beige/80 bg-eyoliz-ivory/50 font-mono tracking-[0.12em] uppercase",
                            PRODUCT_JEWEL_SHAPE_SM,
                          )}
                          aria-invalid={gstNumber.length > 0 && !isValidGstNumber(gstNumber)}
                        />
                        {gstNumber.length > 0 && !isValidGstNumber(gstNumber) ? (
                          <p className="mt-1 text-[11px] text-red-600">
                            Enter a valid 15-character GSTIN.
                          </p>
                        ) : null}
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div
                className={cn(
                  "bg-eyoliz-gold/40 p-px drop-shadow-[0_8px_28px_rgba(22,22,22,0.06)]",
                  PRODUCT_JEWEL_SHAPE,
                )}
              >
                <div
                  className={cn(
                    "bg-eyoliz-white p-3.5 sm:p-4",
                    PRODUCT_JEWEL_SHAPE,
                  )}
                >
                  <p className="mb-2 font-mono text-xs font-medium tracking-wider text-eyoliz-black/60 uppercase">
                    Coupons & Offers
                  </p>
                  <CartCouponSection />
                </div>
              </div>

              <CheckoutSummaryPanel
                summary={summary}
                previewItems={cartItems}
                previewSubtotal={cartSubtotal}
                previewCheckoutAllowed={checkoutAllowed}
                previewMinOrderAmount={minOrderAmount}
                needsAddress={needsAddress}
                isLoading={Boolean(selectedAddressId) && summaryLoading}
                isPaying={isPaymentBusy}
                onPayNow={handlePayNow}
                payDisabled={payDisabled}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-eyoliz-beige/80 bg-eyoliz-white/95 px-4 py-3 shadow-[0_-8px_32px_rgba(17,17,17,0.08)] backdrop-blur-sm lg:hidden">
        <div className="mx-auto flex max-w-[1440px] items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold tracking-[0.12em] text-eyoliz-black/45 uppercase">
              {summary ? "Grand Total" : "Subtotal"}
            </p>
            <p className="font-mono text-lg font-semibold text-eyoliz-black">
              {summary
                ? formatPriceDecimal(summary.grand_total)
                : formatPriceDecimal(cartSubtotal)}
            </p>
          </div>
          <Button
            type="button"
            disabled={
              needsAddress
                ? false
                : payDisabled || isPaymentBusy || summaryLoading
            }
            onClick={() => {
              if (needsAddress) {
                router.push("/account/addresses/new?redirect=/checkout");
                return;
              }
              void handlePayNow();
            }}
            className={cn(
              "h-10 shrink-0 px-5 text-[10px] font-semibold tracking-[0.12em] uppercase sm:h-11 sm:px-6 sm:text-[11px]",
              PRODUCT_JEWEL_SHAPE_MD,
              needsAddress || summary?.checkout_allowed
                ? "bg-eyoliz-black text-eyoliz-white hover:bg-eyoliz-charcoal"
                : "cursor-not-allowed bg-eyoliz-black/35 text-eyoliz-white/80",
            )}
          >
            {isPaymentBusy ? (
              <>
                <NilmukhLoader className="mr-1.5 size-3.5"/>
                Processing…
              </>
            ) : needsAddress ? (
              "Add address"
            ) : (
              "Pay Now"
            )}
          </Button>
        </div>
      </div>

      <CartStockConflictDialog
        open={stockOpen}
        conflicts={stockConflicts}
        onOpenChange={(next) => {
          setStockOpen(next);
          if (!next) {
            setStockConflicts([]);
            if (summaryFetchError && isCheckoutStockError(summaryFetchError)) {
              dismissedStockKeyRef.current = stockErrorKey(summaryFetchError);
            }
          }
        }}
        onSaved={async () => {
          setStockConflicts([]);
          dismissedStockKeyRef.current = null;

          queryClient.removeQueries({ queryKey: checkoutKeys.all });

          await queryClient.invalidateQueries({ queryKey: cartKeys.summary() });
          await queryClient.refetchQueries({ queryKey: cartKeys.summary() });

          const cart = queryClient.getQueryData<CartSummary>(cartKeys.summary());
          if (!cart || cart.items.length === 0 || !cart.checkout_allowed) {
            toast.message(
              !cart || cart.items.length === 0
                ? "Your cart is empty."
                : `Minimum order is ${formatPrice(cart.min_order_amount)}. Add more items to continue.`,
            );
            router.replace("/cart");
            return;
          }

          if (selectedAddressId) {
            const result = await refetchSummary();
            if (result.error || !result.data?.checkout_allowed) {
              if (isCheckoutStockError(result.error)) {
                openStockModal(result.error);
                return;
              }
              if (!result.data?.checkout_allowed) {
                toast.message(
                  `Minimum order is ${formatPrice(result.data?.min_order_amount ?? cart.min_order_amount)}. Add more items to continue.`,
                );
                router.replace("/cart");
              }
            }
          }
        }}
      />
    </>
  );
}
