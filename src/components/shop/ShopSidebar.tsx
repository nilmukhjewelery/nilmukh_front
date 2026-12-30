"use client";

import Image from "next/image";
import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
import { ArrowLeft } from "lucide-react";
import {
  NilmukhGridIcon as LayoutGrid,
  NilmukhCloseIcon as X,
} from "@/components/shared/NilmukhIcons";
import type { ReactNode } from "react";
import { ShopToolbar } from "@/components/shop/ShopToolbar";
import { getCategoryPrimaryImage } from "@/lib/categoryImage";
import type { ShopSortBy } from "@/lib/collectionRoutes";
import type { EcommerceProductCategory } from "@/types/ProductCategory";
import { cn } from "@/lib/utils";

type ShopSidebarProps = {
  categories: EcommerceProductCategory[];
  selectedId: string | null;
  selectedName?: string | null;
  onSelect: (categoryId: string | null) => void;
  isLoading?: boolean;
  mappedCategories: EcommerceProductCategory[];
  selectedMappedCategoryId: string | null;
  onMappedCategorySelect: (categoryId: string | null) => void;
  sortBy: ShopSortBy | "";
  onSortChange: (sortBy: ShopSortBy | "") => void;
  minPrice: string;
  maxPrice: string;
  onPriceChange: (minPrice: string, maxPrice: string) => void;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
  className?: string;
};

function RailTile({
  label,
  imageSrc,
  active,
  onClick,
  icon,
}: {
  label: string;
  imageSrc?: string;
  active: boolean;
  onClick: () => void;
  icon?: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "group flex w-[4.75rem] shrink-0 flex-col items-center sm:w-[5.25rem] lg:w-auto lg:items-stretch lg:overflow-hidden lg:rounded-lg lg:border lg:bg-white lg:text-left lg:transition-all lg:duration-200",
        active
          ? "lg:border-[#161616] lg:ring-1 lg:ring-[#161616]"
          : "lg:border-[#EFE9DF] lg:hover:border-[#8C6830]/50",
      )}
    >
      <span
        className={cn(
          "relative overflow-hidden",
          /* Mobile: rounded-md larger rail thumb */
          "size-[4.25rem] rounded-md sm:size-[4.75rem]",
          /* Desktop sidebar: square card image */
          "lg:aspect-square lg:size-auto lg:w-full lg:rounded-none",
          icon
            ? active
              ? "bg-[#161616] text-white"
              : "bg-[#FAF7F2] text-[#8C6830]"
            : "bg-[#FAF9F6]",
          active
            ? "ring-2 ring-[#161616] ring-offset-1 ring-offset-white lg:ring-0 lg:ring-offset-0"
            : "ring-1 ring-[#EFE9DF] lg:ring-0",
        )}
      >
        {icon ? (
          <span className="flex size-full items-center justify-center">{icon}</span>
        ) : imageSrc ? (
          <Image
            src={imageSrc}
            alt={label}
            fill
            sizes="64px"
            className="object-cover object-center"
            unoptimized={imageSrc.startsWith("http")}
          />
        ) : null}
      </span>
      <span
        className={cn(
          "mt-1 w-full truncate px-0.5 text-center text-[10px] leading-tight lg:mt-0 lg:line-clamp-2 lg:min-h-[2.2em] lg:py-1.5 lg:text-[10.5px] lg:font-medium",
          active
            ? "font-semibold text-[#161616]"
            : "font-medium text-[#6B655E]",
        )}
      >
        {label}
      </span>
    </button>
  );
}

const QUICK_PRICE_RANGES = [
  { label: "Under ₹299", min: "", max: "299" },
  { label: "Under ₹499", min: "", max: "499" },
  { label: "Under ₹999", min: "", max: "999" },
  { label: "₹1,000+", min: "1000", max: "" },
] as const;

const railScrollClass = cn(
  "flex w-full min-w-0 gap-1 overflow-x-auto overflow-y-hidden overscroll-x-contain eyoliz-scrollbar-hide",
  "[-webkit-overflow-scrolling:touch] [scrollbar-width:none] px-0 py-0",
  "lg:grid lg:max-h-[min(62vh,34rem)] lg:grid-cols-2 lg:gap-1.5 lg:overflow-y-auto lg:overflow-x-hidden lg:overscroll-contain lg:px-0 lg:py-0",
);

