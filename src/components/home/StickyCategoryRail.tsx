"use client";

import { StickyBrowseBar } from "@/components/category/StickyBrowseBar";
import type { RoundedCategoryRailProps } from "@/components/category/RoundedCategoryRail";
import type { EcommerceProductCategory } from "@/types/ProductCategory";

export type StickyCategoryRailProps = Pick<
  RoundedCategoryRailProps,
  | "categories"
  | "selectedId"
  | "onSelect"
  | "isLoading"
  | "className"
  | "allHref"
  | "getItemHref"
  | "showAll"
  | "allPosition"
> & {
  collectionTypeId?: string | null;
  onCollectionTypeChange?: (typeId: string | null) => void;
  showCollectionTypes?: boolean;
  showCategoryRail?: boolean;
  mappedCategories?: EcommerceProductCategory[];
  selectedMappedCategoryId?: string | null;
  onMappedCategorySelect?: (categoryId: string | null) => void;
  compact?: boolean;
  large?: boolean;
  wrap?: boolean;
  sticky?: boolean;
  desktopHeading?: string;
};

export function StickyCategoryRail({
  categories,
  selectedId,
  onSelect,
  isLoading = false,
  className,
  allHref,
  getItemHref,
  showAll = true,
  allPosition = "first",
  collectionTypeId = null,
  onCollectionTypeChange,
  showCollectionTypes = false,
  showCategoryRail = true,
  mappedCategories,
  selectedMappedCategoryId,
  onMappedCategorySelect,
  compact = true,
  large = false,
  wrap = false,
  sticky = true,
  desktopHeading,
}: StickyCategoryRailProps) {
  return (
    <StickyBrowseBar
      categories={categories}
      selectedId={selectedId}
      onSelect={onSelect}
      isLoading={isLoading}
      className={className}
      allHref={allHref}
      getItemHref={getItemHref}
      showAll={showAll}
      allPosition={allPosition}
      collectionTypeId={collectionTypeId}
      onCollectionTypeChange={onCollectionTypeChange}
      showCollectionTypes={showCollectionTypes}
      showCategoryRail={showCategoryRail}
      mappedCategories={mappedCategories}
      selectedMappedCategoryId={selectedMappedCategoryId}
      onMappedCategorySelect={onMappedCategorySelect}
      compact={compact}
      large={large}
      wrap={wrap}
      sticky={sticky}
      desktopHeading={desktopHeading}
    />
  );
}
