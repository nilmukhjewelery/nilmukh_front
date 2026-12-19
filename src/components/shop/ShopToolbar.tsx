"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, X } from "lucide-react";
import type { ShopSortBy } from "@/lib/collectionRoutes";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type ShopToolbarProps = {
  sortBy: ShopSortBy | "";
  onSortChange: (sortBy: ShopSortBy | "") => void;
  minPrice: string;
  maxPrice: string;
  onPriceChange: (minPrice: string, maxPrice: string) => void;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
  /** true = always stacked; "lg" = row on mobile, stacked from lg */
  stacked?: boolean | "lg";
};

function sortLabel(sortBy: ShopSortBy | "") {
  if (sortBy === "price_asc") return "Low–High";
  if (sortBy === "price_desc") return "High–Low";
  return "Sort";
}

export function ShopToolbar({
  sortBy,
  onSortChange,
  minPrice,
  maxPrice,
  onPriceChange,
  hasActiveFilters,
  onClearFilters,
  stacked = false,
}: ShopToolbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [draftMin, setDraftMin] = useState(minPrice);
  const [draftMax, setDraftMax] = useState(maxPrice);
  const rootRef = useRef<HTMLDivElement>(null);
  const onPriceChangeRef = useRef(onPriceChange);
  onPriceChangeRef.current = onPriceChange;

  const alwaysStacked = stacked === true;
  const stackedLg = stacked === "lg";

  useEffect(() => {
    setDraftMin(minPrice);
    setDraftMax(maxPrice);
  }, [minPrice, maxPrice]);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener("mousedown", onPointerDown);
    return () => window.removeEventListener("mousedown", onPointerDown);
  }, [menuOpen]);

  const priceInvalid =
    !!draftMin
    && !!draftMax
    && Number(draftMin) > Number(draftMax);

  useEffect(() => {
    if (priceInvalid) return;
    const nextMin = draftMin.trim();
    const nextMax = draftMax.trim();
    if (nextMin === minPrice && nextMax === maxPrice) return;

    const timer = window.setTimeout(() => {
      onPriceChangeRef.current(nextMin, nextMax);
    }, 400);

    return () => window.clearTimeout(timer);
  }, [draftMin, draftMax, minPrice, maxPrice, priceInvalid]);

  const commitPrice = () => {
    if (priceInvalid) return;
    const nextMin = draftMin.trim();
    const nextMax = draftMax.trim();
    if (nextMin === minPrice && nextMax === maxPrice) return;
    onPriceChangeRef.current(nextMin, nextMax);
  };

  return (
    <div
      className={cn(
        "flex w-full",
        alwaysStacked
          ? "flex-col items-stretch gap-1"
          : stackedLg
            ? "flex-nowrap items-center gap-1.5 lg:flex-col lg:items-stretch lg:gap-1"
            : "flex-nowrap items-center gap-1.5 sm:gap-2",
      )}
    >
      <div
        className={cn(
          "relative",
          alwaysStacked
            ? "w-full"
            : stackedLg
              ? "shrink-0 lg:w-full"
              : "shrink-0",
        )}
      >
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
          className={cn(
            "inline-flex items-center gap-1 rounded-md border border-eyoliz-gold/20 bg-[#f8fffd] font-semibold tracking-[0.05em] text-eyoliz-black uppercase transition-colors hover:border-eyoliz-gold/40",
            alwaysStacked
              ? "h-7 w-full justify-between px-2 text-[10px]"
              : stackedLg
                ? "h-8 max-w-[7.5rem] px-2.5 text-[10px] lg:h-7 lg:max-w-none lg:w-full lg:justify-between lg:px-2"
                : "h-8 max-w-[7.5rem] px-2.5 text-[10px] sm:max-w-none sm:px-3 sm:text-[11px]",
            sortBy && "border-eyoliz-gold-dark/35 bg-eyoliz-champagne/40 text-eyoliz-gold-dark",
          )}
        >
          <span className="truncate">{sortLabel(sortBy)}</span>
          <ChevronDown
            className={cn(
              "size-3.5 shrink-0 transition-transform",
              menuOpen && "rotate-180",
            )}
            strokeWidth={1.75}
          />
        </button>

        {menuOpen ? (
          <div
            role="menu"
            className="absolute top-[calc(100%+4px)] left-0 z-50 min-w-[10.5rem] overflow-hidden rounded-lg border border-eyoliz-gold/20 bg-white py-0.5 shadow-[0_10px_24px_rgba(22,22,22,0.1)]"
          >
            <button
              type="button"
              role="menuitem"
              className={cn(
                "flex w-full px-3 py-2 text-left text-[12px] text-eyoliz-black transition-colors hover:bg-[#FAF7F2]",
                sortBy === "price_asc" && "bg-[#FAF7F2] font-semibold text-eyoliz-gold-dark",
              )}
              onClick={() => {
                onSortChange("price_asc");
                setMenuOpen(false);
              }}
            >
              Low to High
            </button>
            <button
              type="button"
              role="menuitem"
              className={cn(
                "flex w-full px-3 py-2 text-left text-[12px] text-eyoliz-black transition-colors hover:bg-[#FAF7F2]",
                sortBy === "price_desc" && "bg-[#FAF7F2] font-semibold text-eyoliz-gold-dark",
              )}
              onClick={() => {
                onSortChange("price_desc");
                setMenuOpen(false);
              }}
            >
              High to Low
            </button>
          </div>
        ) : null}
      </div>

      <div
        className={cn(
          "flex min-w-0 items-center gap-1 rounded-md border border-eyoliz-gold/20 bg-[#f8fffd]",
          alwaysStacked
            ? "w-full px-1"
            : stackedLg
              ? "px-1.5 lg:w-full lg:px-1"
              : "px-1.5 sm:gap-1.5 sm:px-2",
        )}
      >
        <Input
          type="number"
          inputMode="numeric"
          min={0}
          placeholder="Min"
          aria-label="Minimum price"
          value={draftMin}
          onChange={(event) => setDraftMin(event.target.value)}
          onBlur={commitPrice}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.currentTarget.blur();
            }
          }}
          className={cn(
            "shrink-0 border-0 bg-transparent px-1 shadow-none focus-visible:ring-0",
            alwaysStacked
              ? "h-7 w-full min-w-0 flex-1 text-[11px]"
              : stackedLg
                ? "h-7 w-[3.25rem] text-[12px] lg:w-full lg:min-w-0 lg:flex-1 lg:text-[11px]"
                : "h-7 w-[3.25rem] text-[12px] sm:h-8 sm:w-[4.25rem] sm:text-[13px]",
            priceInvalid && "text-red-600",
          )}
        />
        <span className="shrink-0 text-[10px] text-eyoliz-black/35">–</span>
        <Input
          type="number"
          inputMode="numeric"
          min={0}
          placeholder="Max"
          aria-label="Maximum price"
          value={draftMax}
          onChange={(event) => setDraftMax(event.target.value)}
          onBlur={commitPrice}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.currentTarget.blur();
            }
          }}
          className={cn(
            "shrink-0 border-0 bg-transparent px-1 shadow-none focus-visible:ring-0",
            alwaysStacked
              ? "h-7 w-full min-w-0 flex-1 text-[11px]"
              : stackedLg
                ? "h-7 w-[3.25rem] text-[12px] lg:w-full lg:min-w-0 lg:flex-1 lg:text-[11px]"
                : "h-7 w-[3.25rem] text-[12px] sm:h-8 sm:w-[4.25rem] sm:text-[13px]",
            priceInvalid && "text-red-600",
          )}
        />
      </div>

      {hasActiveFilters ? (
        <button
          type="button"
          onClick={onClearFilters}
          aria-label="Clear filters"
          className={cn(
            "inline-flex h-8 items-center justify-center gap-1 rounded-lg border border-red-500/60 px-2 text-[10px] font-semibold tracking-[0.05em] text-red-600 uppercase transition-colors hover:bg-red-600 hover:text-white sm:px-2.5 sm:text-[11px]",
            alwaysStacked ? "w-full" : stackedLg ? "shrink-0 lg:w-full" : "shrink-0",
          )}
        >
          <X className="size-3.5 shrink-0" strokeWidth={2} />
          <span className={cn(!alwaysStacked && !stackedLg && "hidden sm:inline")}>
            Clear
          </span>
        </button>
      ) : null}
    </div>
  );
}
