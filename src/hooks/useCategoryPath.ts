import { useQuery } from "@tanstack/react-query";
import {
  resolveCategoryPath,
} from "@/lib/categoryPathUtils";
import { productCategoryKeys } from "@/hooks/useProductCategory";
import type { CollectionSlug } from "@/types/ProductCategory";
import { requireStoreId } from "@/lib/storeConfig";

export function useResolvedCategoryPath(
  collection: CollectionSlug,
  categoryPath: string[],
) {
  const storeId = requireStoreId();

  return useQuery({
    queryKey: [...productCategoryKeys.lists(), "path", collection, categoryPath] as const,
    queryFn: () => resolveCategoryPath(storeId, collection, categoryPath),
    enabled: !!storeId && categoryPath.length > 0,
  });
}
