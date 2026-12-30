"use client";

import Image from "next/image";
import {
  NilmukhCardIcon as CreditCard,
  NilmukhStarIcon as Star,
  NilmukhPinIcon as MapPin,
  NilmukhPhoneIcon as Phone,
} from "@/components/shared/NilmukhIcons";
import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft, ExternalLink, Download, Images, LocateIcon, Package } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  PRODUCT_JEWEL_SHAPE,
  PRODUCT_JEWEL_SHAPE_MD,
  PRODUCT_JEWEL_SHAPE_SM,
  PRODUCT_JEWEL_SHAPE_XS,
} from "@/components/products/productJewelShape";
import { ChangeOrderShippingAddressDialog } from "@/components/account/ChangeOrderShippingAddressDialog";
import { OrderReviewDialog } from "@/components/account/OrderReviewDialog";
import {
  canChangeOrderShippingAddress,
  formatOrderDate,
  formatOrderItemQuantity,
  formatOrderStatusLabel,
  getOrderStatusClass,
  isCancelledOrderStatus,
  isDeliveredOrderStatus,
  isInvoiceDownloadOrderStatus,
  isPaidOrder,
} from "@/lib/formatCustomerOrder";
import { formatPriceDecimal } from "@/lib/formatPrice";
import { buildDtdcTrackUrl } from "@/lib/dtdcTracking";
import { getFallbackImageSrc } from "@/lib/fallbackImage";
import { resolveFileUrl } from "@/lib/mapProduct";
import { getProductHref } from "@/lib/productSlug";
import {
  getOrderErrorMessage,
  useGetCustomerOrder,
  useGetCustomerOrderItems,
} from "@/hooks/useOrder";
import {
  downloadCustomerOrderInvoiceAPI,
  downloadCustomerOrderProductPhotosAPI,
  openCustomerOrderPaymentReceiptAPI,
} from "@/services/api/orderAPI";
import { useAuth } from "@/provider/AuthProvider";
import type { CustomerOrderItem } from "@/types/Order";
import { STORE_PHONE_DISPLAY, STORE_PHONE_2_DISPLAY, buildTelHref } from "@/lib/storeContact";
import { showErrorAlert } from "@/lib/showErrorAlert";
import { cn } from "@/lib/utils";

type OrderDetailPageContentProps = {
  orderId: string;
};

function JewelPanel({
  children,
  className,
  shape = PRODUCT_JEWEL_SHAPE,
}: {
  children: React.ReactNode;
  className?: string;
  shape?: string;
}) {
  return (
    <div
      className={cn(
        "bg-eyoliz-gold/40 p-px drop-shadow-[0_10px_36px_rgba(22,22,22,0.1)]",
        shape,
      )}
    >
      <div className={cn("overflow-hidden bg-eyoliz-white", shape, className)}>
        {children}
      </div>
    </div>
  );
}

function MetaChip({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  value: string;
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 items-start gap-2.5 border border-eyoliz-beige/70 bg-white/80 px-3 py-2.5 sm:px-3.5 sm:py-3",
        PRODUCT_JEWEL_SHAPE_MD,
      )}
    >
      <span
        className={cn(
          "mt-0.5 flex size-8 shrink-0 items-center justify-center bg-eyoliz-pink/70 text-eyoliz-gold-dark",
          PRODUCT_JEWEL_SHAPE_SM,
        )}
      >
        <Icon className="size-3.5" strokeWidth={1.5} />
      </span>
      <div className="min-w-0">
        <p className="text-[10px] font-medium tracking-[0.16em] text-eyoliz-mauve uppercase">
          {label}
        </p>
        <p className="mt-0.5 truncate text-sm font-medium text-eyoliz-black">
          {value}
        </p>
      </div>
    </div>
  );
}

