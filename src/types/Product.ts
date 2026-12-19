import type { ProductType } from "@/types/EcommerceProduct";
import type { ProductImageSource } from "@/lib/productImage";

export type ProductCategoryLabel = "Men" | "Women" | "Kids";

export type Product = {
  id: string;
  slug: string;
  name: string;
  /** Product category name (not type Men/Women/Kids, not subcategory). */
  category: string;
  /** Product category UUID when available from API. */
  categoryId?: string | null;
  product_type: ProductType | null;
  subcategory: string;
  collections: string[];
  price: number;
  originalPrice: number;
  rating: number;
  reviews: number;
  badge: string;
  offer: string;
  images: ProductImageSource[];
  inStock: boolean;
  /** First in-stock pack size (qty per box) from inventory options */
  defaultBoxQty?: number;
  /** Available boxes for the default / selected pack size */
  availableStock?: number;
};
