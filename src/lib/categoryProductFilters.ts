import type { ProductType } from "@/types/EcommerceProduct";
import {
  buildCollectionUrl,
  buildShopFiltersUrl,
  type ShopSortBy,
} from "@/lib/collectionRoutes";
import { isValidCategory } from "@/data/categoryPages";

export type CategoryProductFilterValues = {
  /** null = All collections */
  productType: ProductType | null;
  /** Prefer this for API filters; null = All */
  categoryTypeId: string | null;
  categoryPath: string[];
  collectionSlug?: string | null;
  minPrice: string;
  maxPrice: string;
  /** Price sort from filter drawer; empty = default shop order */
  sortBy?: ShopSortBy | "";
};

export function countActiveFilters(filters: CategoryProductFilterValues): number {
  let count = 0;
  if (filters.minPrice.trim()) count += 1;
  if (filters.maxPrice.trim()) count += 1;
  if (filters.sortBy === "price_asc" || filters.sortBy === "price_desc") count += 1;
  return count;
}

export function parsePriceParam(value: string | null): string {
  if (!value) return "";
  const num = Number(value);
  return Number.isFinite(num) && num >= 0 ? String(num) : "";
}

export function parseSortByParam(value: string | null): ShopSortBy | "" {
  if (value === "price_asc" || value === "price_desc") return value;
  return "";
}

export { buildShopFiltersUrl };

export function buildCategoryProductsUrl(
  productType: ProductType | null,
  categoryPath: string[] | string,
  minPrice: string,
  maxPrice: string,
  categoryTypeId?: string | null,
): string {
  const path = Array.isArray(categoryPath)
    ? categoryPath
    : categoryPath
      ? [categoryPath]
      : [];

  if (productType && isValidCategory(productType)) {
    return buildCollectionUrl(productType, path, {
      min_price: minPrice,
      max_price: maxPrice,
    });
  }

  return buildShopFiltersUrl({
    categoryTypeId,
    categorySlug: path[0] ?? null,
    subCategorySlug: path[1] ?? null,
    minPrice,
    maxPrice,
  });
}
