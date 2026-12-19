"use client";

import Image from "next/image";
import { ArrowLeft, LayoutGrid, Loader2, X } from "lucide-react";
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
        "group flex w-[4.1rem] shrink-0 flex-col items-center lg:w-auto lg:items-stretch lg:overflow-hidden lg:rounded-lg lg:border lg:bg-white lg:text-left lg:transition-all lg:duration-200",
        active
          ? "lg:border-[#161616] lg:ring-1 lg:ring-[#161616]"
          : "lg:border-[#EFE9DF] lg:hover:border-[#8C6830]/50",
      )}
    >
      <span
        className={cn(
          "relative overflow-hidden",
          /* Mobile: circular rail thumb */
          "size-12 rounded-full sm:size-[3.25rem]",
          /* Desktop sidebar: square card image */
          "lg:aspect-square lg:size-auto lg:w-full lg:rounded-none",
          icon
            ? active
              ? "bg-eyoliz-gold-dark text-white"
              : "bg-[#FAF7F2] text-eyoliz-gold-dark"
            : "bg-[#f8faf9]",
          active
            ? "ring-2 ring-eyoliz-gold-dark ring-offset-1 ring-offset-white lg:ring-0 lg:ring-offset-0"
            : "ring-1 ring-[var(--eyoliz-grid-border)] lg:ring-0",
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
          "mt-1 w-full truncate px-0.5 text-center text-[9px] leading-tight tracking-[0.02em] lg:mt-0 lg:line-clamp-2 lg:min-h-[2em] lg:py-0.5 lg:text-[8px] lg:uppercase xl:text-[9px]",
          active
            ? "font-semibold text-eyoliz-gold-dark"
            : "font-medium text-eyoliz-black/60",
        )}
      >
        {label}
      </span>
    </button>
  );
}

const railScrollClass = cn(
  "flex w-full min-w-0 gap-2.5 overflow-x-auto overflow-y-hidden overscroll-x-contain eyoliz-scrollbar-hide",
  "[-webkit-overflow-scrolling:touch] [scrollbar-width:none] px-1 py-1",
  "lg:grid lg:max-h-[min(62vh,34rem)] lg:grid-cols-2 lg:gap-2 lg:overflow-y-auto lg:overflow-x-hidden lg:overscroll-contain lg:px-0 lg:py-0",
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
        "flex w-full min-w-0 flex-col gap-2 bg-white",
        "border-b border-[var(--eyoliz-grid-border)] px-2 py-2",
        "lg:gap-2 lg:border lg:border-[var(--eyoliz-grid-border)] lg:p-2",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-[9px] font-semibold tracking-[0.12em] text-eyoliz-gold-dark uppercase sm:text-[10px]">
          {inCategoryPanel ? selectedName || "Categories" : "Shop filters"}
        </p>
        <div className="flex items-center gap-1.5">
          {inCategoryPanel ? (
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-0.5 rounded border border-eyoliz-gold/25 bg-[#f8fffd] px-1.5 py-0.5 text-[9px] font-semibold tracking-[0.05em] text-eyoliz-gold-dark uppercase"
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

      <div className="min-w-0 border-t border-[var(--eyoliz-grid-border)] pt-2">
        {isLoading ? (
          <div className="flex justify-center py-4">
            <Loader2 className="size-4 animate-spin text-eyoliz-gold-dark" />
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
