"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  NilmukhChevronRightIcon as ChevronRight,
  NilmukhCloseIcon as X,
} from "@/components/shared/NilmukhIcons";
import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
import {
  Check, Percent, Tag, Ticket } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cartKeys } from "@/hooks/useCart";
import {
  couponKeys,
  getCouponErrorMessage,
  useAvailableCoupons,
  useGuestAvailableCoupons,
} from "@/hooks/useCoupon";
import { formatPrice } from "@/lib/formatPrice";
import { useAuth } from "@/provider/AuthProvider";
import { useCart } from "@/provider/CartProvider";
import type { AvailableCoupon } from "@/types/Coupon";
import { PRODUCT_JEWEL_SHAPE_SM } from "@/components/products/productJewelShape";
import { cn } from "@/lib/utils";

/** Hide coupons that have not started yet or already expired. */
function isCouponCurrentlyValid(coupon: AvailableCoupon, now = Date.now()): boolean {
  if (!(Number(coupon.discount_amount) > 0)) return false;
  if (coupon.starts_at) {
    const start = new Date(coupon.starts_at).getTime();
    if (Number.isFinite(start) && start > now) return false;
  }
  if (coupon.ends_at) {
    const end = new Date(coupon.ends_at).getTime();
    if (Number.isFinite(end) && end < now) return false;
  }
  return true;
}

function formatCouponOffer(coupon: AvailableCoupon): string {
  if (coupon.discount_type === "percent") {
    const cap =
      coupon.max_discount_amount != null
        ? ` · up to ${formatPrice(coupon.max_discount_amount)}`
        : "";
    return `${coupon.discount_value}% OFF${cap}`;
  }
  return `${formatPrice(coupon.discount_value)} OFF`;
}

function CouponCard({
  coupon,
  applied,
  applying,
  onApply,
}: {
  coupon: AvailableCoupon;
  applied: boolean;
  applying: boolean;
  onApply: () => void;
}) {
  return (
    <div
      className={cn(
        "border bg-eyoliz-white p-3 transition-colors",
        applied
          ? "border-emerald-400/70 bg-emerald-50/40"
          : "border-eyoliz-beige/80",
        PRODUCT_JEWEL_SHAPE_SM,
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "flex size-9 shrink-0 items-center justify-center border",
            applied
              ? "border-emerald-300 bg-emerald-100 text-emerald-700"
              : "border-eyoliz-gold/30 bg-eyoliz-champagne/50 text-eyoliz-gold-dark",
            PRODUCT_JEWEL_SHAPE_SM,
          )}
        >
          {applied ? (
            <Check className="size-4" strokeWidth={2} />
          ) : (
            <Percent className="size-4" strokeWidth={1.75} />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "border border-dashed px-2 py-0.5 font-mono text-[11px] font-semibold tracking-wide uppercase",
                applied
                  ? "border-emerald-400 text-emerald-800"
                  : "border-eyoliz-gold/50 text-eyoliz-black",
              )}
            >
              {coupon.code}
            </span>
            <span className="text-[11px] font-medium text-eyoliz-gold-dark">
              {formatCouponOffer(coupon)}
            </span>
          </div>
          <p className="mt-1 text-[13px] font-medium text-eyoliz-black">
            {coupon.title}
          </p>
          {coupon.description ? (
            <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-eyoliz-black/50">
              {coupon.description}
            </p>
          ) : null}
          <p className="mt-1.5 text-[12px] font-medium text-emerald-700">
            Save {formatPrice(coupon.discount_amount)} on this order
          </p>
        </div>

        <Button
          type="button"
          size="sm"
          disabled={applied || applying}
          onClick={onApply}
          className={cn(
            "h-8 shrink-0 rounded-none px-3 text-[10px] font-semibold tracking-[0.1em] uppercase",
            PRODUCT_JEWEL_SHAPE_SM,
            applied
              ? "border border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-50"
              : "bg-eyoliz-black text-eyoliz-white hover:bg-eyoliz-gold-dark",
          )}
        >
          {applied ? "Applied" : applying ? "…" : "Apply"}
        </Button>
      </div>
    </div>
  );
}

