"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { RoundedCategoryRail, type RoundedCategoryRailProps } from "@/components/category/RoundedCategoryRail";
import { useHeaderScroll } from "@/hooks/useHeaderScroll";
import { useGetProductTypes } from "@/hooks/useProductTypes";
import { useGetCollectionNavFiltered } from "@/hooks/useProductCategory";
import { HeadingHighlight } from "@/components/shared/HeadingHighlight";
import { JewelFilterButton } from "@/components/shared/JewelFilterButton";
import type { EcommerceProductCategory } from "@/types/ProductCategory";
import { cn } from "@/lib/utils";

type StickyBrowseBarProps = RoundedCategoryRailProps & {
  leadingSlot?: ReactNode;
  /** Rendered on the right of the Men/Women/Kids type row (outside the chip scroll). */
  typesEndSlot?: ReactNode;
  footerSlot?: ReactNode;
  belowRailSlot?: ReactNode;
  collectionTypeId?: string | null;
  onCollectionTypeChange?: (typeId: string | null) => void;
  showCollectionTypes?: boolean;
  showCategoryRail?: boolean;
  /** Categories mapped to the selected collection. */
  mappedCategories?: EcommerceProductCategory[];
  selectedMappedCategoryId?: string | null;
  onMappedCategorySelect?: (categoryId: string | null) => void;
  compact?: boolean;
  /** Larger collection images on the home rail. */
  large?: boolean;
  /** Wrap chips and tiles into rows instead of scrolling sideways. */
  wrap?: boolean;
  /** Keep the bar fixed under the header while scrolling. Home turns this off. */
  sticky?: boolean;
  leadingSlotPlacement?: "toolbar" | "inline";
  /** Section title shown above the rail on desktop only. */
  desktopHeading?: string;
};

