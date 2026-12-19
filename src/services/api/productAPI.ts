import httpRequest from "../httpRequest";
import type {
  BatchSimilarProductsPayload,
  BatchSimilarProductsResponse,
  EcommerceProductDetail,
  EcommerceProductListItem,
  EcommerceProductListParams,
} from "@/types/EcommerceProduct";

const API_BASE = "/ecommerce/products";

export const listEcommerceProductsAPI = (params: EcommerceProductListParams) =>
  httpRequest<EcommerceProductListItem[]>({
    method: "GET",
    url: API_BASE,
    params,
  });

export const getEcommerceProductAPI = (slug: string, storeId: string) =>
  httpRequest<EcommerceProductDetail>({
    method: "GET",
    url: `${API_BASE}/${encodeURIComponent(slug)}`,
    params: { store_id: storeId },
  });

export const listSimilarEcommerceProductsAPI = (
  slug: string,
  storeId: string,
  limit = 10,
) =>
  httpRequest<EcommerceProductListItem[]>({
    method: "GET",
    url: `${API_BASE}/${encodeURIComponent(slug)}/similar`,
    params: { store_id: storeId, limit },
  });

export const listBatchSimilarEcommerceProductsAPI = (
  payload: BatchSimilarProductsPayload,
  storeId: string,
  limit = 8,
) =>
  httpRequest<BatchSimilarProductsResponse>({
    method: "POST",
    url: `${API_BASE}/similar/batch`,
    params: { store_id: storeId, limit },
    data: payload,
  });
