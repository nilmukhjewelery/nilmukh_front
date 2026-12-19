import type { ProductType } from "@/types/EcommerceProduct";

export type CartProductImage = {
  id: string;
  image: string;
  is_primary: boolean;
};

export type CartProductSummary = {
  id: string;
  slug: string;
  name: string;
  product_type: ProductType | null;
  category: {
    id: string;
    name: string;
    slug: string | null;
  } | null;
  sub_category: {
    id: string;
    name: string;
    slug: string | null;
  } | null;
  images: CartProductImage[];
};

export type CartLineItem = {
  id: string;
  product_id: string;
  quantity: number;
  box_quantity?: number;
  price: number;
  line_total: number;
  /** Boxes available for this pack size (from inventory). */
  available_stock?: number;
  product: CartProductSummary;
};

export type CartSummary = {
  id: string;
  store_id: string;
  status: string;
  items: CartLineItem[];
  item_count: number;
  total_quantity: number;
  subtotal: number;
  shipping?: number;
  discount?: number;
  discount_percent?: number;
  coupon_id?: string | null;
  coupon_code?: string | null;
  coupon_discount?: number;
  tax?: number;
  taxable?: number;
  tax_percent?: number;
  grand_total?: number;
  free_shipping?: boolean;
  min_order_amount: number;
  checkout_allowed: boolean;
};

export type CartResponse = {
  cart: CartSummary;
};

/** POST /ecommerce/cart — add/update/remove line (no full cart payload). */
export type UpsertCartItemResponse = {
  success: boolean;
  action: "added" | "updated" | "removed";
  cart_id: string;
  product_id: string;
  quantity: number;
  box_quantity?: number;
  price?: number;
  line_total?: number;
  available_stock?: number;
  item_count: number;
  total_quantity: number;
};

export type UpsertCartItemPayload = {
  product_id: string;
  quantity: number;
  box_quantity?: number;
};

export type MergeGuestCartPayload = {
  items: UpsertCartItemPayload[];
};

export type CartItem = {
  id: string;
  productId: string;
  quantity: number;
  boxQuantity: number;
  name: string;
  slug: string;
  price: number;
  originalPrice: number;
  image: string;
  category: string;
  offer: string;
  /** Max boxes allowed for this pack size. */
  availableStock?: number;
};
