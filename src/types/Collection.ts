import type { ProductType } from "@/types/EcommerceProduct";
import type { ProductCategoryImage } from "@/types/ProductCategory";

export type CollectionMappedCategory = {
  id: string;
  name: string;
  slug: string | null;
  parent_id: string | null;
  category_type_id: string | null;
  product_type: ProductType | null;
  images: ProductCategoryImage[];
};

export type EcommerceCollection = {
  id: string;
  store_id: string;
  name: string;
  slug: string;
  description: string;
  sequence?: number | null;
  images: ProductCategoryImage[];
  categories: CollectionMappedCategory[];
  created_at?: string;
  updated_at?: string;
};
