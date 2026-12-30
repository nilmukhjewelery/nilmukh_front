"use client";

import Image from "next/image";
import {
  NilmukhArrowRightIcon as ArrowRight,
  NilmukhChevronDownIcon as ChevronDown,
  NilmukhChevronUpIcon as ChevronUp,
  NilmukhCardIcon as CreditCard,
  NilmukhEyeIcon as Eye,
  NilmukhPinIcon as MapPin,
  NilmukhShieldIcon as ShieldCheck,
  NilmukhBagIcon as ShoppingBag,
  NilmukhUserIcon as User,
  NilmukhCloseIcon as X,
} from "@/components/shared/NilmukhIcons";
import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft, CheckCircle2, EyeOff, Gift, Lock } from "lucide-react";
import { z } from "zod";
import { NilmukhLogo } from "@/components/shared/NilmukhLogo";
import { CheckoutAddressSelector } from "@/components/checkout/CheckoutAddressSelector";
import { IncludedGstRows } from "@/components/checkout/IncludedGstRows";
import { CustomerAddressForm } from "@/components/account/CustomerAddressForm";
import { CartCouponSection } from "@/components/cart/CartCouponSection";
import { CartStockConflictDialog } from "@/components/cart/CartStockConflictDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  PRODUCT_JEWEL_SHAPE_MD,
  PRODUCT_JEWEL_SHAPE_SM,
  PRODUCT_JEWEL_SHAPE_XS,
} from "@/components/products/productJewelShape";
import { calculateCartBenefits } from "@/lib/cartConstants";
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
import {
  getApiErrorMessage,
  useLoginWithPassword,
  useQuickContinue,
} from "@/hooks/useEcommerceAuth";
import { getDefaultCustomerAddressId, sortCustomerAddresses } from "@/lib/formatCustomerAddress";
import { clearGuestCart } from "@/lib/guestCart";
import { clearGuestCoupon } from "@/lib/guestCoupon";
import { isValidIndianMobile, normalizeMobile } from "@/lib/phoneUtils";
import { isRecoveredPaymentOrder } from "@/types/Checkout";
import type { CartItem, CartSummary } from "@/types/Cart";
import { isValidGstNumber, normalizeGstNumber } from "@/lib/gstin";
import {
  cartItemToAnalyticsItem,
  trackAddPaymentInfo,
  trackBeginCheckout,
  trackLogin,
  trackSignUp,
} from "@/lib/analytics";
import {
  isCheckoutStockError,
  parseCheckoutStockConflicts,
  type CartStockConflict,
} from "@/lib/cartStockConflict";
import { cn } from "@/lib/utils";
import { useAuth } from "@/provider/AuthProvider";
import { useCart } from "@/provider/CartProvider";

const quickAuthSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(200, "Name is too long."),
  mobile: z
    .string()
    .transform(normalizeMobile)
    .refine(isValidIndianMobile, "Enter a valid 10-digit mobile number."),
});

function discardGuestCartAfterOrder() {
  clearGuestCart();
  clearGuestCoupon();
}

function ModalCartItemsList({
  items,
  maxHeightClass = "max-h-72",
}: {
  items: CartItem[];
  maxHeightClass?: string;
}) {
  if (items.length === 0) return null;
  return (
    <div className={cn("space-y-2.5 overflow-y-auto pr-1", maxHeightClass)}>
      {items.map((item) => (
        <div
          key={`${item.productId}:${item.boxQuantity}`}
          className="flex items-center gap-3 rounded-xl border border-eyoliz-beige/60 bg-white/90 p-2.5 shadow-2xs"
        >
          <div
            className={cn(
              "relative size-14 shrink-0 overflow-hidden border border-eyoliz-beige bg-eyoliz-ivory sm:size-15",
              PRODUCT_JEWEL_SHAPE_SM,
            )}
          >
            {item.image ? (
              <Image
                src={item.image}
                alt={item.name}
                fill
                className="object-cover"
                sizes="60px"
              />
            ) : null}
          </div>
          <div className="min-w-0 flex-1">
            <p className="line-clamp-2 text-xs font-medium leading-snug text-eyoliz-black sm:text-[13px]">
              {item.name}
            </p>
            <p className="mt-1 text-[11px] text-eyoliz-black/55">
              Qty {item.quantity} × {formatPriceDecimal(item.price)}
            </p>
          </div>
          <p
            className={cn(
              "shrink-0 bg-eyoliz-pink/65 px-2.5 py-1 font-mono text-xs font-semibold text-eyoliz-black sm:text-[13px]",
              PRODUCT_JEWEL_SHAPE_XS,
            )}
          >
            {formatPriceDecimal(item.price * item.quantity)}
          </p>
        </div>
      ))}
    </div>
  );
}

