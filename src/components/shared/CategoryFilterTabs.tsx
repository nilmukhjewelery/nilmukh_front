"use client";

import { cn } from "@/lib/utils";

export const PRODUCT_FILTERS = ["Men", "Women", "Kids"] as const;
export type ProductFilter = (typeof PRODUCT_FILTERS)[number];

type CategoryFilterTabsProps = {
  active: ProductFilter | null;
  onChange: (filter: ProductFilter | null) => void;
  className?: string;
  flat?: boolean;
  compact?: boolean;
};

export function CategoryFilterTabs({
  active,
  onChange,
  className,
  flat = false,
  compact = false,
}: CategoryFilterTabsProps) {
  return (
    <div
      className={cn(
        "flex items-center",
        compact ? "gap-1.5" : "flex-wrap gap-3",
        className,
      )}
      role="tablist"
      aria-label="Filter by category"
    >
      {PRODUCT_FILTERS.map((filter) => {
        const isActive = active === filter;
        return (
          <button
            key={filter}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(isActive ? null : filter)}
            className={cn(
              "relative shrink-0 overflow-hidden rounded-full border font-medium uppercase transition-all duration-300",
              compact
                ? "px-3 py-1.5 text-[10px] tracking-[0.08em] sm:px-5 sm:py-2 sm:text-xs sm:tracking-[0.12em]"
                : "px-7 py-2.5 text-xs tracking-[0.14em]",
              isActive
                ? cn(
                    "border-eyoliz-gold bg-eyoliz-gold text-eyoliz-white",
                    !flat && "shadow-[0_4px_20px_var(--eyoliz-gold-glow)]",
                  )
                : cn(
                    "border-eyoliz-gold/60 bg-transparent text-eyoliz-black hover:border-eyoliz-gold hover:bg-eyoliz-gold hover:text-eyoliz-white",
                    !flat && "hover:-translate-y-0.5 hover:shadow-[0_4px_16px_rgba(20,184,166,0.3)]",
                  ),
            )}
          >
            {filter}
          </button>
        );
      })}
    </div>
  );
}