export function StickyBrowseBar({
  leadingSlot,
  typesEndSlot,
  footerSlot,
  belowRailSlot,
  collectionTypeId = null,
  onCollectionTypeChange,
  showCollectionTypes = false,
  showCategoryRail = true,
  mappedCategories = [],
  selectedMappedCategoryId = null,
  onMappedCategorySelect,
  compact = false,
  large = false,
  wrap = false,
  sticky = true,
  leadingSlotPlacement = "toolbar",
  desktopHeading,
  categories,
  selectedId,
  selectedSlug,
  allHref,
  getItemHref,
  onSelect,
  isLoading,
  showAll = true,
  allPosition = "first",
  className,
}: StickyBrowseBarProps) {
  const showFilterToolbar = Boolean(leadingSlot || footerSlot);
  const anchorRef = useRef<HTMLDivElement>(null);
  const stickyBarRef = useRef<HTMLDivElement>(null);
  const [isStuck, setIsStuck] = useState(false);
  // Gate client-only async UI so SSR HTML matches the first client paint
  const [hydrated, setHydrated] = useState(false);
  const { stickyTop, headerHeight } = useHeaderScroll();
  const { data: productTypes = [] } = useGetProductTypes({
    enabled: showCollectionTypes && hydrated,
  });
  const { data: filteredNav = [] } = useGetCollectionNavFiltered();

  useEffect(() => {
    setHydrated(true);
  }, []);

  const filteredTypeIds = useMemo(
    () => new Set(filteredNav.map((n) => n.id)),
    [filteredNav],
  );
  const collectionTypes = productTypes
    .filter((t) => t.id && t.label)
    .filter((t) => filteredTypeIds.has(t.id));
  const showTypesRow =
    hydrated
    && showCollectionTypes
    && !!onCollectionTypeChange
    && collectionTypes.length > 0;
  const railLoading = !hydrated || !!isLoading;
  const filterInTypesRow =
    showTypesRow && !!leadingSlot && leadingSlotPlacement === "inline";
  const filterBesideRail =
    !!leadingSlot && leadingSlotPlacement === "inline" && !filterInTypesRow;
  const showMappedCategories =
    hydrated
    && mappedCategories.length > 0
    && !!onMappedCategorySelect
    && !!selectedId;

  /** Dock this sticky section under the header — not full-page y=0 (hero). */
  const scrollSectionToTop = useCallback(() => {
    const anchor = anchorRef.current;
    const offset = stickyTop || headerHeight || 0;
    const targetY = anchor
      ? Math.max(0, anchor.getBoundingClientRect().top + window.scrollY - offset)
      : 0;

    // Smooth scroll fights header/announcement height changes on large screens
    const smooth = window.matchMedia("(max-width: 1023px)").matches;
    window.scrollTo({
      top: targetY,
      left: 0,
      behavior: smooth ? "smooth" : "auto",
    });
  }, [headerHeight, stickyTop]);

  const handleSelect = useCallback(
    (categoryId: string | null) => {
      if (categoryId === selectedId) return;
      onSelect?.(categoryId);
      scrollSectionToTop();
    },
    [onSelect, scrollSectionToTop, selectedId],
  );

  const handleCollectionTypeChange = useCallback(
    (typeId: string | null) => {
      if (typeId === collectionTypeId) return;
      onCollectionTypeChange?.(typeId);
      scrollSectionToTop();
    },
    [collectionTypeId, onCollectionTypeChange, scrollSectionToTop],
  );

  const handleMappedCategorySelect = useCallback(
    (categoryId: string | null) => {
      if (categoryId === selectedMappedCategoryId) return;
      onMappedCategorySelect?.(categoryId);
      scrollSectionToTop();
    },
    [onMappedCategorySelect, scrollSectionToTop, selectedMappedCategoryId],
  );

  useEffect(() => {
    const checkStuck = () => {
      const bar = stickyBarRef.current;
      if (!bar) return;
      setIsStuck(bar.getBoundingClientRect().top <= stickyTop + 0.5);
    };

    checkStuck();
    window.addEventListener("scroll", checkStuck, { passive: true });
    window.addEventListener("resize", checkStuck);
    return () => {
      window.removeEventListener("scroll", checkStuck);
      window.removeEventListener("resize", checkStuck);
    };
  }, [stickyTop]);

  return (
    <>
      {/* In-flow marker: sticky bar's true document position while stuck */}
      <div ref={anchorRef} className="h-0 w-0 overflow-hidden" aria-hidden="true" />
      <div
        ref={stickyBarRef}
        style={sticky ? { top: stickyTop } : undefined}
        className={cn(
          "z-40 border-b border-[var(--eyoliz-grid-border)] bg-white",
          sticky
            ? "sticky transition-[top,box-shadow] duration-300"
            : "relative",
          sticky && isStuck
            ? "shadow-[0_8px_24px_rgba(15,118,110,0.12)]"
            : "shadow-none",
          className,
        )}
      >
        <div
          className={cn(
            "mx-auto max-w-[1440px]",
            compact ? "px-3 sm:px-4 lg:px-6" : "px-4 sm:px-6 lg:px-8",
          )}
        >
          <div
            className={cn(
              "overflow-visible",
              compact ? "py-1.5 sm:py-2" : "py-2.5 sm:py-3 lg:py-2.5",
            )}
          >
            {desktopHeading ? (
              <HeadingHighlight
                title={desktopHeading.replace(/\s+\S+$/, "") || desktopHeading}
                accent={desktopHeading.match(/\s+(\S+)$/)?.[1]}
                className="mb-2.5 hidden lg:block"
              />
            ) : null}

            {showTypesRow ? (
              <div
                className={cn(
                  "flex items-center",
                  wrap
                    ? "flex-wrap overflow-visible"
                    : "flex-nowrap overflow-x-auto overflow-y-hidden overscroll-x-contain eyoliz-scrollbar-hide [-webkit-overflow-scrolling:touch] [scrollbar-width:none]",
                  compact
                    ? "mb-1 gap-1.5 sm:mb-1.5 sm:gap-1.5 lg:mb-1"
                    : "mb-2 gap-2 sm:mb-2.5 sm:gap-2 lg:mb-2 lg:gap-1.5",
                )}
              >
                {filterInTypesRow ? (
                  <div className="mr-0.5 flex shrink-0 items-center sm:mr-1">
                    {leadingSlot}
                  </div>
                ) : null}
                <JewelFilterButton
                  label="All"
                  active={!collectionTypeId}
                  compact={compact}
                  onClick={() => handleCollectionTypeChange(null)}
                />
                {collectionTypes.map((type) => {
                  const active = collectionTypeId === type.id;
                  return (
                    <JewelFilterButton
                      key={type.id}
                      label={type.label}
                      active={active}
                      compact={compact}
                      onClick={() =>
                        handleCollectionTypeChange(active ? null : type.id)
                      }
                    />
                  );
                })}
                {typesEndSlot ? (
                  <div className="flex shrink-0 items-center">
                    {typesEndSlot}
                  </div>
                ) : null}
              </div>
            ) : null}

            {showFilterToolbar && leadingSlotPlacement === "toolbar" ? (
              <div className="mb-1.5 flex w-full items-center sm:mb-2">
                {leadingSlot ? <div className="min-w-0 flex-1">{leadingSlot}</div> : null}
              </div>
            ) : null}

            {showCategoryRail ? (
              filterBesideRail ? (
                <div className={cn("flex items-start overflow-visible", compact ? "gap-0" : "gap-0.5")}>
                  <div className="sticky left-0 z-20 shrink-0 self-start bg-eyoliz-white pr-0.5">
                    {leadingSlot}
                  </div>
                  <RoundedCategoryRail
                    categories={categories}
                    selectedId={selectedId}
                    selectedSlug={selectedSlug}
                    allHref={allHref}
                    getItemHref={getItemHref}
                    onSelect={handleSelect}
                    isLoading={railLoading}
                    showAll={showAll}
                    allPosition={allPosition}
                    showEdgeFade={!wrap}
                    fadeFromClass="from-white"
                    large={large}
                    wrap={wrap}
                    className="min-w-0 flex-1"
                  />
                </div>
              ) : (
                <RoundedCategoryRail
                  categories={categories}
                  selectedId={selectedId}
                  selectedSlug={selectedSlug}
                  allHref={allHref}
                  getItemHref={getItemHref}
                  onSelect={handleSelect}
                  isLoading={railLoading}
                  showAll={showAll}
                  allPosition={allPosition}
                  showEdgeFade={!wrap}
                  fadeFromClass="from-white"
                  large={large}
                  wrap={wrap}
                  className="min-w-0"
                />
              )
            ) : filterBesideRail ? (
              <div className="flex items-start gap-2">
                <div className="shrink-0 self-center">{leadingSlot}</div>
              </div>
            ) : null}

            {showMappedCategories ? (
              <div
                className={cn(
                  "flex items-center",
                  wrap
                    ? "flex-wrap overflow-visible"
                    : "flex-nowrap overflow-x-auto overflow-y-hidden overscroll-x-contain eyoliz-scrollbar-hide [-webkit-overflow-scrolling:touch] [scrollbar-width:none]",
                  compact ? "mt-1.5 gap-1.5 lg:mt-2" : "mt-2 gap-2",
                )}
              >
                <JewelFilterButton
                  label="All"
                  active={!selectedMappedCategoryId}
                  compact={compact}
                  onClick={() => handleMappedCategorySelect(null)}
                />
                {mappedCategories.map((category) => {
                  const active = selectedMappedCategoryId === category.id;
                  return (
                    <JewelFilterButton
                      key={category.id}
                      label={category.name}
                      active={active}
                      compact={compact}
                      onClick={() =>
                        handleMappedCategorySelect(active ? null : category.id)
                      }
                    />
                  );
                })}
              </div>
            ) : null}

            {belowRailSlot ? (
              <div className={cn(compact ? "pt-1 lg:pt-1" : "pt-1.5 lg:pt-1")}>
                {belowRailSlot}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </>
  );
}
