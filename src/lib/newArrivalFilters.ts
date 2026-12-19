import type { NewArrivalFilter } from "@/data/newArrivalsPage";
import type { ProductQueryParams, ProductType } from "@/types/EcommerceProduct";

const FILTER_TO_PRODUCT_TYPE: Partial<Record<NewArrivalFilter, ProductType>> = {
  Men: "men",
  Women: "women",
  Kids: "kids",
};

export function buildNewArrivalProductQuery(
  filter: NewArrivalFilter,
): ProductQueryParams {
  const productType = FILTER_TO_PRODUCT_TYPE[filter];

  return {
    limit: 80,
    ...(productType ? { product_type: productType } : {}),
  };
}
