export type AnalyticsItem = {
  item_id: string;
  item_name: string;
  item_category?: string;
  item_variant?: string;
  price?: number;
  quantity?: number;
  item_brand?: string;
};

type DataLayerEvent = Record<string, unknown>;

declare global {
  interface Window {
    dataLayer?: DataLayerEvent[];
  }
}

function push(payload: DataLayerEvent) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  // Clear previous ecommerce object so GA4 does not merge stale items.
  if ("ecommerce" in payload) {
    window.dataLayer.push({ ecommerce: null });
  }
  window.dataLayer.push(payload);
}

function normalizeItem(item: AnalyticsItem): AnalyticsItem {
  const id = String(item.item_id || "").trim();
  const name = String(item.item_name || "").trim() || id || "Unknown product";
  return {
    ...item,
    item_id: id || name,
    item_name: name,
    item_brand: item.item_brand || "Nilmukh Fine Jewellery",
    quantity: item.quantity ?? 1,
  };
}

function productPreviewFields(items: AnalyticsItem[]) {
  const names = items.map((item) => item.item_name).filter(Boolean);
  return {
    product_name: names[0] || undefined,
    product_names: names,
    item_name: names[0] || undefined,
  };
}

export function trackEvent(event: string, params?: DataLayerEvent) {
  push({ event, ...params });
}

export function trackPageView(pagePath: string) {
  push({
    event: "page_view",
    page_path: pagePath,
    page_title: typeof document !== "undefined" ? document.title : undefined,
    page_location: typeof window !== "undefined" ? window.location.href : undefined,
  });
}

export function trackViewItem(item: AnalyticsItem, value?: number) {
  const normalized = normalizeItem(item);
  push({
    event: "view_item",
    ...productPreviewFields([normalized]),
    ecommerce: {
      currency: "INR",
      value: value ?? normalized.price ?? 0,
      items: [normalized],
    },
  });
}

export function trackAddToCart(item: AnalyticsItem, value?: number) {
  const normalized = normalizeItem({
    ...item,
    quantity: item.quantity ?? 1,
  });
  const qty = normalized.quantity ?? 1;
  const unit = normalized.price ?? 0;
  push({
    event: "add_to_cart",
    ...productPreviewFields([normalized]),
    ecommerce: {
      currency: "INR",
      value: value ?? unit * qty,
      items: [normalized],
    },
  });
}

export function trackRemoveFromCart(item: AnalyticsItem, value?: number) {
  const normalized = normalizeItem({
    ...item,
    quantity: item.quantity ?? 1,
  });
  const qty = normalized.quantity ?? 1;
  const unit = normalized.price ?? 0;
  push({
    event: "remove_from_cart",
    ...productPreviewFields([normalized]),
    ecommerce: {
      currency: "INR",
      value: value ?? unit * qty,
      items: [normalized],
    },
  });
}

export function trackViewCart(items: AnalyticsItem[], value: number) {
  const normalized = items.map(normalizeItem);
  push({
    event: "view_cart",
    ...productPreviewFields(normalized),
    ecommerce: {
      currency: "INR",
      value,
      items: normalized,
    },
  });
}

export function trackBeginCheckout(items: AnalyticsItem[], value: number, coupon?: string | null) {
  const normalized = items.map(normalizeItem);
  push({
    event: "begin_checkout",
    ...productPreviewFields(normalized),
    ecommerce: {
      currency: "INR",
      value,
      ...(coupon ? { coupon } : {}),
      items: normalized,
    },
  });
}

export function trackAddPaymentInfo(value: number, paymentType = "razorpay") {
  push({
    event: "add_payment_info",
    ecommerce: {
      currency: "INR",
      value,
      payment_type: paymentType,
    },
  });
}

export function trackPurchase(params: {
  transactionId: string;
  value: number;
  tax?: number;
  shipping?: number;
  coupon?: string | null;
  items: AnalyticsItem[];
}) {
  const normalized = params.items.map(normalizeItem);
  push({
    event: "purchase",
    ...productPreviewFields(normalized),
    ecommerce: {
      currency: "INR",
      transaction_id: params.transactionId,
      value: params.value,
      tax: params.tax ?? 0,
      shipping: params.shipping ?? 0,
      ...(params.coupon ? { coupon: params.coupon } : {}),
      items: normalized,
    },
  });
}

export function trackSearch(searchTerm: string) {
  const q = searchTerm.trim();
  if (!q) return;
  push({
    event: "search",
    search_term: q,
  });
}

export function trackLogin(method = "password") {
  push({
    event: "login",
    method,
  });
}

export function trackSignUp(method = "mobile") {
  push({
    event: "sign_up",
    method,
  });
}

export function productToAnalyticsItem(
  product: {
    id: string;
    name: string;
    category?: string;
    price?: number;
  },
  quantity = 1,
  variant?: string,
): AnalyticsItem {
  return normalizeItem({
    item_id: product.id,
    item_name: product.name,
    item_category: product.category || undefined,
    item_variant: variant,
    price: product.price,
    quantity,
    item_brand: "Nilmukh Fine Jewellery",
  });
}

export function cartItemToAnalyticsItem(item: {
  productId: string;
  name: string;
  category?: string;
  price: number;
  quantity: number;
  boxQuantity?: number;
}): AnalyticsItem {
  return normalizeItem({
    item_id: item.productId,
    item_name: item.name,
    item_category: item.category || undefined,
    item_variant: item.boxQuantity ? `box_${item.boxQuantity}` : undefined,
    price: item.price,
    quantity: item.quantity,
    item_brand: "Nilmukh Fine Jewellery",
  });
}