export function ShopSidebar({
  categories,
  selectedId,
  selectedName = null,
  onSelect,
  isLoading = false,
  mappedCategories,
  selectedMappedCategoryId,
  onMappedCategorySelect,
  sortBy,
  onSortChange,
  minPrice,
  maxPrice,
  onPriceChange,
  hasActiveFilters,
  onClearFilters,
  className,
}: ShopSidebarProps) {
  const inCategoryPanel = Boolean(selectedId && mappedCategories.length > 0);

  const handleBack = () => {
    onMappedCategorySelect(null);
    onSelect(null);
  };

  return (
    <aside
      className={cn(
        "flex w-full min-w-0 flex-col gap-1.5 bg-white",
        "border-b border-[#EFE9DF] px-2.5 py-1.5",
        "lg:gap-3 lg:rounded-xl lg:border lg:border-[#EFE9DF] lg:p-3",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-semibold tracking-[0.14em] text-[#8C6830] uppercase">
          {inCategoryPanel ? selectedName || "Categories" : ""}
        </p>
        <div className="flex items-center gap-1.5">
          {inCategoryPanel ? (
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-1 rounded-md border border-[#EFE9DF] bg-[#FAF7F2] px-2 py-1 text-[10px] font-semibold tracking-[0.06em] text-[#161616] uppercase transition-colors hover:border-[#8C6830]"
            >
              <ArrowLeft className="size-2.5" strokeWidth={2} />
              Back
            </button>
          ) : null}
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={onClearFilters}
              className="inline-flex items-center gap-0.5 rounded border border-red-500/50 px-1.5 py-0.5 text-[9px] font-semibold tracking-[0.05em] text-red-600 uppercase transition-colors hover:bg-red-600 hover:text-white"
            >
              <X className="size-2.5" strokeWidth={2} />
              Clear
            </button>
          ) : null}
        </div>
      </div>

      <ShopToolbar
        sortBy={sortBy}
        onSortChange={onSortChange}
        minPrice={minPrice}
        maxPrice={maxPrice}
        onPriceChange={onPriceChange}
        hasActiveFilters={false}
        onClearFilters={onClearFilters}
        stacked="lg"
      />

      {/* Quick Price Chips */}
      <div className="flex flex-wrap gap-1.5">
        {QUICK_PRICE_RANGES.map((range) => {
          const isActive = minPrice === range.min && maxPrice === range.max;
          return (
            <button
              key={range.label}
              type="button"
              aria-pressed={isActive}
              onClick={() =>
                isActive
                  ? onPriceChange("", "")
                  : onPriceChange(range.min, range.max)
              }
              className={cn(
                "rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
                isActive
                  ? "border-[#161616] bg-[#161616] text-white"
                  : "border-[#EFE9DF] bg-[#FAF7F2] text-[#161616] hover:border-[#8C6830]/60",
              )}
            >
              {range.label}
            </button>
          );
        })}
      </div>

      <div className="min-w-0 border-t border-[#EFE9DF] pt-1.5">
        {isLoading ? (
          <div className="flex justify-center py-4">
            <NilmukhLoader className="size-4 text-eyoliz-gold-dark"/>
          </div>
        ) : inCategoryPanel ? (
          <div className={railScrollClass}>
            <RailTile
              label="All"
              active={!selectedMappedCategoryId}
              onClick={() => onMappedCategorySelect(null)}
              icon={<LayoutGrid className="size-4" strokeWidth={1.5} />}
            />
            {mappedCategories.map((category) => (
              <RailTile
                key={category.id}
                label={category.name}
                imageSrc={getCategoryPrimaryImage(category)}
                active={selectedMappedCategoryId === category.id}
                onClick={() =>
                  onMappedCategorySelect(
                    selectedMappedCategoryId === category.id
                      ? null
                      : category.id,
                  )
                }
              />
            ))}
          </div>
        ) : (
          <div className={railScrollClass}>
            <RailTile
              label="All"
              active={!selectedId}
              onClick={() => onSelect(null)}
              icon={<LayoutGrid className="size-4" strokeWidth={1.5} />}
            />
            {categories.map((category) => (
              <RailTile
                key={category.id}
                label={category.name}
                imageSrc={getCategoryPrimaryImage(category)}
                active={selectedId === category.id}
                onClick={() => onSelect(category.id)}
              />
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
