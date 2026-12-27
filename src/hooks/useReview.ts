import axios from "axios";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getOrderReviewsAPI,
  listProductReviewsAPI,
  upsertOrderReviewsAPI,
} from "@/services/api/reviewAPI";
import { requireStoreId } from "@/lib/storeConfig";
import { orderKeys } from "@/hooks/useOrder";
import { productKeys } from "@/hooks/useProduct";
import type { UpsertOrderReviewsPayload } from "@/types/Review";

const PRODUCT_REVIEWS_PAGE_LIMIT = 8;

export const reviewKeys = {
  all: ["reviews"] as const,
  product: (slug: string) => [...reviewKeys.all, "product", slug] as const,
  order: (orderId: string) => [...reviewKeys.all, "order", orderId] as const,
};

export function getReviewErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (typeof message === "string" && message) return message;
    if (error.message) return error.message;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export function useGetProductReviews(slug: string, enabled = true) {
  const storeId = requireStoreId();

  return useInfiniteQuery({
    queryKey: reviewKeys.product(slug),
    queryFn: async ({ pageParam }: { pageParam: number }) => {
      const response = await listProductReviewsAPI(slug, storeId, {
        limit: PRODUCT_REVIEWS_PAGE_LIMIT,
        offset: pageParam,
      });
      return {
        ...response,
        offset: pageParam,
        limit: PRODUCT_REVIEWS_PAGE_LIMIT,
      };
    },
    getNextPageParam: (lastPage) => {
      if (!lastPage.has_more) return undefined;
      return lastPage.offset + lastPage.reviews.length;
    },
    initialPageParam: 0,
    enabled: enabled && !!slug && !!storeId,
  });
}

export function useGetOrderReviews(orderId: string, enabled = true) {
  return useQuery({
    queryKey: reviewKeys.order(orderId),
    queryFn: () => getOrderReviewsAPI(orderId),
    enabled: enabled && !!orderId,
  });
}

export function useUpsertOrderReviews(orderId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpsertOrderReviewsPayload) =>
      upsertOrderReviewsAPI(orderId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: reviewKeys.order(orderId) });
      void queryClient.invalidateQueries({ queryKey: orderKeys.detail(orderId) });
      void queryClient.invalidateQueries({ queryKey: reviewKeys.all });
      void queryClient.invalidateQueries({ queryKey: productKeys.details() });
    },
  });
}
