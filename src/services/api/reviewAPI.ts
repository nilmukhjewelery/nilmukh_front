import httpRequest from "@/services/httpRequest";
import apiClient from "@/utils/axios";
import type {
  OrderReviewsResponse,
  ProductReviewsResponse,
  ReviewMediaUploadResponse,
  UpsertOrderReviewsPayload,
} from "@/types/Review";

const ECOMMERCE_BASE = "/ecommerce";

export const listProductReviewsAPI = (
  slug: string,
  storeId: string,
  params?: { limit?: number; offset?: number },
) =>
  httpRequest<ProductReviewsResponse>({
    method: "GET",
    url: `${ECOMMERCE_BASE}/products/${encodeURIComponent(slug)}/reviews`,
    params: {
      store_id: storeId,
      limit: params?.limit ?? 10,
      offset: params?.offset ?? 0,
    },
  });

export const getOrderReviewsAPI = (orderId: string) =>
  httpRequest<OrderReviewsResponse>({
    method: "GET",
    url: `${ECOMMERCE_BASE}/orders/${orderId}/reviews`,
  });

export const upsertOrderReviewsAPI = (
  orderId: string,
  payload: UpsertOrderReviewsPayload,
) =>
  httpRequest<OrderReviewsResponse>({
    method: "PUT",
    url: `${ECOMMERCE_BASE}/orders/${orderId}/reviews`,
    data: payload,
  });

export async function uploadReviewMediaAPI(file: File) {
  const form = new FormData();
  form.append("file", file);

  const response = await apiClient.post<ReviewMediaUploadResponse>(
    `${ECOMMERCE_BASE}/reviews/media`,
    form,
    {
      timeout: 90000,
    },
  );

  return response.data;
}
