"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode, } from "react";
import {
  NilmukhCloseIcon as X,
} from "@/components/shared/NilmukhIcons";
import { Filter } from "lucide-react";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { RoundedCategoryRail } from "@/components/category/RoundedCategoryRail";
import { JewelFilterButton } from "@/components/shared/JewelFilterButton";
import { useGetProductTypes } from "@/hooks/useProductTypes";
import {
  mapCollectionsToRailItems,
  mapCollectionCategoriesToRailItems,
  useGetCollections,
} from "@/hooks/useCollections";
import {
  countActiveFilters,
  type CategoryProductFilterValues,
} from "@/lib/categoryProductFilters";
import { isValidCategory, type CategorySlug } from "@/data/categoryPages";
import { cn } from "@/lib/utils";
import {
  PRODUCT_JEWEL_SHAPE_MD,
  PRODUCT_JEWEL_SHAPE_SM,
  PRODUCT_JEWEL_SHAPE_XS,
} from "@/components/products/productJewelShape";

type CategoryProductFiltersDrawerProps = {
  category: CategorySlug | null;
  categoryTypeId?: string | null;
  categoryPath: string[];
  collectionSlug?: string | null;
  minPrice: string;
  maxPrice: string;
  sortBy?: CategoryProductFilterValues["sortBy"];
  onApply: (filters: CategoryProductFilterValues) => void;
  onClear: () => void;
  triggerVariant?: "button" | "circle" | "toolbar" | "type";
  /** Controlled open (e.g. from shop sort/filter dropdown). */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Hide the built-in trigger when opening from an external control. */
  hideTrigger?: boolean;
};

