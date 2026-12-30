"use client";

import Link from "next/link";
import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, CheckCircle2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  PRODUCT_JEWEL_SHAPE,
  PRODUCT_JEWEL_SHAPE_MD,
  PRODUCT_JEWEL_SHAPE_SM,
} from "@/components/products/productJewelShape";
import { buildLoginUrl } from "@/lib/authRedirect";
import { formatPriceDecimal } from "@/lib/formatPrice";


import { getOrderErrorMessage, useGetCustomerOrder } from "@/hooks/useOrder";
import {
  listCustomerOrderItemsAPI,
  openCustomerOrderPaymentReceiptAPI,
} from "@/services/api/orderAPI";
import { useAuth } from "@/provider/AuthProvider";
import { showErrorAlert } from "@/lib/showErrorAlert";
import { trackPurchase } from "@/lib/analytics";
import { cn } from "@/lib/utils";

type OrderSuccessPageContentProps = {
  orderId: string;
};

export function OrderSuccessPageContent({ orderId }: OrderSuccessPageContentProps) {
  const router = useRouter();
  const { hydrated, isAuthenticated } = useAuth();
  const { data: order, isLoading, isError, error } = useGetCustomerOrder(
    orderId,
    hydrated && isAuthenticated,
  );
  const [openingReceipt, setOpeningReceipt] = useState(false);
  const purchaseTrackedRef = useRef(false);

  useEffect(() => {
    if (hydrated && !isAuthenticated) {
      router.replace(buildLoginUrl(`/order-success/${orderId}`));
    }
  }, [hydrated, isAuthenticated, orderId, router]);

  useEffect(() => {
    if (!order || purchaseTrackedRef.current) return;
    purchaseTrackedRef.current = true;

    const storageKey = `gtm_purchase_${order.id}`;
    try {
      if (sessionStorage.getItem(storageKey)) return;
      sessionStorage.setItem(storageKey, "1");
    } catch {
      // ignore storage errors
    }

    let cancelled = false;

    void (async () => {
      let purchaseItems = order.items ?? [];
      if (purchaseItems.length === 0) {
        try {
          const response = await listCustomerOrderItemsAPI(order.id, {
            limit: 100,
            offset: 0,
          });
          purchaseItems = response.items;
        } catch {
          purchaseItems = [];
        }
      }
      if (cancelled) return;

      trackPurchase({
        transactionId: order.order_number || order.id,
        value: order.total_amount,
        tax: order.tax,
        shipping: order.shipping,
        coupon: order.coupon_code,
        items: purchaseItems.map((item) => ({
          item_id: item.product_id,
          item_name: item.product_name,
          price: item.rate,
          quantity: item.quantity || item.box || 1,
          item_variant: item.box_quantity ? `box_${item.box_quantity}` : undefined,
          item_brand: "nilmukh",
        })),
      });
    })();

    return () => {
      cancelled = true;
    };
  }, [order]);

  const handleOpenReceipt = async () => {
    if (openingReceipt) return;
    setOpeningReceipt(true);
    try {
      await openCustomerOrderPaymentReceiptAPI(orderId, order?.order_number);
    } catch (err) {
      await showErrorAlert(
        getOrderErrorMessage(err, "Unable to download payment receipt."),
        "Download failed",
      );
    } finally {
      setOpeningReceipt(false);
    }
  };

  if (!hydrated || !isAuthenticated || isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-eyoliz-ivory">
        <NilmukhLoader className="size-7 text-eyoliz-gold-dark"/>
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-eyoliz-ivory px-4">
        <div
          className={cn(
            "w-full max-w-md bg-eyoliz-gold/40 p-px",
            PRODUCT_JEWEL_SHAPE,
          )}
        >
          <div
            className={cn(
              "bg-eyoliz-white p-8 text-center",
              PRODUCT_JEWEL_SHAPE,
            )}
          >
            <p className="text-sm text-red-600">
              {getOrderErrorMessage(error, "Unable to load order details.")}
            </p>
            <Button
              asChild
              className={cn(
                "mt-6 h-10 bg-eyoliz-black px-6 text-xs font-semibold tracking-[0.12em] uppercase hover:bg-eyoliz-charcoal",
                PRODUCT_JEWEL_SHAPE_MD,
              )}
            >
              <Link
                prefetch={false} href={`/account/orders/${orderId}`}>View Order Details</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-eyoliz-ivory py-6 sm:py-4">
      <div className="mx-auto max-w-lg px-4">
        <div
          className={cn(
            "bg-eyoliz-gold/40 p-px drop-shadow-[0_12px_40px_rgba(22,22,22,0.08)]",
            PRODUCT_JEWEL_SHAPE,
          )}
        >
          <div
            className={cn(
              "overflow-hidden bg-eyoliz-white px-6 py-6 text-center sm:px-8 sm:py-8",
              PRODUCT_JEWEL_SHAPE,
            )}
          >
            <div
              className={cn(
                "mx-auto mb-5 flex size-16 items-center justify-center border border-emerald-200 bg-emerald-50",
                PRODUCT_JEWEL_SHAPE_SM,
              )}
            >
              <CheckCircle2 className="size-8 text-emerald-600" strokeWidth={1.5} />
            </div>

            <h1 className="font-mono text-2xl text-eyoliz-black sm:text-3xl">
              Order Placed Successfully
            </h1>
            <p className="mt-2 text-sm text-eyoliz-black/55">
              Thank you for your purchase. We&apos;ve received your payment.
            </p>

            <div
              className={cn(
                "mt-6 space-y-2 border border-eyoliz-beige bg-eyoliz-ivory/50 px-4 py-4 text-left text-sm",
                PRODUCT_JEWEL_SHAPE_MD,
              )}
            >
              <div className="flex justify-between gap-4">
                <span className="text-eyoliz-black/55">Order Number</span>
                <span className="font-medium text-eyoliz-black">{order.order_number}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-eyoliz-black/55">Product Price</span>
                <span className="font-medium text-eyoliz-black">
                  {formatPriceDecimal(order.subtotal)}
                </span>
              </div>
              {order.discount > 0 ? (
                <div className="flex justify-between gap-4">
                  <span className="text-eyoliz-black/55">
                    Discount
                    {order.discount_percent ? ` (${order.discount_percent}%)` : ""}
                  </span>
                  <span className="font-medium text-emerald-700">
                    −{formatPriceDecimal(order.discount)}
                  </span>
                </div>
              ) : null}
              {(order.coupon_discount ?? 0) > 0 ? (
                <div className="flex justify-between gap-4">
                  <span className="text-eyoliz-black/55">
                    Coupon
                    {order.coupon_code ? ` (${order.coupon_code})` : ""}
                  </span>
                  <span className="font-medium text-emerald-700">
                    −{formatPriceDecimal(order.coupon_discount ?? 0)}
                  </span>
                </div>
              ) : null}
              {Number(order.tax) > 0 ? (
                <div className="flex justify-between gap-4">
                  <span className="text-eyoliz-black/55">GST (3%)</span>
                  <span className="font-medium text-eyoliz-black">
                    +{formatPriceDecimal(order.tax)}
                  </span>
                </div>
              ) : null}

              <div className="flex justify-between gap-4">
                <span className="text-eyoliz-black/55">Shipping</span>
                <span
                  className={
                    order.shipping === 0 || order.free_shipping
                      ? "font-medium text-emerald-700"
                      : "font-medium text-eyoliz-black"
                  }
                >
                  {order.shipping === 0 || order.free_shipping
                    ? "FREE"
                    : formatPriceDecimal(order.shipping)}
                </span>
              </div>
              <div className="flex justify-between gap-4 border-t border-eyoliz-beige/70 pt-2">
                <span className="text-eyoliz-black/55">Amount Paid</span>
                <span className="font-semibold text-eyoliz-black">
                  {formatPriceDecimal(order.total_amount)}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-eyoliz-black/55">Payment</span>
                <span className="font-medium text-eyoliz-black">
                  {order.payment_method || "Online payment"}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-eyoliz-black/55">Status</span>
                <span className="font-medium capitalize text-eyoliz-black">
                  {order.status}
                </span>
              </div>
            </div>

            <Button
              type="button"
              onClick={handleOpenReceipt}
              disabled={openingReceipt}
              className={cn(
                "mt-6 h-10 w-full bg-eyoliz-gold-dark px-6 text-xs font-semibold tracking-[0.12em] text-white uppercase hover:bg-eyoliz-black sm:w-auto",
                PRODUCT_JEWEL_SHAPE_MD,
              )}
            >
              {openingReceipt ? (
                <NilmukhLoader className="size-3.5"/>
              ) : (
                <ExternalLink className="size-3.5" />
              )}
              Payment Receipt
            </Button>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Button
                asChild
                className={cn(
                  "h-10 bg-eyoliz-black px-6 text-xs font-semibold tracking-[0.12em] uppercase hover:bg-eyoliz-charcoal",
                  PRODUCT_JEWEL_SHAPE_MD,
                )}
              >
                <Link
                  prefetch={false} href="/">
                  Continue Shopping
                  <ArrowRight className="size-3.5" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className={cn(
                  "h-10 border-eyoliz-gold/40 px-6 text-xs font-semibold tracking-[0.12em] uppercase",
                  PRODUCT_JEWEL_SHAPE_MD,
                )}
              >
                <Link
                  prefetch={false} href={`/account/orders/${orderId}`}>View Order Details</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
