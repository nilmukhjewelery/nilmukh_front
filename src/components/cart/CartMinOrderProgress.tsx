"use client";

import { MIN_ORDER_AMOUNT } from "@/lib/cartConstants";
import {
  NilmukhCheckIcon as Check,
} from "@/components/shared/NilmukhIcons";
import { formatPrice } from "@/lib/formatPrice";
import { cn } from "@/lib/utils";
import { PRODUCT_JEWEL_SHAPE_MD } from "@/components/products/productJewelShape";

type CartMinOrderProgressProps = {
  subtotal: number;
  minOrderAmount?: number;
  variant?: "default" | "compact";
  className?: string;
};

export function CartMinOrderProgress({
  subtotal,
  minOrderAmount = MIN_ORDER_AMOUNT,
  variant = "default",
  className,
}: CartMinOrderProgressProps) {
  const safeMin = Math.max(minOrderAmount || MIN_ORDER_AMOUNT, 1);
  const progress = Math.min(100, Math.max(0, (subtotal / safeMin) * 100));
  const qualifies = subtotal >= safeMin;
  const remaining = Math.max(0, safeMin - subtotal);

  if (variant === "compact") {
    return (
      <div className={cn("space-y-2", className)}>
        <div className="flex items-center justify-end gap-2 text-[10px]">
          
          <span className="font-medium text-eyoliz-black">
            {formatPrice(subtotal)}
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-eyoliz-beige/80">
          <div
            className={cn(
              "h-full rounded-full transition-[width] duration-500 ease-out",
              qualifies
                ? "bg-linear-to-r from-eyoliz-gold to-eyoliz-gold-dark"
                : "bg-linear-to-r from-eyoliz-gold/75 to-eyoliz-gold",
            )}
            style={{ width: `${progress}%` }}
            role="progressbar"
            aria-valuenow={Math.round(progress)}
            aria-valuemin={0}
            aria-valuemax={100}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "border px-4 py-4",
        PRODUCT_JEWEL_SHAPE_MD,
        qualifies
          ? "border-eyoliz-gold/35 bg-eyoliz-champagne/40"
          : "border-eyoliz-beige bg-eyoliz-ivory/60",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-eyoliz-black/70 uppercase">
            Minimum order
          </p>
          <p className="mt-0.5 font-mono text-lg text-eyoliz-black">
            {formatPrice(safeMin)}
          </p>
          <p className="mt-1 text-[11px] leading-snug text-eyoliz-black/50">
            Product total only · shipping charged separately
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-eyoliz-black/50">Your cart</p>
          <p className="font-mono text-lg text-eyoliz-black">{formatPrice(subtotal)}</p>
        </div>
      </div>

      <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-eyoliz-beige/80">
        <div
          className={cn(
            "h-full min-w-0 rounded-full transition-[width] duration-500 ease-out",
            qualifies
              ? "bg-linear-to-r from-eyoliz-gold to-eyoliz-gold-dark"
              : "bg-linear-to-r from-eyoliz-gold/70 to-eyoliz-gold",
            progress > 0 && progress < 2 && "min-w-1",
          )}
          style={{ width: `${progress}%` }}
          role="progressbar"
          aria-valuenow={Math.round(progress)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Cart progress toward minimum order of ${formatPrice(safeMin)}`}
        />
      </div>

      <p
        className={cn(
          "mt-3 text-sm",
          qualifies ? "flex items-center gap-1.5 text-eyoliz-gold-dark" : "text-eyoliz-black/60",
        )}
      >
        {qualifies ? (
          <>
            <Check className="size-4 shrink-0" strokeWidth={2} />
            Minimum order met (shipping not included in this amount).
          </>
        ) : (
          <>
            Add{" "}
            <span className="font-semibold text-eyoliz-black">{formatPrice(remaining)}</span>{" "}
            more in products to unlock checkout. Shipping is extra.
          </>
        )}
      </p>
    </div>
  );
}
