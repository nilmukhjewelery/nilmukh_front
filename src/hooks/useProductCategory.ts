import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { listEcommerceCategoriesAPI } from "@/services/api/productCategoryAPI";
import type {
  CollectionNavItem,
  CollectionSlug,
  ProductCategoryQueryParams,
} from "@/types/ProductCategory";
import { requireStoreId } from "@/lib/storeConfig";
import { CATEGORY_PAGES, isValidCategory } from "@/data/categoryPages";
import { useGetProductTypes } from "@/hooks/useProductTypes";
import { useGetCollections } from "@/hooks/useCollections";
import { buildShopFiltersUrl } from "@/lib/collectionRoutes";
import type { EcommerceProductTypeItem } from "@/services/api/productTypeAPI";
import type { ProductType } from "@/types/EcommerceProduct";

export const productCategoryKeys = {
  all: ["product-categories"] as const,
  lists: () => [...productCategoryKeys.all, "list"] as const,
  filter: (params?: ProductCategoryQueryParams) =>
    [...productCategoryKeys.lists(), params] as const,
};

export const useGetProductCategories = (
  params?: ProductCategoryQueryParams,
  options?: { enabled?: boolean },
) => {
  const storeId = requireStoreId();

  return useQuery({
    queryKey: productCategoryKeys.filter(params),
    queryFn: async () => {
      return listEcommerceCategoriesAPI({
        store_id: storeId,
        ...params,
      });
    },
    enabled: !!storeId && (options?.enabled ?? true),
  });
};

export const useGetProductCategoryBySlug = (
  slug: string,
  options?: { enabled?: boolean },
) => {
  const storeId = requireStoreId();

  return useQuery({
    queryKey: productCategoryKeys.filter({ slug }),
    queryFn: async () => {
      const categories = await listEcommerceCategoriesAPI({
        store_id: storeId,
        slug,
      });
      return categories[0];
    },
    enabled: !!storeId && !!slug && (options?.enabled ?? true),
  });
};

export function mapProductTypesToCollectionNav(
  types: EcommerceProductTypeItem[],
): CollectionNavItem[] {
  return types
    .filter((type) => type.id && type.label)
    .map((type) => {
      const productType: ProductType | null = isValidCategory(type.slug)
        ? type.slug
        : null;

      return {
        id: type.id,
        slug: type.slug,
        label: productType ? CATEGORY_PAGES[productType].label : type.label,
        href: productType
          ? `/${productType}`
          : buildShopFiltersUrl({ categoryTypeId: type.id }),
        productType,
      };
    });
}

export const useGetCollectionNav = () => {
  const query = useGetProductTypes();

  const data = useMemo(
    () => mapProductTypesToCollectionNav(query.data ?? []),
    [query.data],
  );

  return {
    ...query,
    data,
  };
};

/**
 * Returns only type nav items that have at least one mapped collection/category.
 */
export const useGetCollectionNavFiltered = () => {
  const { data: collectionNav, ...rest } = useGetCollectionNav();
  const { data: collections = [], isLoading: collectionsLoading } =
    useGetCollections();

  const filteredData = useMemo(() => {
    if (collectionsLoading && collections.length === 0) return [];

    return collectionNav.filter((item) => {
      const typeId = item.id;
      return collections.some((collection) =>
        (collection.categories ?? []).some(
          (category) =>
            !!category.slug
            && (!typeId || category.category_type_id === typeId),
        ),
      );
    });
  }, [collectionNav, collections, collectionsLoading]);

  const isLoading = rest.isLoading || collectionsLoading;

  return { ...rest, data: filteredData, isLoading };
};

/** Root categories for a collection — prefer category_type_id */
export const useGetCollectionCategories = (
  collection: Pick<CollectionNavItem, "id" | "productType"> | CollectionSlug,
  enabled = true,
) => {
  const params: ProductCategoryQueryParams =
    typeof collection === "string"
      ? { product_type: collection }
      : collection.id
        ? { category_type_id: collection.id }
        : collection.productType
          ? { product_type: collection.productType }
          : {};

  return useGetProductCategories(params, {
    enabled: enabled && Object.keys(params).length > 0,
  });
};

/** Child categories — GET ?parent_id={id} */
export const useGetSubcategories = (
  parentId: string | undefined,
  enabled = true,
) => {
  return useGetProductCategories(
    parentId ? { parent_id: parentId } : {},
    { enabled: enabled && !!parentId },
  );
};