export function CategoryProductFiltersDrawer({
  category,
  categoryTypeId = null,
  categoryPath,
  collectionSlug = null,
  minPrice,
  maxPrice,
  sortBy = "",
  onApply,
  onClear,
  triggerVariant = "button",
  open: openProp,
  onOpenChange,
  hideTrigger = false,
}: CategoryProductFiltersDrawerProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const open = openProp ?? uncontrolledOpen;
  const setOpen = onOpenChange ?? setUncontrolledOpen;
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { data: productTypes = [] } = useGetProductTypes();

  const resolvedInitialTypeId = useMemo(() => {
    if (categoryTypeId) return categoryTypeId;
    if (!category) return null;
    return productTypes.find((type) => type.slug === category)?.id ?? null;
  }, [category, categoryTypeId, productTypes]);

  const { data: collectionsData } = useGetCollections(undefined, { enabled: open });
  const collections = collectionsData ?? [];

  const [draft, setDraft] = useState<CategoryProductFilterValues>({
    productType: category,
    categoryTypeId: resolvedInitialTypeId,
    categoryPath,
    collectionSlug,
    minPrice,
    maxPrice,
    sortBy,
  });

  const railCollections = useMemo(
    () => mapCollectionsToRailItems(collections),
    [collections],
  );

  const selectedCollection = useMemo(
    () => collections.find((c) => c.slug === draft.collectionSlug) ?? null,
    [collections, draft.collectionSlug],
  );

  const collectionMappedCategories = useMemo(
    () => mapCollectionCategoriesToRailItems(selectedCollection, draft.categoryTypeId),
    [selectedCollection, draft.categoryTypeId],
  );

  const appliedFilters: CategoryProductFilterValues = {
    productType: category,
    categoryTypeId: resolvedInitialTypeId,
    categoryPath,
    collectionSlug,
    minPrice,
    maxPrice,
    sortBy,
  };
  const activeCount = countActiveFilters(appliedFilters);

  useEffect(() => {
    if (!open) return;
    setDraft({
      productType: category,
      categoryTypeId: resolvedInitialTypeId,
      categoryPath,
      collectionSlug,
      minPrice,
      maxPrice,
      sortBy,
    });
  }, [
    open,
    category,
    categoryPath,
    collectionSlug,
    minPrice,
    maxPrice,
    sortBy,
    resolvedInitialTypeId,
  ]);

  const scrollFieldIntoView = useCallback((element: HTMLElement) => {
    window.setTimeout(() => {
      element.scrollIntoView({ block: "center", behavior: "smooth" });
    }, 300);
  }, []);

  const handleCollectionSelect = (collectionId: string | null) => {
    const match = collectionId
      ? collections.find((c) => c.id === collectionId)
      : null;
    setDraft((prev) => ({
      ...prev,
      collectionSlug: match?.slug ?? null,
      categoryPath: [],
    }));
  };

  const handleMappedCategorySelect = (categoryId: string | null) => {
    const match = categoryId
      ? collectionMappedCategories.find((c) => c.id === categoryId)
      : null;
    setDraft((prev) => ({
      ...prev,
      categoryPath: match?.slug ? [match.slug] : [],
    }));
  };

  const handleCollectionTypeChange = (typeId: string | null) => {
    const match = typeId
      ? productTypes.find((type) => type.id === typeId)
      : undefined;
    const slug = match?.slug;
    setDraft((prev) => ({
      ...prev,
      categoryTypeId: typeId,
      productType: slug && isValidCategory(slug) ? slug : null,
      categoryPath: [],
    }));
  };

  const handleApply = () => {
    const min = draft.minPrice.trim();
    const max = draft.maxPrice.trim();
    if (min && max && Number(min) > Number(max)) return;
    onApply({ ...draft, collectionSlug: draft.collectionSlug ?? null });
    setOpen(false);
  };

  const handleClear = () => {
    onClear();
    setOpen(false);
  };

  const applyDisabled = !!(
    draft.minPrice &&
    draft.maxPrice &&
    Number(draft.minPrice) > Number(draft.maxPrice)
  );

  let triggerButton: ReactNode = null;
  if (triggerVariant === "type") {
    triggerButton = (
      <button
        type="button"
        aria-label="Open filters"
        className={cn(
          "group relative inline-flex shrink-0 p-px transition-all duration-300",
          PRODUCT_JEWEL_SHAPE_XS,
          activeCount > 0
            ? "bg-eyoliz-gold-dark drop-shadow-[0_3px_8px_rgba(22,22,22,0.35)]"
            : "bg-eyoliz-gold/55 hover:bg-eyoliz-gold-dark",
        )}
      >
        <span
          className={cn(
            "inline-flex size-8 items-center justify-center transition-all duration-300 sm:size-9",
            PRODUCT_JEWEL_SHAPE_XS,
            activeCount > 0
              ? "bg-eyoliz-pink-deep text-white"
              : "bg-eyoliz-white text-eyoliz-black/75 group-hover:bg-eyoliz-champagne",
          )}
        >
          <Filter className="size-4 sm:size-[1.125rem]" strokeWidth={1.75} />
          <span className="sr-only">Filters</span>
        </span>
        {activeCount > 0 ? (
          <span className="absolute -top-1 -right-1 z-10 flex min-w-[16px] items-center justify-center rounded-full bg-eyoliz-gold px-1 py-px text-[9px] font-bold text-eyoliz-white">
            {activeCount}
          </span>
        ) : null}
      </button>
    );
  } else if (triggerVariant === "circle") {
    triggerButton = (
      <button
        type="button"
        aria-label="Open filters"
        className="group relative flex w-[56px] shrink-0 flex-col items-center gap-0.5 pb-0 sm:w-[60px] lg:w-[54px]"
      >
        <span className="relative">
          <span
            className={cn(
              "relative flex size-[46px] items-center justify-center overflow-hidden bg-eyoliz-white transition-all duration-300 sm:size-[52px] lg:size-[46px]",
              PRODUCT_JEWEL_SHAPE_SM,
              activeCount > 0
                ? "ring-2 ring-eyoliz-gold shadow-[0_4px_16px_rgba(22,22,22,0.28)]"
                : "ring-1 ring-eyoliz-beige/90 group-hover:ring-eyoliz-gold/45",
            )}
          >
            <span
              className={cn(
                "flex size-full items-center justify-center transition-colors duration-300",
                activeCount > 0
                  ? "bg-eyoliz-champagne text-eyoliz-gold-dark"
                  : "bg-eyoliz-ivory/80 text-eyoliz-black/55 group-hover:bg-eyoliz-champagne/50",
              )}
            >
              <Filter className="size-5" strokeWidth={1.5} />
            </span>
          </span>
          {activeCount > 0 ? (
            <span className="absolute -top-1 -right-1 z-10 flex min-w-[16px] items-center justify-center rounded-full border-2 border-eyoliz-white bg-eyoliz-gold px-1 py-px text-[9px] font-bold text-eyoliz-white">
              {activeCount}
            </span>
          ) : null}
        </span>
        <span
          className={cn(
            "max-w-full truncate px-0.5 text-center text-[10px] leading-tight sm:text-[11px] lg:text-[10px]",
            "font-medium text-transparent select-none",
          )}
          aria-hidden="true"
        >
          &nbsp;
        </span>
        <span className="h-0.5 w-4 shrink-0 bg-transparent" aria-hidden="true" />
      </button>
    );
  } else if (triggerVariant === "toolbar") {
    triggerButton = (
      <button
        type="button"
        aria-label="Open filters"
        className={cn(
          "group relative inline-flex shrink-0 p-px transition-all duration-300",
          PRODUCT_JEWEL_SHAPE_XS,
          activeCount > 0
            ? "bg-eyoliz-gold-dark drop-shadow-[0_3px_8px_rgba(22,22,22,0.35)]"
            : "bg-eyoliz-gold/55 hover:bg-eyoliz-gold-dark",
        )}
      >
        <span
          className={cn(
            "inline-flex h-9 items-center gap-2 px-3.5 text-[11px] font-semibold tracking-[0.08em] uppercase transition-colors duration-300 sm:h-10 sm:px-4 sm:text-xs",
            PRODUCT_JEWEL_SHAPE_XS,
            activeCount > 0
              ? "bg-eyoliz-pink-deep text-white"
              : "bg-eyoliz-white text-eyoliz-black group-hover:bg-eyoliz-champagne",
          )}
        >
          <Filter className="size-4 shrink-0" strokeWidth={1.5} />
          Filters
          {activeCount > 0 ? (
            <span className="flex min-w-[18px] items-center justify-center rounded-full bg-eyoliz-gold px-1.5 py-px text-[10px] font-bold text-eyoliz-white">
              {activeCount}
            </span>
          ) : null}
        </span>
      </button>
    );
  } else {
    triggerButton = (
      <button
        type="button"
        aria-label="Open filters"
        className={cn(
          "group relative flex size-9 shrink-0 p-px transition-all duration-300 sm:size-10",
          PRODUCT_JEWEL_SHAPE_SM,
          activeCount > 0
            ? "bg-eyoliz-gold-dark drop-shadow-[0_3px_8px_rgba(22,22,22,0.35)]"
            : "bg-eyoliz-gold/55 hover:bg-eyoliz-gold-dark",
        )}
      >
        <span
          className={cn(
            "flex size-full items-center justify-center transition-colors duration-300",
            PRODUCT_JEWEL_SHAPE_SM,
            activeCount > 0
              ? "bg-eyoliz-champagne text-eyoliz-gold-dark"
              : "bg-eyoliz-white text-eyoliz-black group-hover:bg-eyoliz-champagne",
          )}
        >
          <Filter className="size-4" strokeWidth={1.5} />
          <span className="sr-only">Filters</span>
        </span>
        {activeCount > 0 ? (
          <span className="absolute -top-1 -right-1 z-10 flex min-w-[18px] items-center justify-center rounded-full bg-eyoliz-gold px-1 py-px text-[9px] font-bold text-eyoliz-white sm:min-w-5 sm:px-1.5 sm:py-0.5 sm:text-[10px]">
            {activeCount}
          </span>
        ) : null}
      </button>
    );
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} direction="left" repositionInputs={false}>
      {!hideTrigger ? <DrawerTrigger asChild>{triggerButton}</DrawerTrigger> : null}

      <DrawerContent>
        <DrawerHeader className="shrink-0 px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <DrawerTitle className="text-base">Filters</DrawerTitle>
            <DrawerClose asChild>
              <button
                type="button"
                className={cn(
                  "group flex size-8 shrink-0 p-px transition-colors",
                  PRODUCT_JEWEL_SHAPE_SM,
                  "bg-eyoliz-beige/90 hover:bg-eyoliz-gold/60",
                )}
              >
                <span
                  className={cn(
                    "flex size-full items-center justify-center bg-eyoliz-white text-eyoliz-black/60 transition-colors group-hover:bg-eyoliz-champagne group-hover:text-eyoliz-black",
                    PRODUCT_JEWEL_SHAPE_SM,
                  )}
                >
                  <X className="size-4" />
                  <span className="sr-only">Close</span>
                </span>
              </button>
            </DrawerClose>
          </div>
        </DrawerHeader>

        <div
          ref={scrollAreaRef}
          className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain px-4 py-3 [-webkit-overflow-scrolling:touch]"
        >
          <div className="space-y-4 pb-1">
            <div className="space-y-1.5">
              <p className="text-[10px] font-medium tracking-[0.14em] text-eyoliz-black/50 uppercase">
                Collection
              </p>
              <div className="flex flex-wrap gap-2">
                <JewelFilterButton
                  label="All"
                  active={!draft.categoryTypeId}
                  compact={false}
                  onClick={() => handleCollectionTypeChange(null)}
                />
                {productTypes.map((type) => (
                  <JewelFilterButton
                    key={type.id}
                    label={type.label}
                    active={draft.categoryTypeId === type.id}
                    compact={false}
                    onClick={() => handleCollectionTypeChange(type.id)}
                  />
                ))}
              </div>
            </div>

            {railCollections.length > 0 ? (
              <div className="space-y-2">
                <p className="text-[10px] font-medium tracking-[0.14em] text-eyoliz-black/50 uppercase">
                  Collections
                </p>
                <RoundedCategoryRail
                  categories={railCollections}
                  selectedId={selectedCollection?.id ?? null}
                  onSelect={handleCollectionSelect}
                  showAll
                />
              </div>
            ) : null}

            {selectedCollection && collectionMappedCategories.length > 0 ? (
              <div className="space-y-2">
                <p className="text-[10px] font-medium tracking-[0.14em] text-eyoliz-black/50 uppercase">
                  Category
                </p>
                <div className="flex flex-wrap gap-2">
                  <JewelFilterButton
                    label="All"
                    active={draft.categoryPath.length === 0}
                    compact={false}
                    onClick={() => handleMappedCategorySelect(null)}
                  />
                  {collectionMappedCategories.map((cat) => (
                    <JewelFilterButton
                      key={cat.id}
                      label={cat.name}
                      active={draft.categoryPath[0] === cat.slug}
                      compact={false}
                      onClick={() => handleMappedCategorySelect(cat.id)}
                    />
                  ))}
                </div>
              </div>
            ) : null}

            <div className="space-y-1.5">
              <p className="text-[10px] font-medium tracking-[0.14em] text-eyoliz-black/50 uppercase">
                Sort by price
              </p>
              <div className="flex flex-wrap gap-2">
                <JewelFilterButton
                  label="Default"
                  active={!draft.sortBy}
                  compact={false}
                  onClick={() =>
                    setDraft((prev) => ({ ...prev, sortBy: "" }))
                  }
                />
                <JewelFilterButton
                  label="Low to High"
                  active={draft.sortBy === "price_asc"}
                  compact={false}
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      sortBy: prev.sortBy === "price_asc" ? "" : "price_asc",
                    }))
                  }
                />
                <JewelFilterButton
                  label="High to Low"
                  active={draft.sortBy === "price_desc"}
                  compact={false}
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      sortBy: prev.sortBy === "price_desc" ? "" : "price_desc",
                    }))
                  }
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="text-[10px] font-medium tracking-[0.14em] text-eyoliz-black/50 uppercase">
                Price Range (₹)
              </p>
              <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-1.5">
                <Input
                  type="number"
                  min={0}
                  inputMode="numeric"
                  placeholder="Min"
                  value={draft.minPrice}
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      minPrice: event.target.value,
                    }))
                  }
                  onFocus={(event) => scrollFieldIntoView(event.currentTarget)}
                  className="h-9 min-w-0 bg-white text-[13px]"
                />
                <span className="text-xs text-eyoliz-black/35">–</span>
                <Input
                  type="number"
                  min={0}
                  inputMode="numeric"
                  placeholder="Max"
                  value={draft.maxPrice}
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      maxPrice: event.target.value,
                    }))
                  }
                  onFocus={(event) => scrollFieldIntoView(event.currentTarget)}
                  className="h-9 min-w-0 bg-white text-[13px]"
                />
              </div>
              {draft.minPrice &&
              draft.maxPrice &&
              Number(draft.minPrice) > Number(draft.maxPrice) ? (
                <p className="text-[11px] text-red-600">Min price cannot exceed max price.</p>
              ) : null}
            </div>
          </div>
        </div>

        <DrawerFooter className="flex flex-row gap-2 p-3">
          <button
            type="button"
            onClick={handleClear}
            className={cn(
              "group inline-flex flex-1 p-px transition-all duration-300",
              PRODUCT_JEWEL_SHAPE_MD,
              "bg-eyoliz-gold/55 hover:bg-eyoliz-gold-dark",
            )}
          >
            <span
              className={cn(
                "inline-flex h-10 w-full items-center justify-center bg-eyoliz-white text-sm font-semibold tracking-[0.08em] text-eyoliz-black/75 uppercase transition-colors group-hover:bg-eyoliz-champagne",
                PRODUCT_JEWEL_SHAPE_MD,
              )}
            >
              Clear
            </span>
          </button>
          <button
            type="button"
            onClick={handleApply}
            disabled={applyDisabled}
            className={cn(
              "inline-flex flex-1 p-px transition-all duration-300",
              PRODUCT_JEWEL_SHAPE_MD,
              applyDisabled
                ? "cursor-not-allowed bg-eyoliz-beige/80 opacity-50"
                : "bg-eyoliz-gold/55 hover:bg-eyoliz-gold-dark",
            )}
          >
            <span
              className={cn(
                "inline-flex h-10 w-full items-center justify-center text-sm font-semibold tracking-[0.08em] text-white uppercase transition-colors",
                PRODUCT_JEWEL_SHAPE_MD,
                applyDisabled
                  ? "bg-eyoliz-pink-deep/70"
                  : "bg-eyoliz-pink-deep hover:bg-eyoliz-gold-dark",
              )}
            >
              Apply
            </span>
          </button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
