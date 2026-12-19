import httpRequest from "../httpRequest";
import type {
  EcommerceCategoryListParams,
  EcommerceProductCategory,
} from "@/types/ProductCategory";

const API_BASE = "/ecommerce/product-categories";

export const listEcommerceCategoriesAPI = (
  params: EcommerceCategoryListParams,
) =>
  httpRequest<EcommerceProductCategory[]>({
    method: "GET",
    url: API_BASE,
    params,
  });