function OrderItemCard({ item }: { item: CustomerOrderItem }) {
  const imageSrc = item.product_image
    ? resolveFileUrl(item.product_image)
    : getFallbackImageSrc();
  const isWebVisible = item.web_visible === true;
  const productHref =
    isWebVisible && item.product_slug
      ? getProductHref({ slug: item.product_slug })
      : null;
  const isClickable = Boolean(productHref) || item.product_slug != null;

  const handleUnavailableClick = () => {
    toast.message("This product is not available right now");
  };

  const body = (
    <div className="flex gap-3 sm:gap-4">
      <div
        className={cn(
          "relative size-16 shrink-0 overflow-hidden border border-eyoliz-beige/80 bg-eyoliz-cream sm:size-20",
          PRODUCT_JEWEL_SHAPE_SM,
          isClickable && "transition-colors group-hover:border-eyoliz-gold/50",
        )}
      >
        <Image
          src={imageSrc}
          alt={item.product_name}
          fill
          sizes="80px"
          className={cn(
            "object-cover object-center",
            isClickable &&
              "transition-transform duration-500 group-hover:scale-105",
          )}
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
        <div className="min-w-0">
          <p
            className={cn(
              "line-clamp-2 font-serif text-[15px] leading-snug text-eyoliz-black sm:text-base",
              isClickable &&
                "transition-colors group-hover:text-eyoliz-gold-dark",
            )}
          >
            {item.product_name}
          </p>
          <p className="mt-1 text-[11px] tracking-wide text-eyoliz-black/50 sm:text-xs">
            {formatOrderItemQuantity(item)} · {formatPriceDecimal(item.rate)} each
          </p>
        </div>

        <div className="flex items-end justify-between gap-2">
          <span className="text-[10px] font-medium tracking-[0.14em] text-eyoliz-mauve uppercase sm:text-[11px]">
            Line total
          </span>
          <span
            className={cn(
              "bg-eyoliz-pink/80 px-2.5 py-1 text-sm font-semibold text-eyoliz-black",
              PRODUCT_JEWEL_SHAPE_XS,
            )}
          >
            {formatPriceDecimal(item.total)}
          </span>
        </div>
      </div>
    </div>
  );

  if (productHref) {
    return (
      <Link
        prefetch={false}
        href={productHref}
        className="group block border-b border-eyoliz-beige/60 px-3 py-3.5 last:border-0 sm:px-5 sm:py-4"
      >
        {body}
      </Link>
    );
  }

  if (item.product_slug && !isWebVisible) {
    return (
      <button
        type="button"
        onClick={handleUnavailableClick}
        className="group block w-full border-b border-eyoliz-beige/60 px-3 py-3.5 text-left last:border-0 sm:px-5 sm:py-4"
      >
        {body}
      </button>
    );
  }

  return (
    <div className="border-b border-eyoliz-beige/60 px-3 py-3.5 last:border-0 sm:px-5 sm:py-4">
      {body}
    </div>
  );
}

