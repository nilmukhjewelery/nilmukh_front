"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { PRODUCT_JEWEL_SHAPE_XS } from "@/components/products/productJewelShape";

type JewelFilterButtonProps = {
  label?: string;
  icon?: ReactNode;
  active: boolean;
  compact?: boolean;
  onClick?: () => void;
  role?: string;
  "aria-label"?: string;
  "aria-selected"?: boolean;
  className?: string;
};

/**
 * Jewel-cut filter button with a real border: the outer clipped layer is the
 * border color, the inner clipped layer is the fill (clip-path removes CSS
 * borders at the cut corners, so a border class alone won't work).
 */
export function JewelFilterButton({
  label,
  icon,
  active,
  compact = true,
  onClick,
  role,
  "aria-label": ariaLabel,
  "aria-selected": ariaSelected,
  className,
}: JewelFilterButtonProps) {
  const iconOnly = Boolean(icon) && !label;

  return (
    <button
      type="button"
      onClick={onClick}
      role={role}
      aria-label={ariaLabel ?? label}
      aria-pressed={ariaSelected === undefined ? active : undefined}
      aria-selected={ariaSelected}
      className={cn(
        "group inline-flex shrink-0 p-px transition-all duration-300",
        PRODUCT_JEWEL_SHAPE_XS,
        active
          ? "bg-eyoliz-gold-dark drop-shadow-[0_3px_8px_rgba(15,118,110,0.35)]"
          : "bg-eyoliz-gold/55 hover:bg-eyoliz-gold-dark",
        className,
      )}
    >
      <span
        className={cn(
          "inline-flex items-center justify-center font-semibold tracking-[0.08em] uppercase transition-all duration-300",
          PRODUCT_JEWEL_SHAPE_XS,
          iconOnly
            ? compact
              ? "size-7"
              : "size-8"
            : compact
              ? "h-7 min-w-14 px-3 text-[10px] sm:h-7 sm:min-w-16 sm:px-4 sm:text-[11px]"
              : "h-8 min-w-14 px-4 text-[11px] sm:px-5 sm:text-xs",
          active
            ? "bg-eyoliz-pink-deep text-white"
            : "bg-eyoliz-ivory text-eyoliz-black/75 group-hover:bg-eyoliz-champagne",
        )}
      >
        {icon ?? label}
      </span>
    </button>
  );
}