export function CheckoutModal() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { hydrated: authHydrated, isAuthenticated, user, setSession } = useAuth();
  const {
    items: cartItems,
    totalQuantity,
    subtotal: cartSubtotal,
    couponCode,
    couponDiscount,
    grandTotal: cartGrandTotal,
    checkoutAllowed,
    minOrderAmount,
    checkoutModalOpen,
    closeCheckoutModal,
  } = useCart();

  // Auth step state (when not logged in)
  const quickContinueMutation = useQuickContinue();
  const loginMutation = useLoginWithPassword();
  const [authMode, setAuthMode] = useState<"quick" | "password">("quick");
  const [authName, setAuthName] = useState("");
  const [authMobile, setAuthMobile] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Checkout step state (when logged in)
  const { data: addresses, isLoading: addressesLoading } = useGetMyAddresses(
    checkoutModalOpen && authHydrated && isAuthenticated,
  );
  const sortedAddresses = useMemo(
    () => sortCustomerAddresses(addresses ?? []),
    [addresses],
  );
  const [selectedAddressId, setSelectedAddressId] = useState<string>();
  const effectiveAddressId = useMemo(() => {
    if (selectedAddressId && sortedAddresses.some((a) => a.id === selectedAddressId)) {
      return selectedAddressId;
    }
    return getDefaultCustomerAddressId(sortedAddresses);
  }, [selectedAddressId, sortedAddresses]);
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [isGst, setIsGst] = useState(false);
  const [gstNumber, setGstNumber] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [isPaying, setIsPaying] = useState(false);
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);

  const {
    data: summaryData,
    isLoading: summaryLoading,
    isError: summaryError,
    error: summaryFetchError,
    refetch: refetchSummary,
  } = useCheckoutSummary(
    checkoutModalOpen && isAuthenticated ? effectiveAddressId : undefined,
  );
  const summary = summaryError ? undefined : summaryData;

  const createPaymentOrderMutation = useCreatePaymentOrder();
  const verifyPaymentMutation = useVerifyPayment();
  const { openRazorpay } = useRazorpay();

  const beginCheckoutTracked = useRef(false);
  const dismissedStockKeyRef = useRef<string | null>(null);
  const [stockOpen, setStockOpen] = useState(false);
  const [stockConflicts, setStockConflicts] = useState<CartStockConflict[]>([]);

  const needsAddress = !addressesLoading && sortedAddresses.length === 0;
  const isPaymentBusy = isPaying || createPaymentOrderMutation.isPending;

  // Lock body scroll while modal is open
  useEffect(() => {
    if (!checkoutModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [checkoutModalOpen]);

  const handleClose = () => {
    setShowAddAddress(false);
    setMobileSummaryOpen(false);
    setAuthError(null);
    beginCheckoutTracked.current = false;
    closeCheckoutModal();
  };

  // Close on Escape unless payment is processing
  useEffect(() => {
    if (!checkoutModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isPaymentBusy && !stockOpen) {
        setShowAddAddress(false);
        setMobileSummaryOpen(false);
        setAuthError(null);
        beginCheckoutTracked.current = false;
        closeCheckoutModal();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [checkoutModalOpen, isPaymentBusy, stockOpen, closeCheckoutModal]);

  useEffect(() => {
    dismissedStockKeyRef.current = null;
  }, [effectiveAddressId]);

  // Analytics tracking
  useEffect(() => {
    if (!checkoutModalOpen || !summary || beginCheckoutTracked.current || cartItems.length === 0) {
      return;
    }
    beginCheckoutTracked.current = true;
    trackBeginCheckout(
      cartItems.map(cartItemToAnalyticsItem),
      summary.grand_total,
      couponCode,
    );
  }, [checkoutModalOpen, summary, cartItems, couponCode]);

  const openStockModal = (error: unknown) => {
    const conflicts = parseCheckoutStockConflicts(error, cartItems);
    if (!conflicts?.length) return false;
    setStockConflicts(conflicts);
    setStockOpen(true);
    return true;
  };

  const stockErrorKey = (error: unknown) =>
    `${effectiveAddressId ?? ""}:${getCheckoutErrorMessage(error, "stock")}`;

  useEffect(() => {
    if (!checkoutModalOpen || !isAuthenticated || !effectiveAddressId || !summaryError || stockOpen) {
      return;
    }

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
  }, [checkoutModalOpen, isAuthenticated, effectiveAddressId, summaryError, summaryFetchError, stockOpen, cartItems]);

  useEffect(() => {
    if (summary && !summaryError) {
      dismissedStockKeyRef.current = null;
    }
  }, [summary, summaryError]);

  if (!checkoutModalOpen || typeof document === "undefined") return null;

  const previewBenefits = calculateCartBenefits(cartSubtotal, couponDiscount);
  const displayGrandTotal = summary
    ? summary.grand_total
    : cartGrandTotal != null
      ? cartGrandTotal
      : previewBenefits.grandTotal;

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (authMode === "quick") {
      const parsed = quickAuthSchema.safeParse({
        name: authName,
        mobile: authMobile,
      });
      if (!parsed.success) {
        setAuthError(parsed.error.issues[0]?.message ?? "Please check your details.");
        return;
      }

      try {
        const result = await quickContinueMutation.mutateAsync({
          phoneNumber: parsed.data.mobile,
          name: parsed.data.name.trim(),
        });
        await setSession(result.token, result.customer);
        if (result.is_new_customer) {
          trackSignUp("mobile");
        } else {
          trackLogin("mobile");
        }
        toast.success("Signed in! Complete your delivery details.");
      } catch (err) {
        setAuthError(getApiErrorMessage(err, "Unable to continue checkout."));
      }
      return;
    }

    const digits = normalizeMobile(authMobile);
    if (!isValidIndianMobile(digits)) {
      setAuthError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (!authPassword) {
      setAuthError("Please enter your password.");
      return;
    }

    try {
      const result = await loginMutation.mutateAsync({
        phoneNumber: digits,
        password: authPassword,
      });
      await setSession(result.token, result.customer);
      trackLogin("password");
      toast.success("Welcome back! Review your order to pay.");
    } catch (err) {
      setAuthError(getApiErrorMessage(err, "Invalid mobile number or password."));
    }
  };

  const handlePayNow = async () => {
    if (!effectiveAddressId || !summary?.checkout_allowed) return;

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
        addressId: effectiveAddressId,
        is_gst: isGst,
        gst_number: isGst ? gstValue : null,
        company_name: isGst ? companyValue : null,
      });

      if (isRecoveredPaymentOrder(paymentOrder)) {
        discardGuestCartAfterOrder();
        await queryClient.invalidateQueries({ queryKey: cartKeys.summary() });
        await queryClient.invalidateQueries({ queryKey: orderKeys.list() });
        setIsPaying(false);
        handleClose();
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
              addressId: effectiveAddressId,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            discardGuestCartAfterOrder();
            await queryClient.invalidateQueries({ queryKey: cartKeys.summary() });
            await queryClient.invalidateQueries({ queryKey: orderKeys.list() });
            setIsPaying(false);
            handleClose();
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
      if (effectiveAddressId) {
        void queryClient.invalidateQueries({
          queryKey: checkoutKeys.summary(effectiveAddressId),
        });
      }
    }
  };

  const gstInvalid = isGst && (!companyName.trim() || !isValidGstNumber(gstNumber));
  const payDisabled =
    !effectiveAddressId || !summary?.checkout_allowed || gstInvalid || summaryLoading;
  const authSubmitting = quickContinueMutation.isPending || loginMutation.isPending;

  const renderPriceBreakdown = () => {
    if (summary) {
      return (
        <div className="space-y-1.5 text-xs sm:text-[13px]">
          <div className="flex justify-between text-eyoliz-black/65">
            <span>Product Price</span>
            <span>{formatPriceDecimal(summary.subtotal)}</span>
          </div>
          {summary.discount > 0 ? (
            <div className="flex justify-between text-eyoliz-gold-dark">
              <span>
                Discount{summary.discount_percent ? ` (${summary.discount_percent}%)` : ""}
              </span>
              <span>−{formatPriceDecimal(summary.discount)}</span>
            </div>
          ) : null}
          {(summary.coupon_discount ?? 0) > 0 ? (
            <div className="flex justify-between text-emerald-700">
              <span>
                Coupon{summary.coupon_code ? ` (${summary.coupon_code})` : ""}
              </span>
              <span>−{formatPriceDecimal(summary.coupon_discount ?? 0)}</span>
            </div>
          ) : null}
          <IncludedGstRows
            subtotal={summary.subtotal}
            discount={summary.discount}
            couponDiscount={summary.coupon_discount ?? 0}
            tax={summary.tax}
            taxPercent={summary.tax_percent || 3}
          />
          <div className="flex justify-between text-eyoliz-black/65">
            <span>Shipping</span>
            <span
              className={
                summary.shipping === 0 || summary.free_shipping
                  ? "font-semibold text-emerald-700"
                  : undefined
              }
            >
              {summary.shipping === 0 || summary.free_shipping
                ? "FREE"
                : formatPriceDecimal(summary.shipping)}
            </span>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-1.5 text-xs sm:text-[13px]">
        <div className="flex justify-between text-eyoliz-black/65">
          <span>Product Price</span>
          <span>{formatPriceDecimal(cartSubtotal)}</span>
        </div>
        {couponDiscount > 0 ? (
          <div className="flex justify-between text-emerald-700">
            <span>Coupon{couponCode ? ` (${couponCode})` : ""}</span>
            <span>−{formatPriceDecimal(couponDiscount)}</span>
          </div>
        ) : null}
        <IncludedGstRows
          subtotal={cartSubtotal}
          couponDiscount={couponDiscount}
          tax={previewBenefits.tax}
          taxPercent={previewBenefits.taxPercent}
        />
        <div className="flex justify-between text-eyoliz-black/65">
          <span>Shipping</span>
          <span
            className={
              previewBenefits.freeShipping || previewBenefits.shipping === 0
                ? "font-semibold text-emerald-700"
                : undefined
            }
          >
            {previewBenefits.freeShipping || previewBenefits.shipping === 0
              ? "FREE"
              : formatPriceDecimal(previewBenefits.shipping)}
          </span>
        </div>
      </div>
    );
  };

  const renderPayNowButton = (variant: "desktop" | "mobile") => {
    if (needsAddress || showAddAddress) {
      return (
        <Button
          type="button"
          onClick={() => setShowAddAddress(true)}
          disabled={showAddAddress}
          className={cn(
            "group relative flex items-center justify-center gap-2 bg-eyoliz-black text-eyoliz-white transition-all hover:bg-eyoliz-charcoal active:scale-[0.99]",
            variant === "desktop"
              ? "h-12 w-full text-xs font-semibold tracking-[0.14em] uppercase ring-1 ring-eyoliz-gold/40 shadow-[0_10px_28px_rgba(22,22,22,0.18)]"
              : "h-11 shrink-0 px-5 text-[11px] font-semibold tracking-[0.12em] uppercase",
            PRODUCT_JEWEL_SHAPE_MD,
          )}
        >
          <MapPin className="size-4 text-eyoliz-gold" />
          <span>{showAddAddress ? "Save Address First" : "Add Delivery Address"}</span>
          {!showAddAddress && (
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          )}
        </Button>
      );
    }

    const disabled = payDisabled || isPaymentBusy;
    const labelTotal = formatPriceDecimal(displayGrandTotal);

    return (
      <Button
        type="button"
        disabled={disabled}
        onClick={() => void handlePayNow()}
        className={cn(
          "group relative overflow-hidden transition-all duration-200 active:scale-[0.99]",
          variant === "desktop"
            ? "flex h-12 w-full items-center justify-between px-4"
            : "flex h-11 shrink-0 items-center justify-center gap-2 px-5",
          PRODUCT_JEWEL_SHAPE_MD,
          !disabled
            ? "bg-gradient-to-r from-[#161616] via-[#24201B] to-[#161616] text-white ring-1 ring-eyoliz-gold/55 shadow-[0_12px_30px_rgba(22,22,22,0.22)] hover:shadow-[0_14px_34px_rgba(140,104,48,0.28)]"
            : "cursor-not-allowed bg-eyoliz-black/35 text-white/80",
        )}
      >
        {isPaymentBusy ? (
          <span className="flex w-full items-center justify-center gap-2 text-xs font-semibold tracking-[0.12em] uppercase">
            <NilmukhLoader className="size-4 text-eyoliz-gold"/>
            Payment…
          </span>
        ) : variant === "desktop" ? (
          <>
            <span className="flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase">
              <Lock className="size-3.5 text-eyoliz-gold" />
              Pay Now
            </span>
            <span className="flex items-center gap-1.5 rounded-md bg-white/12 px-2.5 py-1 font-mono text-sm font-semibold text-eyoliz-champagne">
              {labelTotal}
              <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </span>
          </>
        ) : (
          <>
            <Lock className="size-3.5 text-eyoliz-gold" />
            <span className="text-[11px] font-semibold tracking-[0.12em] uppercase">
              Pay Now
            </span>
            <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </>
        )}
      </Button>
    );
  };

  return (
    <>
      {createPortal(
        <div
          className="fixed inset-0 z-[150] flex items-end justify-center bg-black/60 backdrop-blur-xs sm:items-center sm:p-4 lg:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Nilmukh Express Checkout"
        >
          <div
            className={cn(
              "relative flex max-h-[92dvh] w-full flex-col overflow-hidden bg-white shadow-[0_28px_80px_rgba(17,17,17,0.28)] sm:max-h-[90vh] sm:rounded-2xl",
              isAuthenticated ? "sm:max-w-[960px]" : "sm:max-w-[880px]",
              "rounded-t-2xl border border-eyoliz-gold/30",
            )}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile Drag Handle */}
            <div className="flex justify-center pt-2 pb-0.5 sm:hidden">
              <span className="h-1 w-10 rounded-full bg-neutral-300" />
            </div>

            {/* GoKwik-style Top Bar */}
            <header className="flex shrink-0 items-center justify-between gap-3 border-b border-eyoliz-beige/80 bg-gradient-to-r from-[#FDF9F5] via-white to-[#FDF9F5] px-4 py-2 sm:px-5 sm:py-2.5">
              <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
                <NilmukhLogo className="h-6 w-auto shrink-0 sm:h-7" />
                <div className="hidden h-5 w-px bg-eyoliz-beige sm:block" />
                {/* <div className="flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/80 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-emerald-800 sm:text-[11px]">
                  <ShieldCheck className="size-3.5 text-emerald-600" />
                  <span>100% Secured</span>
                </div> */}

                {/* Step Pills (Desktop) */}
                <div className="hidden items-center gap-2 text-[11px] font-medium md:flex">
                  <span
                    className={cn(
                      "flex items-center gap-1 rounded-full px-2.5 py-0.5",
                      isAuthenticated
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-eyoliz-black text-white",
                    )}
                  >
                    {isAuthenticated ? (
                      <CheckCircle2 className="size-3" />
                    ) : (
                      <span>1</span>
                    )}
                    Account
                  </span>
                  <span className="text-neutral-300">→</span>
                  <span
                    className={cn(
                      "flex items-center gap-1 rounded-full px-2.5 py-0.5",
                      isAuthenticated
                        ? "bg-eyoliz-black text-white"
                        : "bg-neutral-100 text-neutral-400",
                    )}
                  >
                    <span>2</span>
                    Address & Pay
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {isAuthenticated && user?.mobile ? (
                  <div className="hidden items-center gap-1.5 rounded-full border border-eyoliz-beige bg-eyoliz-ivory px-2.5 py-1 text-[11px] font-medium text-eyoliz-black sm:flex">
                    <User className="size-3 text-eyoliz-gold-dark" />
                    <span>+91 {user.mobile}</span>
                  </div>
                ) : null}
                <button
                  type="button"
                  disabled={isPaymentBusy}
                  onClick={handleClose}
                  aria-label="Close checkout modal"
                  className="flex size-8 items-center justify-center rounded-full bg-neutral-100 text-neutral-600 transition-colors hover:bg-neutral-200 hover:text-black disabled:opacity-40"
                >
                  <X className="size-4" />
                </button>
              </div>
            </header>

            {/* Mobile Collapsible Order Summary Accordion (GoKwik style) */}
            <div className="shrink-0 border-b border-eyoliz-beige/80 bg-eyoliz-champagne/30 lg:hidden">
              <button
                type="button"
                onClick={() => setMobileSummaryOpen((prev) => !prev)}
                className="flex w-full items-center justify-between px-4 py-2.5 text-left"
              >
                <div className="flex items-center gap-2">
                  <ShoppingBag className="size-4 text-eyoliz-gold-dark" />
                  <span className="text-xs font-semibold text-eyoliz-black">
                    Order Summary
                  </span>
                  <span className="rounded-full bg-eyoliz-white px-2 py-0.5 text-[10px] font-medium text-eyoliz-black/70">
                    {totalQuantity} {totalQuantity === 1 ? "item" : "items"}
                  </span>
                  {mobileSummaryOpen ? (
                    <ChevronUp className="size-3.5 text-eyoliz-black/60" />
                  ) : (
                    <ChevronDown className="size-3.5 text-eyoliz-black/60" />
                  )}
                </div>
                <span className="font-mono text-sm font-bold text-eyoliz-black">
                  {formatPriceDecimal(displayGrandTotal)}
                </span>
              </button>

              {mobileSummaryOpen ? (
                <div className="space-y-3 border-t border-eyoliz-beige/60 bg-white px-4 py-3">
                  <ModalCartItemsList items={cartItems} />
                  <div className="eyoliz-gold-line h-px w-full opacity-40" />
                  {renderPriceBreakdown()}
                </div>
              ) : null}
            </div>

            {/* Main Scrollable Content */}
            {!authHydrated ? (
              <div className="flex min-h-[280px] items-center justify-center py-12">
                <NilmukhLoader className="size-6 text-eyoliz-gold-dark"/>
              </div>
            ) : !isAuthenticated ? (
              /* STEP 1: LOGIN INSIDE MODAL */
              <div className="grid flex-1 grid-cols-1 overflow-y-auto md:grid-cols-12">
                {/* Left Editorial / Cart Preview (Desktop) */}
                <div className="hidden flex-col justify-between border-r border-eyoliz-beige/70 bg-gradient-to-br from-[#FBF5EE] via-[#FDF9F5] to-[#FAF1E8] p-4 sm:p-5 md:col-span-6 md:flex">
                  <div className="flex min-h-0 flex-1 flex-col">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold tracking-[0.14em] text-eyoliz-gold-dark uppercase">
                        Your Bag ({totalQuantity})
                      </span>
                      <span className="font-mono text-sm font-bold text-eyoliz-black">
                        {formatPriceDecimal(displayGrandTotal)}
                      </span>
                    </div>
                    <div className="mt-2.5 min-h-0 flex-1">
                      <ModalCartItemsList items={cartItems} maxHeightClass="max-h-[380px]" />
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-2 rounded-xl border border-eyoliz-beige/70 bg-white/85 px-3 py-2 text-[11px] text-eyoliz-black/70">
                    <ShieldCheck className="size-4 shrink-0 text-emerald-600" />
                    <span>100% Secure Checkout • UPI, Cards &amp; NetBanking</span>
                  </div>
                </div>

                {/* Right Login Form */}
                <div className="flex flex-col justify-center p-4 sm:p-6 md:col-span-6">
                  <div className="mb-3">
                    <span className="inline-block rounded-full bg-eyoliz-champagne/60 px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.12em] text-eyoliz-gold-dark uppercase">
                      Step 1 of 2 • Quick Login
                    </span>
                    <h2 className="mt-1.5 font-serif text-xl font-normal text-eyoliz-black sm:text-2xl">
                      Sign in to Checkout
                    </h2>
                    <p className="mt-0.5 text-xs text-neutral-500">
                      {authMode === "quick"
                        ? "Enter your name & mobile number to unlock express checkout."
                        : "Sign in with your registered mobile number and password."}
                    </p>
                  </div>

                  {/* Mode Switcher */}
                  <div className="mb-4 grid grid-cols-2 gap-1.5 rounded-xl bg-neutral-100 p-1">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode("quick");
                        setAuthError(null);
                      }}
                      className={cn(
                        "rounded-lg py-1.5 text-xs font-semibold transition-all",
                        authMode === "quick"
                          ? "bg-white text-eyoliz-black shadow-xs"
                          : "text-neutral-500 hover:text-neutral-800",
                      )}
                    >
                      Express Continue
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode("password");
                        setAuthError(null);
                      }}
                      className={cn(
                        "rounded-lg py-1.5 text-xs font-semibold transition-all",
                        authMode === "password"
                          ? "bg-white text-eyoliz-black shadow-xs"
                          : "text-neutral-500 hover:text-neutral-800",
                      )}
                    >
                      Password Login
                    </button>
                  </div>

                  <form onSubmit={handleAuthSubmit} className="space-y-3.5">
                    {authMode === "quick" ? (
                      <div>
                        <label className="mb-1 block text-[11px] font-medium text-neutral-600">
                          Full Name
                        </label>
                        <input
                          type="text"
                          value={authName}
                          onChange={(e) => setAuthName(e.target.value)}
                          placeholder="Enter your full name"
                          autoComplete="name"
                          className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm text-[#161616] outline-none focus:border-eyoliz-black placeholder:text-neutral-400"
                        />
                      </div>
                    ) : null}

                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-neutral-600">
                        Mobile Number
                      </label>
                      <div className="flex items-center overflow-hidden rounded-lg border border-neutral-300 bg-white focus-within:border-eyoliz-black">
                        <span className="border-r border-neutral-200 bg-neutral-50 px-3 py-2.5 text-xs font-medium text-neutral-700">
                          +91
                        </span>
                        <input
                          type="tel"
                          inputMode="numeric"
                          maxLength={10}
                          value={authMobile}
                          onChange={(e) => setAuthMobile(normalizeMobile(e.target.value))}
                          placeholder="10-digit mobile number"
                          autoComplete="tel"
                          className="w-full bg-transparent px-3 py-2.5 text-sm text-[#161616] outline-none placeholder:text-neutral-400"
                        />
                      </div>
                    </div>

                    {authMode === "password" ? (
                      <div>
                        <label className="mb-1 block text-[11px] font-medium text-neutral-600">
                          Password
                        </label>
                        <div className="relative">
                          <input
                            type={showPassword ? "text" : "password"}
                            value={authPassword}
                            onChange={(e) => setAuthPassword(e.target.value)}
                            placeholder="Enter your password"
                            className="w-full rounded-lg border border-neutral-300 bg-white py-2.5 pr-10 pl-3 text-sm text-[#161616] outline-none focus:border-eyoliz-black placeholder:text-neutral-400"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((v) => !v)}
                            className="absolute top-1/2 right-2.5 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
                            aria-label={showPassword ? "Hide password" : "Show password"}
                          >
                            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                          </button>
                        </div>
                      </div>
                    ) : null}

                    {authError ? (
                      <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                        {authError}
                      </p>
                    ) : null}

                    <Button
                      type="submit"
                      disabled={authSubmitting}
                      className={cn(
                        "flex h-11 w-full items-center justify-center gap-2 bg-eyoliz-black text-xs font-semibold tracking-[0.13em] text-white uppercase hover:bg-eyoliz-charcoal",
                        PRODUCT_JEWEL_SHAPE_MD,
                      )}
                    >
                      {authSubmitting ? (
                        <>
                          <NilmukhLoader className="size-4"/>
                          Continuing…
                        </>
                      ) : (
                        <>
                          Continue to Checkout
                          <ArrowRight className="size-4" />
                        </>
                      )}
                    </Button>

                    <p className="text-center text-[11px] text-neutral-400">
                      By continuing, you agree to Nilmukh&apos;s Terms &amp; Privacy Policy.
                    </p>
                  </form>
                </div>
              </div>
            ) : (
              /* STEP 2: CHECKOUT INSIDE MODAL */
              <div className="grid flex-1 grid-cols-1 overflow-hidden lg:grid-cols-[1.05fr_0.95fr]">
                {/* Left Column: Address & GST (Scrollable) */}
                <div className="overflow-y-auto p-4 sm:p-5">
                  {showAddAddress ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b border-eyoliz-beige/70 pb-3">
                        <button
                          type="button"
                          onClick={() => setShowAddAddress(false)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-eyoliz-black hover:text-eyoliz-gold-dark"
                        >
                          <ArrowLeft className="size-3.5" />
                          Back to saved addresses
                        </button>
                        <span className="font-mono text-xs text-eyoliz-black/60 uppercase">
                          New Address
                        </span>
                      </div>
                      <CustomerAddressForm
                        addressCount={sortedAddresses.length}
                        onSuccess={() => {
                          setShowAddAddress(false);
                        }}
                        onCancel={() => setShowAddAddress(false)}
                      />
                    </div>
                  ) : (
                    <div className="space-y-5">
                      {/* Delivery Address */}
                      {addressesLoading ? (
                        <div className="flex justify-center py-8">
                          <NilmukhLoader className="size-6 text-eyoliz-gold-dark"/>
                        </div>
                      ) : (
                        <CheckoutAddressSelector
                          addresses={sortedAddresses}
                          selectedAddressId={effectiveAddressId}
                          onSelect={setSelectedAddressId}
                          onAddNew={() => setShowAddAddress(true)}
                        />
                      )}

                      {/* Coupons on Mobile (since right column is desktop-first, show coupon here on < lg) */}
                      <div className="rounded-xl border border-eyoliz-beige/80 bg-eyoliz-ivory/35 p-3.5 lg:hidden">
                        <p className="mb-2 flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-wider text-eyoliz-black/70 uppercase">
                          <Gift className="size-3.5 text-eyoliz-gold-dark" />
                          Coupons &amp; Offers
                        </p>
                        <CartCouponSection />
                      </div>

                      {/* GST Billing */}
                      <div className="rounded-xl border border-eyoliz-beige/80 bg-eyoliz-ivory/30 p-3.5">
                        <label className="flex cursor-pointer items-start gap-3">
                          <input
                            type="checkbox"
                            checked={isGst}
                            onChange={(e) => setIsGst(e.target.checked)}
                            className="mt-0.5 size-4 shrink-0 accent-eyoliz-gold-dark"
                          />
                          <span>
                            <span className="block text-sm font-medium text-eyoliz-black">
                              GST Invoice (Optional)
                            </span>
                            <span className="mt-0.5 block text-[11px] leading-snug text-eyoliz-black/50">
                              Add your registered company name &amp; 15-digit GSTIN.
                            </span>
                          </span>
                        </label>

                        {isGst ? (
                          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                              <label className="mb-1 block text-[10px] font-medium tracking-[0.14em] text-eyoliz-mauve uppercase">
                                Company name
                              </label>
                              <Input
                                value={companyName}
                                onChange={(e) => setCompanyName(e.target.value)}
                                maxLength={200}
                                placeholder="Registered company name"
                                className={cn(
                                  "h-9 border-eyoliz-beige/80 bg-white text-sm",
                                  PRODUCT_JEWEL_SHAPE_SM,
                                )}
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-[10px] font-medium tracking-[0.14em] text-eyoliz-mauve uppercase">
                                GST number
                              </label>
                              <Input
                                value={gstNumber}
                                onChange={(e) =>
                                  setGstNumber(normalizeGstNumber(e.target.value).slice(0, 15))
                                }
                                maxLength={15}
                                autoComplete="off"
                                spellCheck={false}
                                placeholder="22AAAAA0000A1Z5"
                                className={cn(
                                  "h-9 border-eyoliz-beige/80 bg-white font-mono text-sm tracking-[0.1em] uppercase",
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
                  )}
                </div>

                {/* Right Column (Desktop): Scrollable Summary + Sticky Pay Now Footer */}
                <aside className="hidden flex-col overflow-hidden border-l border-eyoliz-beige/80 bg-[#FCF9F6] lg:flex">
                  <div className="flex-1 space-y-3 overflow-y-auto p-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-mono text-sm font-semibold text-eyoliz-black">
                        Order Summary ({totalQuantity})
                      </h3>
                      <span className="font-mono text-sm font-bold text-eyoliz-black">
                        {formatPriceDecimal(displayGrandTotal)}
                      </span>
                    </div>

                    <ModalCartItemsList items={cartItems} maxHeightClass="max-h-[300px]" />

                    <div className="rounded-xl border border-eyoliz-beige/80 bg-white p-3">
                      <p className="mb-1.5 font-mono text-[10px] font-semibold tracking-wider text-eyoliz-black/60 uppercase">
                        Coupons &amp; Offers
                      </p>
                      <CartCouponSection />
                    </div>

                    <div className="rounded-xl border border-eyoliz-beige/80 bg-white p-3.5">
                      {effectiveAddressId && summaryLoading ? (
                        <div className="flex justify-center py-4">
                          <NilmukhLoader className="size-5 text-eyoliz-gold-dark"/>
                        </div>
                      ) : (
                        <>
                          {renderPriceBreakdown()}
                          <div className="my-2.5 h-px w-full bg-eyoliz-beige/70" />
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-sm font-semibold text-eyoliz-black">
                              Grand Total
                            </span>
                            <span className="font-mono text-lg font-bold text-eyoliz-black">
                              {formatPriceDecimal(displayGrandTotal)}
                            </span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Desktop Sticky Inner Pay Now Section */}
                  <div className="shrink-0 space-y-2.5 border-t border-eyoliz-beige/80 bg-white/95 px-5 py-4 shadow-[0_-8px_24px_rgba(17,17,17,0.06)] backdrop-blur-sm">
                    {!(summary?.checkout_allowed ?? checkoutAllowed) ? (
                      <p className="rounded-lg bg-red-50 px-3 py-2 text-center text-[11px] text-red-600">
                        Min. order {formatPrice(summary?.min_order_amount ?? minOrderAmount)} required to checkout.
                      </p>
                    ) : null}

                    {renderPayNowButton("desktop")}

                    <div className="flex items-center justify-center gap-3 text-[10px] font-medium text-eyoliz-black/55">
                      <span className="inline-flex items-center gap-1">
                        <CreditCard className="size-3 text-eyoliz-gold-dark" />
                        UPI • Cards • NetBanking
                      </span>
                      <span>•</span>
                      <span>Powered by Razorpay</span>
                    </div>
                  </div>
                </aside>
              </div>
            )}

            {/* Mobile Sticky Pay Now Footer (only on Checkout step) */}
            {authHydrated && isAuthenticated ? (
              <footer className="shrink-0 border-t border-eyoliz-beige/80 bg-white/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] shadow-[0_-8px_28px_rgba(17,17,17,0.08)] backdrop-blur-sm lg:hidden">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold tracking-[0.12em] text-eyoliz-black/50 uppercase">
                      Total Payable
                    </p>
                    <p className="font-mono text-lg font-bold leading-tight text-eyoliz-black">
                      {formatPriceDecimal(displayGrandTotal)}
                    </p>
                  </div>
                  {renderPayNowButton("mobile")}
                </div>
              </footer>
            ) : null}
          </div>
        </div>,
        document.body,
      )}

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
            handleClose();
            router.replace("/cart");
            return;
          }

          if (effectiveAddressId) {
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
                handleClose();
                router.replace("/cart");
              }
            }
          }
        }}
      />
    </>
  );
}