export function OrderDetailPageContent({ orderId }: OrderDetailPageContentProps) {
  const { hydrated, isAuthenticated } = useAuth();
  const canFetch = hydrated && isAuthenticated;
  const { data: order, isLoading, isError, error } = useGetCustomerOrder(
    orderId,
    canFetch,
  );
  const {
    data: itemsPages,
    isLoading: itemsLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useGetCustomerOrderItems(orderId, canFetch);
  const [downloadingInvoice, setDownloadingInvoice] = useState(false);
  const [downloadingPhotos, setDownloadingPhotos] = useState(false);
  const [openingReceipt, setOpeningReceipt] = useState(false);
  const [changeAddressOpen, setChangeAddressOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);

  const orderItems = useMemo(
    () => itemsPages?.pages.flatMap((page) => page.items) ?? [],
    [itemsPages],
  );
  const itemsTotal = order?.items_count ?? orderItems.length;
  const itemsScrollRef = useRef<HTMLDivElement | null>(null);
  const itemsLoadMoreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = itemsLoadMoreRef.current;
    if (!node || !hasNextPage || isFetchingNextPage) return;

    const mq = window.matchMedia("(min-width: 1024px)");
    const getRoot = () => (mq.matches ? itemsScrollRef.current : null);

    let observer: IntersectionObserver | null = null;

    const connect = () => {
      observer?.disconnect();
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            void fetchNextPage();
          }
        },
        { root: getRoot(), rootMargin: "120px 0px", threshold: 0 },
      );
      observer.observe(node);
    };

    connect();
    mq.addEventListener("change", connect);
    return () => {
      mq.removeEventListener("change", connect);
      observer?.disconnect();
    };
  }, [fetchNextPage, hasNextPage, isFetchingNextPage, orderItems.length]);

  const handleDownloadInvoice = async () => {
    if (downloadingInvoice || !order) return;
    setDownloadingInvoice(true);
    try {
      await downloadCustomerOrderInvoiceAPI(orderId, order.order_number);
    } catch (err) {
      await showErrorAlert(
        getOrderErrorMessage(err, "Unable to download invoice."),
        "Download failed",
      );
    } finally {
      setDownloadingInvoice(false);
    }
  };

  const handleDownloadPhotos = async () => {
    if (downloadingPhotos || !order) return;

    setDownloadingPhotos(true);
    try {
      await downloadCustomerOrderProductPhotosAPI(orderId, order.order_number);
    } catch (err) {
      await showErrorAlert(
        getOrderErrorMessage(err, "Unable to download product photos."),
        "Download failed",
      );
    } finally {
      setDownloadingPhotos(false);
    }
  };

  const handleOpenReceipt = async () => {
    if (openingReceipt || !order) return;
    setOpeningReceipt(true);
    try {
      await openCustomerOrderPaymentReceiptAPI(orderId, order.order_number);
    } catch (err) {
      await showErrorAlert(
        getOrderErrorMessage(err, "Unable to download payment receipt."),
        "Download failed",
      );
    } finally {
      setOpeningReceipt(false);
    }
  };

  const showReceipt = order && !isCancelledOrderStatus(order.status);
  const isPaid = order ? isPaidOrder(order) : false;
  const showInvoice = order ? isInvoiceDownloadOrderStatus(order.status) : false;
  const canChangeAddress = order ? canChangeOrderShippingAddress(order) : false;
  const canReview = order
    ? (order.can_review ?? isDeliveredOrderStatus(order.status))
    : false;
  const trackingUrl = buildDtdcTrackUrl(order?.dtdc_no, {
    orderId: order?.id || orderId,
  });

  return (
    <div className="mx-auto max-w-5xl px-3 py-3 sm:px-4 sm:py-4 lg:px-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <Link
          prefetch={false}
          href="/account/orders"
          className={cn(
            "inline-flex h-9 items-center gap-1.5 border border-eyoliz-beige bg-eyoliz-white px-3 text-[11px] font-semibold tracking-[0.1em] text-eyoliz-black/70 uppercase transition-colors hover:border-eyoliz-gold hover:bg-eyoliz-champagne",
            PRODUCT_JEWEL_SHAPE_MD,
          )}
        >
          <ArrowLeft className="size-3.5" strokeWidth={1.75} />
          Orders
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {trackingUrl ? (
            <Link
              prefetch={false}
              href={trackingUrl}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 bg-eyoliz-gold-dark px-3.5 text-[11px] font-semibold tracking-[0.1em] text-white uppercase transition-colors hover:bg-eyoliz-black",
                PRODUCT_JEWEL_SHAPE_SM,
              )}
            >
              <LocateIcon className="size-3.5" strokeWidth={1.75} />
              Track
            </Link>
          ) : null}
          {showReceipt ? (
            <Button
              type="button"
              onClick={handleOpenReceipt}
              disabled={openingReceipt}
              className={cn(
                "h-9 bg-eyoliz-gold-light border border-eyoliz-gold-dark px-3 text-[11px] font-semibold tracking-[0.1em] text-eyoliz-black uppercase hover:bg-eyoliz-gold/40",
                PRODUCT_JEWEL_SHAPE_SM,
              )}
            >
              {openingReceipt ? (
                <NilmukhLoader className="size-3.5"/>
              ) : (
                <ExternalLink className="size-3.5" />
              )}
               Payment Receipt
            </Button>
          ) : null}
          {showInvoice ? (
            <Button
              type="button"
              onClick={handleDownloadInvoice}
              disabled={downloadingInvoice}
              className={cn(
                "h-9 bg-eyoliz-black px-3 text-[11px] font-semibold tracking-[0.1em] text-white uppercase hover:bg-eyoliz-charcoal",
                PRODUCT_JEWEL_SHAPE_SM,
              )}
            >
              {downloadingInvoice ? (
                <NilmukhLoader className="size-3.5"/>
              ) : (
                <Download className="size-3.5" />
              )}
              Invoice
            </Button>
          ) : null}
          {order ? (
            <Button
              type="button"
              onClick={() => void handleDownloadPhotos()}
              disabled={downloadingPhotos}
              className={cn(
                "h-9 border border-eyoliz-gold/50 bg-eyoliz-white px-3 text-[11px] font-semibold tracking-[0.1em] text-eyoliz-black uppercase hover:bg-eyoliz-champagne",
                PRODUCT_JEWEL_SHAPE_SM,
              )}
            >
              {downloadingPhotos ? (
                <NilmukhLoader className="size-3.5"/>
              ) : (
                <Images className="size-3.5" />
              )}
              Photos
            </Button>
          ) : null}
          {canReview ? (
            <Button
              type="button"
              onClick={() => setReviewOpen(true)}
              className={cn(
                "h-9 border border-eyoliz-gold-dark bg-eyoliz-gold/30 px-3 text-[11px] font-semibold tracking-[0.1em] text-eyoliz-black uppercase hover:bg-eyoliz-gold/50",
                PRODUCT_JEWEL_SHAPE_SM,
              )}
            >
              <Star className="size-3.5 fill-eyoliz-gold-dark text-eyoliz-gold-dark" />
              {order?.has_review ? "Edit Review" : "Review"}
            </Button>
          ) : null}
        </div>
      </div>

      {isLoading ? (
        <JewelPanel>
          <div className="flex flex-col items-center justify-center gap-3 px-4 py-14">
            <NilmukhLoader className="size-7 text-eyoliz-gold-dark"/>
            <p className="text-sm text-eyoliz-black/45">Loading order…</p>
          </div>
        </JewelPanel>
      ) : isError || !order ? (
        <div
          className={cn(
            "border border-red-200 bg-red-50 px-4 py-8 text-center text-sm text-red-700",
            PRODUCT_JEWEL_SHAPE_SM,
          )}
        >
          {getOrderErrorMessage(error, "Unable to load order details.")}
        </div>
      ) : (
        <div className="space-y-3 sm:space-y-4">
          <JewelPanel>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-eyoliz-beige/60 bg-eyoliz-cream/50 px-3 py-2.5 sm:px-4">
              <div className="min-w-0">
                <p className="font-mono text-base font-semibold text-eyoliz-black sm:text-lg">
                  #{order.order_number}
                </p>
                <p className="mt-0.5 text-[11px] text-eyoliz-black/45">
                  {formatOrderDate(order.created_at)}
                 
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={cn(
                    "border px-2.5 py-1 text-[10px] font-semibold tracking-[0.1em] uppercase",
                    PRODUCT_JEWEL_SHAPE_XS,
                    getOrderStatusClass(order.status),
                  )}
                >
                  {formatOrderStatusLabel(order.status)}
                </span>
                {isPaid ? (
                  <span
                    className={cn(
                      "border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold tracking-[0.1em] text-emerald-700 uppercase",
                      PRODUCT_JEWEL_SHAPE_XS,
                    )}
                  >
                    Paid
                  </span>
                ) : null}
                {trackingUrl ? (
                  <Link
                    prefetch={false}
                    href={trackingUrl}
                    className={cn(
                      "inline-flex h-8 items-center gap-1 bg-eyoliz-gold-dark px-2.5 text-[10px] font-semibold tracking-[0.1em] text-white uppercase transition-colors hover:bg-eyoliz-black sm:hidden",
                      PRODUCT_JEWEL_SHAPE_XS,
                    )}
                  >
                    <LocateIcon className="size-3" strokeWidth={1.75} />
                    Track
                  </Link>
                ) : null}
              </div>
            </div>

            {/* <div className="grid grid-cols-2 gap-2 p-3 sm:grid-cols-4 sm:gap-2.5 sm:p-3.5">
              <MetaChip
                icon={CalendarDays}
                label="Placed"
                value={formatOrderDate(order.created_at)}
              />
              <MetaChip
                icon={CreditCard}
                label="Payment"
                value={order.payment_method || "—"}
              />
              <MetaChip
                icon={ShoppingBag}
                label="Items"
                value={`${order.items?.length ?? 0}`}
              />
              <MetaChip
                icon={Package}
                label="Total"
                value={formatPriceDecimal(order.total_amount)}
              />
            </div> */}
          </JewelPanel>

          <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(240px,300px)] lg:items-start lg:gap-4">
            <JewelPanel>
              <div className="flex items-center gap-2 border-b border-eyoliz-beige/70 bg-eyoliz-cream/60 px-3 py-2.5 sm:px-4">
                <span
                  className={cn(
                    "flex size-7 items-center justify-center bg-eyoliz-pink/80 text-eyoliz-gold-dark",
                    PRODUCT_JEWEL_SHAPE_SM,
                  )}
                >
                  <Package className="size-3.5" strokeWidth={1.5} />
                </span>
                <h3 className="font-serif text-sm text-eyoliz-black sm:text-base">
                  Items ({itemsTotal})
                </h3>
              </div>
              <div
                ref={itemsScrollRef}
                className="lg:max-h-[calc(5*7.25rem)] lg:overflow-y-auto lg:overscroll-contain"
              >
                {itemsLoading && orderItems.length === 0 ? (
                  <div className="flex items-center justify-center gap-2 px-4 py-10 text-sm text-eyoliz-black/45">
                    <NilmukhLoader className="size-4 text-eyoliz-gold-dark"/>
                    Loading items…
                  </div>
                ) : orderItems.length === 0 ? (
                  <p className="px-4 py-8 text-center text-sm text-eyoliz-black/45">
                    No items in this order.
                  </p>
                ) : (
                  <>
                    {orderItems.map((item, index) => (
                      <OrderItemCard
                        key={item.id || `${item.product_id}-${index}`}
                        item={item}
                      />
                    ))}
                    {hasNextPage ? (
                      <div
                        ref={itemsLoadMoreRef}
                        className="flex items-center justify-center gap-2 border-t border-eyoliz-beige/50 px-4 py-3 text-xs text-eyoliz-black/45"
                        aria-hidden={!isFetchingNextPage}
                      >
                        {isFetchingNextPage ? (
                          <>
                            <NilmukhLoader className="size-3.5 text-eyoliz-gold-dark"/>
                            Loading more…
                          </>
                        ) : (
                          <span className="h-1 w-1" />
                        )}
                      </div>
                    ) : null}
                  </>
                )}
              </div>
            </JewelPanel>

            <aside className="space-y-3 lg:sticky lg:top-24 lg:self-start">
              {order.shipping_address || canChangeAddress ? (
                <JewelPanel>
                  <div className="flex items-center justify-between gap-2 border-b border-eyoliz-beige/70 bg-eyoliz-cream/60 px-3 py-2.5">
                    <div className="flex min-w-0 items-center gap-2">
                      <MapPin className="size-3.5 shrink-0 text-eyoliz-gold-dark" strokeWidth={1.5} />
                      <h3 className="font-serif text-sm text-eyoliz-black">Shipping</h3>
                    </div>
                    {canChangeAddress ? (
                      <button
                        type="button"
                        onClick={() => setChangeAddressOpen(true)}
                        className={cn(
                          "shrink-0 border border-eyoliz-gold/45 bg-eyoliz-white px-2.5 py-1 text-[10px] font-semibold tracking-[0.1em] text-eyoliz-gold-dark uppercase transition-colors hover:bg-eyoliz-champagne",
                          PRODUCT_JEWEL_SHAPE_XS,
                        )}
                      >
                        Change
                      </button>
                    ) : null}
                  </div>
                  {order.shipping_address ? (
                    <p className="px-3 py-3 text-[13px] leading-relaxed whitespace-pre-line text-eyoliz-black/65">
                      {order.shipping_address}
                    </p>
                  ) : (
                    <p className="px-3 py-3 text-[13px] text-eyoliz-black/45">
                      No shipping address on this order.
                    </p>
                  )}
                </JewelPanel>
              ) : null}

              <ChangeOrderShippingAddressDialog
                orderId={orderId}
                open={changeAddressOpen}
                onOpenChange={setChangeAddressOpen}
                currentAddressId={order.customer_address_id}
              />

              <OrderReviewDialog
                orderId={orderId}
                orderNumber={order.order_number}
                items={orderItems}
                open={reviewOpen}
                onOpenChange={setReviewOpen}
              />

              {order.is_gst ? (
                <JewelPanel>
                  <div className="flex items-center gap-2 border-b border-eyoliz-beige/70 bg-eyoliz-cream/60 px-3 py-2.5">
                    <CreditCard className="size-3.5 text-eyoliz-gold-dark" strokeWidth={1.5} />
                    <h3 className="font-serif text-sm text-eyoliz-black">GST</h3>
                  </div>
                  <div className="space-y-2 px-3 py-3 text-[13px]">
                    {order.company_name ? (
                      <p className="font-medium text-eyoliz-black">{order.company_name}</p>
                    ) : null}
                    {order.gst_number ? (
                      <p className="font-mono text-eyoliz-black">{order.gst_number}</p>
                    ) : null}
                    <a
                      href={buildTelHref()}
                      className="flex items-start gap-1.5 text-[12px] text-eyoliz-black/65"
                    >
                      <Phone className="mt-0.5 size-3 shrink-0 text-eyoliz-gold-dark" strokeWidth={1.5} />
                      <span>
                        GST bill:{" "}
                        <span className="font-medium text-eyoliz-gold-dark">
                          {STORE_PHONE_DISPLAY} / {STORE_PHONE_2_DISPLAY}
                        </span>
                      </span>
                    </a>
                  </div>
                </JewelPanel>
              ) : null}

              <JewelPanel>
                <div className="border-b border-eyoliz-beige/70 bg-eyoliz-cream/60 px-3 py-2.5">
                  <h3 className="font-serif text-sm text-eyoliz-black">Summary</h3>
                </div>

                <div className="space-y-2 px-3 py-3 text-[13px]">
                  <div className="flex justify-between gap-3 text-eyoliz-black/60">
                    <span>Product</span>
                    <span className="font-medium text-eyoliz-black">
                      {formatPriceDecimal(order.subtotal)}
                    </span>
                  </div>

                  {order.discount > 0 ? (
                    <div className="flex justify-between gap-3 text-eyoliz-black/60">
                      <span>
                        Discount
                        {order.discount_percent ? ` (${order.discount_percent}%)` : ""}
                      </span>
                      <span className="font-medium text-emerald-700">
                        −{formatPriceDecimal(order.discount)}
                      </span>
                    </div>
                  ) : null}

                  {(order.coupon_discount ?? 0) > 0 ? (
                    <div className="flex justify-between gap-3 text-eyoliz-black/60">
                      <span>
                        Coupon{order.coupon_code ? ` (${order.coupon_code})` : ""}
                      </span>
                      <span className="font-medium text-emerald-700">
                        −{formatPriceDecimal(order.coupon_discount ?? 0)}
                      </span>
                    </div>
                  ) : null}

                  {Number(order.tax) > 0 ? (
                    <div className="flex justify-between gap-3 text-eyoliz-black/60">
                      <span>GST (3%)</span>
                      <span className="font-medium text-eyoliz-black">
                        +{formatPriceDecimal(order.tax)}
                      </span>
                    </div>
                  ) : null}

                  <div className="flex justify-between gap-3 text-eyoliz-black/60">
                    <span>Shipping</span>
                    <span
                      className={cn(
                        "font-medium",
                        order.shipping === 0 || order.free_shipping
                          ? "text-emerald-700"
                          : "text-eyoliz-black",
                      )}
                    >
                      {order.shipping === 0 || order.free_shipping
                        ? "FREE"
                        : formatPriceDecimal(order.shipping)}
                    </span>
                  </div>

                  <div className="eyoliz-gold-line h-px w-full opacity-50" />

                  <div className="flex items-center justify-between gap-3 pt-0.5">
                    <span className="text-[10px] font-medium tracking-[0.12em] text-eyoliz-mauve uppercase">
                      Total
                    </span>
                    <span
                      className={cn(
                        "bg-eyoliz-pink px-2.5 py-1 font-serif text-base font-semibold text-eyoliz-black",
                        PRODUCT_JEWEL_SHAPE_SM,
                      )}
                    >
                      {formatPriceDecimal(order.total_amount)}
                    </span>
                  </div>

                </div>
              </JewelPanel>
            </aside>
          </div>
        </div>
      )}
    </div>
  );
}
