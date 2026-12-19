import type { CartItem, CartLineItem, CartSummary } from "@/types/Cart";
import { resolveFileUrl } from "@/lib/mapProduct";

export function mapCartLineItemToCartItem(item: CartLineItem): CartItem {
  const primaryImage =
    item.product.images.find((image) => image.is_primary)?.image ??
    item.product.images[0]?.image ??
    "";

  return {
    id: item.id,
    productId: item.product_id,
    quantity: item.quantity,
    boxQuantity: Number(item.box_quantity) || 0,
    name: item.product.name,
    slug: item.product.slug,
    price: item.price,
    originalPrice: item.price,
    image: resolveFileUrl(primaryImage),
    category: item.product.category?.name?.trim() || "",
    offer: "",
    availableStock:
      item.available_stock != null && Number.isFinite(Number(item.available_stock))
        ? Number(item.available_stock)
        : undefined,
  };
}

export function mapCartSummaryToItems(cart: CartSummary): CartItem[] {
  return cart.items.map(mapCartLineItemToCartItem);
}

export function stripCartLineFromSummary(
  cart: CartSummary,
  productId: string,
  boxQuantity?: number,
): CartSummary {
  const items = cart.items.filter((item) => {
    if (item.product_id !== productId) return true;
    if (boxQuantity == null) return false;
    return Number(item.box_quantity || 0) !== Number(boxQuantity || 0);
  });

  const total_quantity = items.reduce((sum, item) => sum + (item.quantity || 0), 0);
  const subtotal = Number(
    items.reduce((sum, item) => sum + (item.line_total || 0), 0).toFixed(2),
  );
  const coupon_discount = Number(cart.coupon_discount) || 0;
  const payable = Math.max(0, subtotal - coupon_discount);

  return {
    ...cart,
    items,
    item_count: items.length,
    total_quantity,
    subtotal,
    grand_total: payable,
    checkout_allowed: payable >= (cart.min_order_amount || 0),
  };
}
