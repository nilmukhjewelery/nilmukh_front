"use client";

import { Tag } from "lucide-react";
import {
  NilmukhCheckIcon as Check,
} from "@/components/shared/NilmukhIcons";
import {
  CART_BENEFIT_TIERS,
  getCartBenefitHeadline,
  getCartBenefitProgress,
  calculateCartBenefits,
} from "@/lib/cartConstants";
import { cn } from "@/lib/utils";

type CartBenefitProgressProps = {
  subtotal: number;
  className?: string;
  compact?: boolean;
};

/** Marker centers at 10 / 30 / 50 / 70 / 90 — aligns with 5 equal label columns. */
const MARKER_PERCENTS = [10, 30, 50, 70, 90] as const;
const TRACK_START = MARKER_PERCENTS[0];
const TRACK_SPAN = MARKER_PERCENTS[MARKER_PERCENTS.length - 1] - TRACK_START;

export function CartBenefitProgress({
  subtotal,
  className,
  compact = false,
}: CartBenefitProgressProps) {
  const progress = getCartBenefitProgress(subtotal);
  const headline = getCartBenefitHeadline(subtotal);
  const benefits = calculateCartBenefits(subtotal);
  const fillWidth = (progress / 100) * TRACK_SPAN;

  const markerReached = (amount: number) => subtotal >= amount;

  return (
    <div className={cn("w-full", className)}>
      <p
        className={cn(
          "text-left font-bold text-eyoliz-black uppercase",
          compact
            ? "text-[11px] leading-snug tracking-[0.02em]"
            : "text-[10px] tracking-[0.12em] sm:text-[11px]",
        )}
      >
        {headline}
      </p>

      <div className={compact ? "mt-2.5" : "mt-4 sm:mt-5"}>
        {/* Amounts above */}
        <div className={cn("grid grid-cols-5", compact ? "mb-1.5 gap-1" : "mb-2.5 gap-0.5")}>
          {CART_BENEFIT_TIERS.map((tier) => (
            <p
              key={`top-${tier.amount}`}
              className={cn(
                "text-center font-semibold tracking-wide",
                compact ? "text-[10px]" : "text-[9px] sm:text-[10px]",
                markerReached(tier.amount)
                  ? "text-eyoliz-black"
                  : "text-eyoliz-black/40",
              )}
            >
              {tier.label}
            </p>
          ))}
        </div>

        {/* Track + markers */}
        <div className={cn("relative", compact ? "h-6" : "h-7 sm:h-8")}>
          <div
            className="absolute top-1/2 right-[10%] left-[10%] h-1.5 -translate-y-1/2 rounded-full bg-eyoliz-beige/90"
            aria-hidden="true"
          />
          <div
            className="absolute top-1/2 left-[10%] h-1.5 -translate-y-1/2 rounded-full bg-eyoliz-black transition-[width] duration-500 ease-out"
            style={{ width: `${fillWidth}%` }}
            role="progressbar"
            aria-valuenow={Math.round(progress)}
            aria-valuemin={0}
            aria-valuemax={100}
          />

          {CART_BENEFIT_TIERS.map((tier, index) => {
            const reached = markerReached(tier.amount);
            return (
              <span
                key={tier.amount}
                className={cn(
                  "absolute top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border transition-colors duration-300",
                  compact ? "size-5" : "size-6 sm:size-7",
                  reached
                    ? "border-eyoliz-black bg-eyoliz-black text-eyoliz-white"
                    : "border-eyoliz-beige bg-eyoliz-white text-eyoliz-black/35",
                )}
                style={{ left: `${MARKER_PERCENTS[index]}%` }}
              >
                {reached ? (
                  <Check className="size-3 sm:size-3.5" strokeWidth={2.5} />
                ) : (
                  <Tag className="size-3 sm:size-3.5" strokeWidth={1.75} />
                )}
              </span>
            );
          })}
        </div>

        {/* Rewards below */}
        <div className={cn("grid grid-cols-5", compact ? "mt-1.5 gap-1" : "mt-2.5 gap-0.5")}>
          {CART_BENEFIT_TIERS.map((tier) => (
            <p
              key={`reward-${tier.amount}`}
              className={cn(
                "text-center leading-tight font-medium tracking-wide uppercase",
                compact ? "text-[9px]" : "text-[8px] sm:text-[9px]",
                markerReached(tier.amount)
                  ? "text-eyoliz-black"
                  : "text-eyoliz-black/40",
              )}
            >
              {tier.reward}
            </p>
          ))}
        </div>
      </div>

      {(benefits.shipping > 0 || benefits.discount > 0) && (
        <p className={cn("text-left text-eyoliz-black/55", compact ? "mt-2 text-[10px]" : "mt-3 text-[10px] sm:text-[11px]")}>
          {benefits.discount > 0 ? (
            <>
              {benefits.discountPercent}% off applied · You save{" "}
              <span className="font-semibold text-eyoliz-black">
                ₹{benefits.discount.toLocaleString("en-IN")}
              </span>
            </>
          ) : (
            <>
              Shipping{" "}
              <span className="font-semibold text-eyoliz-black">
                ₹{benefits.shipping}
              </span>{" "}
              at checkout
            </>
          )}
        </p>
      )}
    </div>
  );
}
