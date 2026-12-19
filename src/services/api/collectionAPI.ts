import httpRequest from "../httpRequest";
import type { EcommerceCollection } from "@/types/Collection";

const API_BASE = "/ecommerce/collections";

export type ListEcommerceCollectionsParams = {
  store_id: string;
  id?: string;
  slug?: string;
};

export type ListEcommerceCollectionsResponse = {
  collections: EcommerceCollection[];
};

export const listEcommerceCollectionsAPI = (
  params: ListEcommerceCollectionsParams,
) =>
  httpRequest<ListEcommerceCollectionsResponse>({
    method: "GET",
    url: API_BASE,
    params,
  });