export function CartCouponSection({ className }: { className?: string }) {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();
  const {
    items,
    couponCode,
    couponDiscount,
    couponId,
    subtotal,
    applyCoupon,
    removeCoupon,
  } = useCart();
  const [open, setOpen] = useState(false);
  const [codeInput, setCodeInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const clearingInvalidRef = useRef(false);

  const guestItems = useMemo(
    () =>
      isAuthenticated
        ? []
        : items.map((item) => ({
            product_id: item.productId,
            quantity: item.quantity,
            price: item.price,
            box_quantity: item.boxQuantity || 0,
          })),
    [isAuthenticated, items],
  );

  const authCouponsQuery = useAvailableCoupons(isAuthenticated && subtotal > 0);
  const guestCouponsQuery = useGuestAvailableCoupons(
    guestItems,
    !isAuthenticated && subtotal > 0,
  );
  const couponsQuery = isAuthenticated ? authCouponsQuery : guestCouponsQuery;

  const available = useMemo(
    () =>
      (couponsQuery.data?.available ?? []).filter((coupon) =>
        isCouponCurrentlyValid(coupon),
      ),
    [couponsQuery.data?.available],
  );

  const serverAppliedId = couponsQuery.data?.applied_coupon_id ?? null;
  const couponsReady = couponsQuery.isSuccess && !couponsQuery.isFetching;
  const activeCouponId = couponId ?? null;
  const activeCouponCode = couponCode ?? null;
  // Until offers load, keep current cart coupon; after load, only keep if still valid.
  const appliedStillValid = !couponsReady
    ? Boolean(activeCouponId && activeCouponCode && couponDiscount > 0)
    : Boolean(
        activeCouponId
          && available.some((coupon) => coupon.id === activeCouponId)
          && (isAuthenticated ? serverAppliedId === activeCouponId : true),
      );
  const showApplied = Boolean(
    activeCouponCode && couponDiscount > 0 && activeCouponId && appliedStillValid,
  );
  const appliedId = showApplied ? activeCouponId : null;

  const removeCouponRef = useRef(removeCoupon);
  removeCouponRef.current = removeCoupon;

  // Applied coupon expired / inactive / ineligible → drop from cart UI.
  useEffect(() => {
    if (!couponsReady) return;
    if (!activeCouponId && !activeCouponCode) {
      clearingInvalidRef.current = false;
      return;
    }
    if (appliedStillValid || clearingInvalidRef.current) return;

    clearingInvalidRef.current = true;
    void (async () => {
      try {
        await removeCouponRef.current();
      } catch {
        await queryClient.invalidateQueries({ queryKey: cartKeys.summary() });
      } finally {
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: cartKeys.summary() }),
          queryClient.invalidateQueries({ queryKey: couponKeys.available() }),
        ]);
        clearingInvalidRef.current = false;
      }
    })();
  }, [
    activeCouponCode,
    activeCouponId,
    appliedStillValid,
    couponsReady,
    queryClient,
  ]);

  const bestOffer = useMemo(() => {
    if (!available.length) return null;
    return [...available].sort(
      (a, b) => (b.discount_amount || 0) - (a.discount_amount || 0),
    )[0];
  }, [available]);

  const applyCode = async (raw: string, coupon_id?: string) => {
    const code = raw.trim();
    if (!code && !coupon_id) return;
    setError(null);
    setPendingId(coupon_id || code);
    setBusy(true);
    try {
      await applyCoupon(coupon_id ? { coupon_id } : { code });
      setCodeInput("");
      setOpen(false);
      void queryClient.invalidateQueries({ queryKey: couponKeys.available() });
    } catch (err) {
      setError(getCouponErrorMessage(err, "Unable to apply coupon."));
    } finally {
      setPendingId(null);
      setBusy(false);
    }
  };

  const handleRemove = async () => {
    setError(null);
    setBusy(true);
    try {
      await removeCoupon();
      void queryClient.invalidateQueries({ queryKey: couponKeys.available() });
    } catch (err) {
      setError(getCouponErrorMessage(err, "Unable to remove coupon."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={cn("space-y-2", className)}>
      <Drawer
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setError(null);
          else void couponsQuery.refetch();
        }}
        direction="bottom"
      >
        {showApplied ? (
          <div
            className={cn(
              "flex items-center gap-2.5 border border-emerald-300/80 bg-emerald-50/50 px-3 py-2.5",
              PRODUCT_JEWEL_SHAPE_SM,
            )}
          >
            <div
              className={cn(
                "flex size-8 shrink-0 items-center justify-center bg-emerald-100 text-emerald-700",
                PRODUCT_JEWEL_SHAPE_SM,
              )}
            >
              <Tag className="size-3.5" strokeWidth={1.75} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-medium text-emerald-800">
                ‘{couponCode}’ applied
              </p>
              <p className="text-[11px] text-emerald-700/80">
                You saved {formatPrice(couponDiscount)}
              </p>
            </div>
            <DrawerTrigger asChild>
              <button
                type="button"
                className="mr-1 text-[10px] font-semibold tracking-wide text-eyoliz-gold-dark uppercase underline-offset-2 hover:underline"
              >
                Change
              </button>
            </DrawerTrigger>
            <button
              type="button"
              onClick={() => void handleRemove()}
              disabled={busy}
              className="flex size-7 items-center justify-center text-eyoliz-black/45 transition hover:text-red-600"
              aria-label="Remove coupon"
            >
              {busy ? (
                <NilmukhLoader className="size-3.5"/>
              ) : (
                <X className="size-3.5" strokeWidth={1.75} />
              )}
            </button>
          </div>
        ) : (
          <DrawerTrigger asChild>
            <button
              type="button"
              className={cn(
                "flex w-full items-center gap-2.5 border border-eyoliz-beige/80 bg-eyoliz-champagne/30 px-3 py-2.5 text-left transition hover:border-eyoliz-gold/40 hover:bg-eyoliz-champagne/50",
                PRODUCT_JEWEL_SHAPE_SM,
              )}
            >
              <div
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center border border-eyoliz-gold/30 bg-eyoliz-white text-eyoliz-gold-dark",
                  PRODUCT_JEWEL_SHAPE_SM,
                )}
              >
                <Ticket className="size-3.5" strokeWidth={1.75} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-medium text-eyoliz-black">
                  Apply Coupon
                </p>
                <p className="truncate text-[11px] text-eyoliz-black/50">
                  {bestOffer
                    ? `Save up to ${formatPrice(bestOffer.discount_amount)} · ${available.length} offer${available.length === 1 ? "" : "s"}`
                    : couponsQuery.isLoading
                      ? "View available offers"
                      : "View available offers"}
                </p>
              </div>
              <ChevronRight
                className="size-4 shrink-0 text-eyoliz-black/35"
                strokeWidth={1.75}
              />
            </button>
          </DrawerTrigger>
        )}

        <DrawerContent
          className={cn(
            "inset-x-0 bottom-0 top-auto left-auto right-auto mx-auto h-auto max-h-[85dvh] w-full max-w-lg",
            "rounded-t-2xl border border-eyoliz-beige border-b-0 bg-eyoliz-ivory",
            "data-[vaul-drawer-direction=bottom]:inset-x-0 data-[vaul-drawer-direction=bottom]:bottom-0",
          )}
        >
          <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-eyoliz-beige" />
          <DrawerHeader className="border-b border-eyoliz-beige/60 text-left">
            <DrawerTitle className="font-mono text-base text-eyoliz-black">
              Apply Coupon
            </DrawerTitle>
            <DrawerDescription className="text-eyoliz-black/50">
              Enter a code or pick an offer for your bag
            </DrawerDescription>
          </DrawerHeader>

          <div className="space-y-4 overflow-y-auto px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3">
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                void applyCode(codeInput);
              }}
            >
              <Input
                value={codeInput}
                onChange={(e) => {
                  setCodeInput(e.target.value.toUpperCase());
                  setError(null);
                }}
                placeholder="Enter coupon code"
                className={cn(
                  "h-10 rounded-none border-eyoliz-beige bg-eyoliz-white font-mono text-sm tracking-wide uppercase",
                  PRODUCT_JEWEL_SHAPE_SM,
                )}
                autoCapitalize="characters"
              />
              <Button
                type="submit"
                disabled={!codeInput.trim() || busy}
                className={cn(
                  "h-10 shrink-0 rounded-none px-4 text-[11px] font-semibold tracking-[0.12em] uppercase",
                  PRODUCT_JEWEL_SHAPE_SM,
                  "bg-eyoliz-black text-eyoliz-white hover:bg-eyoliz-gold-dark",
                )}
              >
                {busy && pendingId === codeInput.trim() ? "…" : "Apply"}
              </Button>
            </form>

            {error ? (
              <p className="text-[12px] text-red-600">{error}</p>
            ) : null}

            <div>
              <p className="mb-2 text-[11px] font-semibold tracking-[0.12em] text-eyoliz-black/45 uppercase">
                Available offers
              </p>

              {couponsQuery.isLoading ? (
                <div className="flex justify-center py-8">
                  <NilmukhLoader className="size-5 text-eyoliz-gold-dark"/>
                </div>
              ) : available.length === 0 ? (
                <p className="py-6 text-center text-sm text-eyoliz-black/45">
                  No coupons available for this bag yet.
                </p>
              ) : (
                <div className="max-h-[50vh] space-y-2 overflow-y-auto pr-0.5">
                  {available.map((coupon) => (
                    <CouponCard
                      key={coupon.id}
                      coupon={coupon}
                      applied={appliedId === coupon.id}
                      applying={busy && pendingId === coupon.id}
                      onApply={() => void applyCode(coupon.code, coupon.id)}
                    />
                  ))}
                </div>
              )}
            </div>

            <DrawerClose asChild>
              <Button
                type="button"
                variant="outline"
                className={cn(
                  "h-9 w-full rounded-none border-eyoliz-gold/40 text-[11px] font-semibold tracking-widest uppercase",
                  PRODUCT_JEWEL_SHAPE_SM,
                )}
              >
                Close
              </Button>
            </DrawerClose>
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  );
}
