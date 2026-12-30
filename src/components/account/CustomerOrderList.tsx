"use client";

import Link from "next/link";
import {
  NilmukhChevronRightIcon as ChevronRight,
} from "@/components/shared/NilmukhIcons";
import { LocateIcon, Package } from "lucide-react";
import {
  formatOrderDate,
  formatOrderStatusLabel,
  getOrderStatusClass,
} from "@/lib/formatCustomerOrder";
import { formatPriceDecimal } from "@/lib/formatPrice";
import { buildDtdcTrackUrl } from "@/lib/dtdcTracking";
import type { CustomerOrder } from "@/types/Order";
import {
  PRODUCT_JEWEL_SHAPE_MD,
  PRODUCT_JEWEL_SHAPE_SM,
  PRODUCT_JEWEL_SHAPE_XS,
} from "@/components/products/productJewelShape";
import { cn } from "@/lib/utils";

type CustomerOrderListProps = {
  orders: CustomerOrder[];
};

export function CustomerOrderList({ orders }: CustomerOrderListProps) {
  return (
    <ul className="space-y-2.5 sm:space-y-3">
      {orders.map((order) => {
        const statusLabel = formatOrderStatusLabel(order.status);
        const itemCount = order.items?.length ?? order.items_count ?? 0;
        const trackingUrl = buildDtdcTrackUrl(order.dtdc_no, {
          orderId: order.id,
        });

        return (
          <li key={order.id}>
            <div
              className={cn(
                "bg-eyoliz-gold/40 p-px transition-all duration-300",
                "hover:bg-eyoliz-gold/70 hover:drop-shadow-[0_8px_24px_rgba(22,22,22,0.18)]",
                PRODUCT_JEWEL_SHAPE_MD,
              )}
            >
              <div
                className={cn(
                  "flex items-center gap-3 bg-eyoliz-white p-3 sm:gap-4 sm:p-4",
                  PRODUCT_JEWEL_SHAPE_MD,
                )}
              >
                <Link
                  prefetch={false}
                  href={`/account/orders/${order.id}`}
                  className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4"
                >
                  <div
                    className={cn(
                      "flex size-10 shrink-0 items-center justify-center bg-eyoliz-pink/70 text-eyoliz-gold-dark sm:size-11",
                      PRODUCT_JEWEL_SHAPE_SM,
                    )}
                  >
                    <Package className="size-4 sm:size-[18px]" strokeWidth={1.5} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-mono text-sm text-eyoliz-black sm:text-base">
                        {order.order_number}
                      </p>
                      <span
                        className={cn(
                          "inline-flex px-2 py-0.5 text-[10px] font-medium tracking-wide",
                          PRODUCT_JEWEL_SHAPE_XS,
                          getOrderStatusClass(order.status),
                        )}
                      >
                        {statusLabel}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-eyoliz-black/45 sm:text-xs">
                      {formatOrderDate(order.created_at)}
                      {itemCount > 0 ? (
                        <span className="ml-2">
                          · {itemCount} item{itemCount === 1 ? "" : "s"}
                        </span>
                      ) : null}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <p className="font-mono text-sm font-semibold text-eyoliz-black sm:text-base">
                      {formatPriceDecimal(order.total_amount)}
                    </p>
                    <ChevronRight
                      className="size-4 text-eyoliz-black/25"
                      strokeWidth={1.5}
                    />
                  </div>
                </Link>

                {trackingUrl ? (
                  <Link
                    prefetch={false}
                    href={trackingUrl}
                    aria-label={`Track order ${order.order_number}`}
                    className={cn(
                      "inline-flex h-9 shrink-0 items-center gap-1.5 border border-eyoliz-gold/45 bg-eyoliz-champagne/40 px-3 text-[10px] font-semibold tracking-[0.1em] text-eyoliz-black uppercase transition-colors hover:border-eyoliz-gold hover:bg-eyoliz-champagne sm:h-10 sm:px-3.5 sm:text-[11px]",
                      PRODUCT_JEWEL_SHAPE_SM,
                    )}
                  >
                    <LocateIcon className="size-3.5" strokeWidth={1.75} />
                    Track
                  </Link>
                ) : null}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
