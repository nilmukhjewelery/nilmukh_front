import httpRequest from "@/services/httpRequest";

export type EcommerceProductTypeItem = {
  id: string;
  slug: string;
  label: string;
};
export type EcommerceProductTypesResponse = { types: EcommerceProductTypeItem[] };

const API_BASE = "/ecommerce/product-types";

export const listEcommerceProductTypesAPI = (storeId: string) =>
  httpRequest<EcommerceProductTypesResponse>({
    method: "GET",
    url: API_BASE,
    params: { store_id: storeId },
  });

