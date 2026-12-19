import type { ProductType } from "@/types/EcommerceProduct";
import { isValidCategory } from "@/data/categoryPages";
import type { CollectionNavItem } from "@/types/ProductCategory";

export type CollectionSlug = ProductType;

export function isCollectionSlug(slug: string): slug is CollectionSlug {
  return isValidCategory(slug);
}

export type ShopSortBy = "price_asc" | "price_desc";

export function buildShopFiltersUrl(options: {
  categoryTypeId?: string | null;
  collectionSlug?: string | null;
  categorySlug?: string | null;
  subCategorySlug?: string | null;
  minPrice?: string;
  maxPrice?: string;
  sortBy?: ShopSortBy | "" | null;
}): string {
  const params = new URLSearchParams();
  if (options.categoryTypeId) params.set("type", options.categoryTypeId);
  if (options.collectionSlug) params.set("collection", options.collectionSlug);
  if (options.categorySlug) params.set("category", options.categorySlug);
  if (options.categorySlug && options.subCategorySlug) {
    params.set("subcategory", options.subCategorySlug);
  }
  const min = options.minPrice?.trim();
  const max = options.maxPrice?.trim();
  if (min) params.set("min_price", min);
  if (max) params.set("max_price", max);
  if (options.sortBy === "price_asc" || options.sortBy === "price_desc") {
    params.set("sort_by", options.sortBy);
  }
  const query = params.toString();
  return query ? `/shop?${query}` : "/shop";
}

/** Type page URL: /{men|women|kids}/[collection]/[category]?prices&sort */
export function buildTypeFiltersUrl(options: {
  typeSlug: CollectionSlug;
  collectionSlug?: string | null;
  categorySlug?: string | null;
  minPrice?: string;
  maxPrice?: string;
  sortBy?: ShopSortBy | "" | null;
}): string {
  const path = [
    options.typeSlug,
    options.collectionSlug,
    options.collectionSlug ? options.categorySlug : null,
  ].filter(Boolean) as string[];

  return buildCollectionUrl(options.typeSlug, path.slice(1), {
    min_price: options.minPrice,
    max_price: options.maxPrice,
    sort_by: options.sortBy || undefined,
  });
}

export function buildCollectionUrl(
  collection: CollectionSlug,
  categoryPath: string[] = [],
  searchParams?: {
    min_price?: string;
    max_price?: string;
    sort_by?: ShopSortBy | "" | null;
  },
): string {
  const segments = [collection, ...categoryPath.filter(Boolean)];
  const base = `/${segments.join("/")}`;
  if (!searchParams) return base;

  const params = new URLSearchParams();
  const min = searchParams.min_price?.trim();
  const max = searchParams.max_price?.trim();
  if (min) params.set("min_price", min);
  if (max) params.set("max_price", max);
  if (searchParams.sort_by === "price_asc" || searchParams.sort_by === "price_desc") {
    params.set("sort_by", searchParams.sort_by);
  }
  const query = params.toString();
  return query ? `${base}?${query}` : base;
}

export function buildCollectionItemUrl(
  collection: CollectionNavItem,
  categoryPath: string[] = [],
  searchParams?: { min_price?: string; max_price?: string },
): string {
  if (collection.productType) {
    return buildCollectionUrl(collection.productType, categoryPath, searchParams);
  }

  return buildShopFiltersUrl({
    categoryTypeId: collection.id,
    categorySlug: categoryPath[0] ?? null,
    minPrice: searchParams?.min_price,
    maxPrice: searchParams?.max_price,
  });
}

export function parseCollectionSlugPath(slug?: string[]): string[] {
  return (slug ?? []).filter(Boolean);
}
