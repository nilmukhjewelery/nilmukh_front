export type ProductType = "men" | "women" | "kids";

export type EcommerceCategoryRef = {
  id: string;
  name: string;
  slug: string | null;
};

export type EcommerceProductImage = {
  id?: string;
  image: string;
  is_primary?: boolean;
};

/** List API may return plain image paths; detail keeps objects. */
export type EcommerceProductImageRef = string | EcommerceProductImage;

export type EcommerceProductSpecification = {
  id: string;
  label: string;
  value: string;
};

export type EcommerceInventoryOption = {
  qty_per_box: number;
  box_count: number;
  unit_price: number;
  price: number;
};

/** Card / grid list payload from GET /ecommerce/products (ProductCard). */
export type EcommerceProductListItem = {
  id: string;
  slug: string;
  name: string;
  price: number;
  inventory_options?: EcommerceInventoryOption[];
  images: EcommerceProductImageRef[];
  rating?: number;
  review_count?: number;
};

export type EcommerceProductDetail = EcommerceProductListItem & {
  product_title?: string | null;
  product_type: ProductType | null;
  category_id: string | null;
  sub_category_id: string | null;
  category: EcommerceCategoryRef | null;
  sub_category: EcommerceCategoryRef | null;
  unit_price?: number;
  box_quantity?: number;
  total_stock?: number;
  short_description: string | null;
  long_description: string | null;
  highlights: string[] | null;
  seo_title: string | null;
  seo_description: string | null;
  specifications: EcommerceProductSpecification[];
  images: EcommerceProductImage[];
};

export type ProductQueryParams = {
  offset?: number;
  limit?: number;
  search?: string;
  category_id?: string | null;
  sub_category_id?: string | null;
  collection_id?: string | null;
  category_slug?: string;
  sub_category_slug?: string;
  product_type?: ProductType;
  category_type_id?: string;
  in_stock?: boolean;
  min_price?: number;
  max_price?: number;
  sort_by?: "priority" | "created_at" | "best_seller" | "random" | "price_asc" | "price_desc";
  /** Keeps random order stable across paginated requests */
  shuffle_seed?: string;
};

export type EcommerceProductListParams = ProductQueryParams & {
  store_id: string;
};

export type EcommerceProductDetailParams = {
  store_id: string;
  slug: string;
};

export type BatchSimilarProductsPayload = {
  product_ids: string[];
};

export type BatchSimilarProductsGroup = {
  category_id?: string;
  category_name?: string;
  category_label: string;
  product_type: ProductType | null;
  products: EcommerceProductListItem[];
};

export type BatchSimilarProductsResponse = {
  groups: BatchSimilarProductsGroup[];
};
