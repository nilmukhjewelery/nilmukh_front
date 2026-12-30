"use client";

import Link from "next/link";
import {
  NilmukhBagIcon as ShoppingBag,
} from "@/components/shared/NilmukhIcons";
import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
import { Package } from "lucide-react";
import { AccountPageLayout } from "@/components/account/AccountPageLayout";
import { CustomerOrderList } from "@/components/account/CustomerOrderList";
import {
  PRODUCT_JEWEL_SHAPE,
  PRODUCT_JEWEL_SHAPE_MD,
  PRODUCT_JEWEL_SHAPE_SM,
} from "@/components/products/productJewelShape";
import { getOrderErrorMessage, useGetCustomerOrders } from "@/hooks/useOrder";
import { useAuth } from "@/provider/AuthProvider";
import { cn } from "@/lib/utils";

export function OrdersPageContent() {
  const { hydrated, isAuthenticated } = useAuth();
  const {
    data: orders = [],
    isLoading,
    isError,
    error,
  } = useGetCustomerOrders(hydrated && isAuthenticated);

  return (
    // <AccountPageLayout
    //   title="My"
    //   accent="Orders"
    //   subtitle="View your past and current orders."
    // >
      <div className="mx-auto max-w-3xl py-3">
        {isLoading ? (
          <div
            className={cn(
              "flex flex-col items-center justify-center gap-3 bg-eyoliz-gold/40 p-px",
              PRODUCT_JEWEL_SHAPE,
            )}
          >
            <div
              className={cn(
                "flex w-full flex-col items-center justify-center bg-eyoliz-white px-4 py-16",
                PRODUCT_JEWEL_SHAPE,
              )}
            >
              <NilmukhLoader className="size-7 text-eyoliz-gold-dark"/>
              <p className="mt-3 text-sm text-eyoliz-black/45">Loading orders…</p>
            </div>
          </div>
        ) : isError ? (
          <div
            className={cn(
              "border border-red-200 bg-red-50 px-4 py-8 text-center text-sm text-red-700",
              PRODUCT_JEWEL_SHAPE_SM,
            )}
          >
            {getOrderErrorMessage(error, "Unable to load your orders.")}
          </div>
        ) : orders.length === 0 ? (
          <div
            className={cn(
              "bg-eyoliz-gold/45 p-px drop-shadow-[0_16px_40px_rgba(22,22,22,0.12)]",
              PRODUCT_JEWEL_SHAPE,
            )}
          >
            <div
              className={cn(
                "overflow-hidden bg-eyoliz-white",
                PRODUCT_JEWEL_SHAPE,
              )}
            >
              <div className="relative border-b border-eyoliz-beige/70 bg-linear-to-br from-eyoliz-pink/45 via-eyoliz-cream to-white px-4 py-8 sm:px-8 sm:py-10">
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_80%_at_100%_0%,rgba(140,104,48,0.35)_0%,transparent_55%)]" />
                <div className="relative flex flex-col items-center text-center">
                  <div
                    className={cn(
                      "flex size-16 items-center justify-center bg-eyoliz-pink/80 text-eyoliz-gold-dark sm:size-[4.5rem]",
                      PRODUCT_JEWEL_SHAPE_SM,
                    )}
                  >
                    <Package className="size-7 sm:size-8" strokeWidth={1.5} />
                  </div>
                  <p className="mt-4 text-[10px] font-medium tracking-[0.18em] text-eyoliz-gold-dark uppercase">
                    Order history
                  </p>
                  <h2 className="mt-1 font-serif text-2xl text-eyoliz-black sm:text-3xl">
                    No orders yet
                  </h2>
                  <p className="mt-2 max-w-sm text-sm leading-relaxed text-eyoliz-black/50">
                    Your order history will appear here once you place an order.
                  </p>
                  <Link 
prefetch={false} 
                    href="/"
                    className={cn(
                      "group mt-6 inline-flex p-px transition-all duration-300",
                      PRODUCT_JEWEL_SHAPE_MD,
                      "bg-eyoliz-gold/55 hover:bg-eyoliz-gold-dark",
                    )}
                  >
                    <span
                      className={cn(
                        "inline-flex h-11 items-center justify-center gap-2 bg-eyoliz-pink-deep px-6 text-[11px] font-semibold tracking-[0.14em] text-white uppercase transition-colors group-hover:bg-eyoliz-gold-dark sm:text-xs",
                        PRODUCT_JEWEL_SHAPE_MD,
                      )}
                    >
                      <ShoppingBag className="size-3.5" strokeWidth={1.5} />
                      Continue Shopping
                    </span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div
              className={cn(
                "overflow-hidden bg-linear-to-br from-eyoliz-pink/40 via-eyoliz-cream to-white px-4 py-4 sm:px-5 sm:py-5",
                PRODUCT_JEWEL_SHAPE_SM,
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-medium tracking-[0.16em] text-eyoliz-gold-dark uppercase">
                    Order history
                  </p>
                  <p className="mt-1 font-serif text-lg text-eyoliz-black sm:text-xl">
                    {orders.length} {orders.length === 1 ? "order" : "orders"}
                  </p>
                </div>
                <div
                  className={cn(
                    "flex size-11 items-center justify-center bg-eyoliz-white text-eyoliz-gold-dark sm:size-12",
                    PRODUCT_JEWEL_SHAPE_SM,
                  )}
                >
                  <Package className="size-5" strokeWidth={1.5} />
                </div>
              </div>
            </div>

            <CustomerOrderList orders={orders} />
          </div>
        )}
      </div>
    // </AccountPageLayout>
  );
}
