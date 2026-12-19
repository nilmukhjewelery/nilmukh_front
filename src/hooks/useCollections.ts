import { useQuery } from "@tanstack/react-query";
import { listEcommerceCollectionsAPI } from "@/services/api/collectionAPI";
import type { EcommerceCollection } from "@/types/Collection";
import type { EcommerceProductCategory } from "@/types/ProductCategory";
import { requireStoreId } from "@/lib/storeConfig";

export const collectionKeys = {
  all: ["collections"] as const,
  lists: () => [...collectionKeys.all, "list"] as const,
  filter: (params?: { id?: string; slug?: string }) =>
    [...collectionKeys.lists(), params] as const,
};

export function useGetCollections(
  params?: { id?: string; slug?: string },
  options?: { enabled?: boolean },
) {
  const storeId = requireStoreId();

  return useQuery<EcommerceCollection[]>({
    queryKey: collectionKeys.filter(params),
    queryFn: async () => {
      const response = await listEcommerceCollectionsAPI({
        store_id: storeId,
        ...params,
      });
      return response.collections ?? [];
    },
    enabled: !!storeId && (options?.enabled ?? true),
  });
}

/** Map collections into RoundedCategoryRail item shape (images from collection_images). */
export function mapCollectionsToRailItems(
  collections: EcommerceCollection[],
): EcommerceProductCategory[] {
  return collections.map((collection) => {
    const collectionImages = (collection.images ?? []).filter(
      (img) => img?.image,
    );
    const fallbackCategoryImage = (collection.categories ?? [])
      .flatMap((category) => category.images ?? [])
      .find((img) => img?.image);

    return {
      id: collection.id,
      name: collection.name,
      description: collection.description || null,
      slug: collection.slug,
      seo_title: null,
      seo_description: null,
      parent_id: null,
      product_type: null,
      category_type_id: null,
      store_id: collection.store_id,
      images:
        collectionImages.length > 0
          ? collectionImages
          : fallbackCategoryImage
            ? [fallbackCategoryImage]
            : [],
      created_at: collection.created_at,
      updated_at: collection.updated_at,
    };
  });
}

export function mapCollectionCategoriesToRailItems(
  collection: EcommerceCollection | null | undefined,
  categoryTypeId?: string | null,
): EcommerceProductCategory[] {
  if (!collection) return [];

  return (collection.categories ?? [])
    .filter((category) => category.slug)
    .filter(
      (category) =>
        !categoryTypeId || category.category_type_id === categoryTypeId,
    )
    .map((category) => ({
      id: category.id,
      name: category.name,
      description: null,
      slug: category.slug,
      seo_title: null,
      seo_description: null,
      parent_id: category.parent_id,
      product_type: category.product_type,
      category_type_id: category.category_type_id,
      store_id: collection.store_id,
      images: category.images ?? [],
    }));
}
