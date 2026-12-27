export type CustomerOrderItem = {
  id: string;
  product_id: string;
  product_name: string;
  product_slug?: string | null;
  product_image?: string | null;
  quantity: number;
  box: number;
  box_quantity: number;
  rate: number;
  total: number;
  web_visible?: boolean;
};

export type CustomerOrder = {
  id: string;
  order_number: string;
  subtotal: number;
  shipping: number;
  discount: number;
  discount_percent?: number;
  coupon_code?: string | null;
  coupon_discount?: number;
  tax: number;
  total_amount: number;
  status: string;
  dtdc_no?: string | null;
  payment_method: string;
  payment_status?: string | null;
  payment_verified?: boolean;
  shipping_address: string;
  customer_address_id?: string | null;
  can_change_shipping_address?: boolean;
  free_shipping?: boolean;
  from?: string;
  is_gst?: boolean;
  gst_number?: string | null;
  company_name?: string | null;
  created_at: string;
  items_count?: number;
  items?: CustomerOrderItem[];
  can_review?: boolean;
  has_review?: boolean;
};

export type CustomerOrderResponse = {
  order: CustomerOrder;
};

export type CustomerOrderItemsResponse = {
  items: CustomerOrderItem[];
};

export type CustomerOrderListResponse = {
  orders: CustomerOrder[];
};
