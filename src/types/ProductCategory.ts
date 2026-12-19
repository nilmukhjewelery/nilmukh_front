import type { ProductType } from "@/types/EcommerceProduct";

export type ProductCategoryImage = {
  id: string;
  image: string;
  is_primary: boolean;
  created_at?: string;
};

export type CollectionSlug = ProductType;

export type EcommerceProductCategory = {
  id: string;
  name: string;
  description: string | null;
  slug: string | null;
  seo_title: string | null;
  seo_description: string | null;
  parent_id: string | null;
  product_type: ProductType | null;
  category_type_id: string | null;
  store_id: string;
  created_at?: string;
  updated_at?: string;
  images: ProductCategoryImage[];
};

export type ProductCategoryQueryParams = {
  parent_id?: string | null;
  id?: string;
  slug?: string;
  product_type?: ProductType;
  category_type_id?: string;
};

export type EcommerceCategoryListParams = ProductCategoryQueryParams & {
  store_id: string;
};

export type CollectionNavItem = {
  id: string;
  slug: string;
  label: string;
  href: string;
  /** Legacy men/women/kids when applicable */
  productType: ProductType | null;
};
