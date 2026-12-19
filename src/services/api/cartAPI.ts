import httpRequest from "@/services/httpRequest";
import type {
  CartResponse,
  MergeGuestCartPayload,
  UpsertCartItemPayload,
  UpsertCartItemResponse,
} from "@/types/Cart";

const API_BASE = "/ecommerce/cart";

export const listCartAPI = () =>
  httpRequest<CartResponse>({
    method: "GET",
    url: API_BASE,
  });

export const upsertCartItemAPI = (payload: UpsertCartItemPayload) =>
  httpRequest<UpsertCartItemResponse>({
    method: "POST",
    url: API_BASE,
    data: payload,
  });

export const mergeGuestCartAPI = (payload: MergeGuestCartPayload) =>
  httpRequest<CartResponse>({
    method: "POST",
    url: `${API_BASE}/merge`,
    data: payload,
  });

export const clearCartAPI = () =>
  httpRequest<CartResponse>({
    method: "DELETE",
    url: API_BASE,
  });
