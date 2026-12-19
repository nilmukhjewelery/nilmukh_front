import { keepPreviousData, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import {
  getEcommerceProductAPI,
  listBatchSimilarEcommerceProductsAPI,
  listEcommerceProductsAPI,
  listSimilarEcommerceProductsAPI,
} from "@/services/api/productAPI";
import type { ProductQueryParams } from "@/types/EcommerceProduct";
import {
  mapEcommerceProductToDetail,
  mapEcommerceProductsToProducts,
} from "@/lib/mapProduct";
import { requireStoreId } from "@/lib/storeConfig";
import { buildNewArrivalProductQuery } from "@/lib/newArrivalFilters";
import type { NewArrivalFilter } from "@/data/newArrivalsPage";
import {
  buildProductListKey,
  releaseShuffleList,
  resolveShuffleSeed,
  retainShuffleList,
} from "@/lib/productShuffleSeed";

function withRandomSort(params?: ProductQueryParams, shuffleSeed?: string): ProductQueryParams {
  const sortBy = params?.sort_by;
  if (sortBy && sortBy !== "random") {
    return params ?? {};
  }

  return {
    ...params,
    sort_by: "random",
    ...(shuffleSeed ? { shuffle_seed: shuffleSeed } : {}),
  };
}

function useListShuffleSeed(params?: ProductQueryParams) {
  const sortBy = params?.sort_by;
  const needsShuffle = !sortBy || sortBy === "random";
  const listKey = buildProductListKey(params as Record<string, unknown> | undefined);
  const [shuffleSeed, setShuffleSeed] = useState(() =>
    needsShuffle ? resolveShuffleSeed(listKey) : undefined,
  );

  useEffect(() => {
    if (!needsShuffle) {
      setShuffleSeed(undefined);
      return undefined;
    }
    retainShuffleList(listKey);
    setShuffleSeed(resolveShuffleSeed(listKey));
    return () => releaseShuffleList(listKey);
  }, [listKey, needsShuffle]);

  return shuffleSeed;
}

export const productKeys = {
  all: ["products"] as const,
  lists: () => [...productKeys.all, "list"] as const,
  filter: (params?: ProductQueryParams) => [...productKeys.lists(), params] as const,
  details: () => [...productKeys.all, "details"] as const,
  detail: (slug: string) => [...productKeys.details(), slug] as const,
  similar: (slug: string, limit?: number) =>
    [...productKeys.detail(slug), "similar", limit ?? 10] as const,
  // Seed by cart product ids. Extra exclusions are filtered client-side (no refetch blink).
  cartSimilar: (productIds: string[], limit?: number) =>
    [...productKeys.all, "cart-similar", productIds, limit ?? 8] as const,
};

export const useGetProducts = (
  params?: ProductQueryParams,
  options?: { enabled?: boolean },
) => {
  const storeId = requireStoreId();
  const shuffleSeed = useListShuffleSeed(params);
  const queryParams = useMemo(
    () => withRandomSort(params, shuffleSeed),
    [params, shuffleSeed],
  );

  return useQuery({
    queryKey: productKeys.filter(queryParams),
    queryFn: async () => {
      const items = await listEcommerceProductsAPI({
        store_id: storeId,
        ...queryParams,
      });
      return mapEcommerceProductsToProducts(items);
    },
    enabled: !!storeId && (options?.enabled ?? true),
    placeholderData: keepPreviousData,
  });
};

export const useGetProductsInfinite = (
  params?: ProductQueryParams,
  options?: { enabled?: boolean; firstPageLimit?: number },
) => {
  const storeId = requireStoreId();
  const pageLimit = params?.limit || 20;
  const firstPageLimit = options?.firstPageLimit ?? pageLimit;
  const shuffleSeed = useListShuffleSeed(params);
  const paramsKey = buildProductListKey(params as Record<string, unknown> | undefined);
  const queryParams = useMemo(
    () => withRandomSort(params, shuffleSeed),
    // paramsKey captures filter identity; params read for current values
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [paramsKey, shuffleSeed],
  );

  return useInfiniteQuery({
    queryKey: [
      ...productKeys.filter(queryParams),
      "infinite",
      firstPageLimit,
      pageLimit,
    ],
    queryFn: async ({
      pageParam,
    }: {
      pageParam: { offset: number; limit: number };
    }) => {
      const items = await listEcommerceProductsAPI({
        store_id: storeId,
        ...queryParams,
        offset: pageParam.offset,
        limit: pageParam.limit,
      });
      return mapEcommerceProductsToProducts(items);
    },
    getNextPageParam: (lastPage, _allPages, lastPageParam) => {
      if (lastPage.length < lastPageParam.limit) return undefined;
      return {
        offset: lastPageParam.offset + lastPage.length,
        limit: pageLimit,
      };
    },
    initialPageParam: { offset: 0, limit: firstPageLimit },
    enabled: !!storeId && (options?.enabled ?? true),
  });
};

export const useGetProduct = (
  slug: string,
  options?: { enabled?: boolean },
) => {
  const storeId = requireStoreId();

  return useQuery({
    queryKey: productKeys.detail(slug),
    queryFn: async () => {
      const item = await getEcommerceProductAPI(slug, storeId);
      return mapEcommerceProductToDetail(item);
    },
    enabled: !!storeId && !!slug && (options?.enabled ?? true),
    staleTime: 15 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnMount: false,
    refetchOnReconnect: false,
  });
};

export const useGetSimilarProducts = (
  slug: string,
  limit = 10,
  options?: { enabled?: boolean },
) => {
  const storeId = requireStoreId();

  return useQuery({
    queryKey: productKeys.similar(slug, limit),
    queryFn: async () => {
      const items = await listSimilarEcommerceProductsAPI(slug, storeId, limit);
      return mapEcommerceProductsToProducts(items);
    },
    enabled: !!storeId && !!slug && (options?.enabled ?? true),
    staleTime: 15 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnMount: false,
    refetchOnReconnect: false,
  });
};

export const useGetCartSimilarProducts = (
  productIds: string[],
  options?: { enabled?: boolean; limit?: number },
) => {
  const storeId = requireStoreId();
  const limit = options?.limit ?? 8;
  const uniqueIds = [...new Set(productIds.filter(Boolean))];

  return useQuery({
    queryKey: productKeys.cartSimilar(uniqueIds, limit),
    queryFn: async () => {
      const response = await listBatchSimilarEcommerceProductsAPI(
        { product_ids: uniqueIds },
        storeId,
        limit,
      );

      return {
        groups: response.groups.map((group) => ({
          ...group,
          products: mapEcommerceProductsToProducts(group.products),
        })),
      };
    },
    enabled:
      !!storeId
      && uniqueIds.length > 0
      && (options?.enabled ?? true),
    placeholderData: keepPreviousData,
  });
};

export const useSearchProducts = (
  search: string,
  limit = 12,
  options?: { enabled?: boolean },
) => {
  const trimmed = search.trim();
  return useGetProducts(
    {search: trimmed, limit,},
    { enabled: (options?.enabled ?? true) && trimmed.length > 0 },
  );
};

export const useGetNewArrivalProducts = (
  filter: NewArrivalFilter,
  options?: { enabled?: boolean },
) => {
  return useGetProducts(buildNewArrivalProductQuery(filter), options);
};
