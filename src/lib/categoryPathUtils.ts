import type { CollectionSlug, EcommerceProductCategory } from "@/types/ProductCategory";
import { listEcommerceCategoriesAPI } from "@/services/api/productCategoryAPI";

export type ResolvedCategoryPath = {
  segments: EcommerceProductCategory[];
  isValid: boolean;
};

export async function fetchCategoryBySlug(
  storeId: string,
  slug: string,
): Promise<EcommerceProductCategory | undefined> {
  const categories = await listEcommerceCategoriesAPI({
    store_id: storeId,
    slug,
  });
  return categories[0];
}

export async function fetchCategoryById(
  storeId: string,
  id: string,
): Promise<EcommerceProductCategory | undefined> {
  const categories = await listEcommerceCategoriesAPI({
    store_id: storeId,
    id,
  });
  return categories[0];
}

export async function isCategoryInCollection(
  storeId: string,
  category: EcommerceProductCategory,
  collection: CollectionSlug,
): Promise<boolean> {
  let current: EcommerceProductCategory | undefined = category;
  const visited = new Set<string>();

  while (current) {
    if (current.product_type === collection) return true;
    if (!current.parent_id || visited.has(current.id)) return false;
    visited.add(current.id);
    current = await fetchCategoryById(storeId, current.parent_id);
  }

  return false;
}

export async function resolveCategoryPath(
  storeId: string,
  collection: CollectionSlug,
  categoryPath: string[],
): Promise<ResolvedCategoryPath> {
  if (categoryPath.length === 0) {
    return { segments: [], isValid: true };
  }

  const segments: EcommerceProductCategory[] = [];

  for (const slug of categoryPath) {
    const category = await fetchCategoryBySlug(storeId, slug);
    if (!category) {
      return { segments, isValid: false };
    }
    segments.push(category);
  }

  for (let index = 1; index < segments.length; index += 1) {
    if (segments[index].parent_id !== segments[index - 1].id) {
      return { segments, isValid: false };
    }
  }

  const inCollection = await isCategoryInCollection(storeId, segments[0], collection);
  if (!inCollection) {
    return { segments, isValid: false };
  }

  return { segments, isValid: segments.length === categoryPath.length };
}

export function buildProductQueryFromPath(
  collection: CollectionSlug,
  categoryPath: string[],
) {
  if (categoryPath.length === 0) {
    return { product_type: collection };
  }

  if (categoryPath.length === 1) {
    return {
      product_type: collection,
      category_slug: categoryPath[0],
    };
  }

  return {
    product_type: collection,
    category_slug: categoryPath[categoryPath.length - 2],
    sub_category_slug: categoryPath[categoryPath.length - 1],
  };
}
