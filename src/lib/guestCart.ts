import type { CartItem } from "@/types/Cart";
import type { Product } from "@/types/Product";
import { resolveProductImageSrc } from "@/lib/productImage";
import { calculateCartBenefits, MIN_ORDER_AMOUNT } from "@/lib/cartConstants";
import { clearGuestCoupon } from "@/lib/guestCoupon";

const GUEST_CART_KEY = "celestia-guest-cart";

export type GuestCartLine = {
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
  availableStock?: number;
};

export type GuestCartMergePayloadItem = {
  product_id: string;
  quantity: number;
  box_quantity?: number;
};

function lineKey(productId: string, boxQuantity = 0) {
  return `${productId}::${boxQuantity || 0}`;
}

export function readGuestCart(): GuestCartLine[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is GuestCartLine =>
        !!item
        && typeof item === "object"
        && typeof (item as GuestCartLine).productId === "string"
        && typeof (item as GuestCartLine).quantity === "number"
        && (item as GuestCartLine).quantity > 0,
    );
  } catch {
    return [];
  }
}

export function writeGuestCart(items: GuestCartLine[]) {
  if (typeof window === "undefined") return;
  if (items.length === 0) {
    localStorage.removeItem(GUEST_CART_KEY);
    return;
  }
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
}

export function clearGuestCart() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(GUEST_CART_KEY);
}

export function guestLinesToCartItems(lines: GuestCartLine[]): CartItem[] {
  return lines.map((line) => ({
    id: `guest-${lineKey(line.productId, line.boxQuantity)}`,
    productId: line.productId,
    quantity: line.quantity,
    boxQuantity: line.boxQuantity || 0,
    name: line.name,
    slug: line.slug,
    price: line.price,
    originalPrice: line.originalPrice,
    image: line.image,
    category: line.category,
    offer: line.offer,
    availableStock: line.availableStock,
  }));
}

export function guestCartTotals(lines: GuestCartLine[], couponDiscount = 0) {
  const totalQuantity = lines.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = lines.reduce(
    (sum, line) => sum + line.price * line.quantity,
    0,
  );
  const benefits = calculateCartBenefits(subtotal, couponDiscount);
  const checkoutAmount = Math.max(
    0,
    benefits.subtotal - benefits.discount - benefits.couponDiscount,
  );

  return {
    count: lines.length,
    totalQuantity,
    subtotal: benefits.subtotal,
    shipping: benefits.shipping,
    discount: benefits.discount,
    couponDiscount: benefits.couponDiscount,
    grandTotal: benefits.grandTotal,
    minOrderAmount: MIN_ORDER_AMOUNT,
    checkoutAllowed: checkoutAmount >= MIN_ORDER_AMOUNT,
  };
}

export function upsertGuestCartLine(
  lines: GuestCartLine[],
  product: Product,
  quantity: number,
  boxQuantity = 0,
): GuestCartLine[] {
  if (quantity < 1) {
    return lines.filter(
      (line) =>
        !(
          line.productId === product.id
          && (line.boxQuantity || 0) === (boxQuantity || 0)
        ),
    );
  }

  const image = product.images[0]
    ? resolveProductImageSrc(product.images[0])
    : "";
  const key = lineKey(product.id, boxQuantity);
  const existing = lines.find(
    (line) => lineKey(line.productId, line.boxQuantity) === key,
  );

  if (existing) {
    return lines.map((line) =>
      lineKey(line.productId, line.boxQuantity) === key
        ? {
            ...line,
            quantity,
            availableStock:
              product.availableStock ?? line.availableStock,
          }
        : line,
    );
  }

  return [
    ...lines,
    {
      productId: product.id,
      quantity,
      boxQuantity: boxQuantity || 0,
      name: product.name,
      slug: product.slug,
      price: product.price,
      originalPrice: product.originalPrice,
      image,
      category: product.category,
      offer: product.offer,
      availableStock: product.availableStock,
    },
  ];
}

export function toMergePayload(lines: GuestCartLine[]): GuestCartMergePayloadItem[] {
  return lines.map((line) => ({
    product_id: line.productId,
    quantity: line.quantity,
    ...(line.boxQuantity > 0 ? { box_quantity: line.boxQuantity } : {}),
  }));
}

let mergeInFlight: Promise<void> | null = null;

/** Merge guest cart once (shared lock — safe if login + CartProvider both call). */
export async function syncGuestCartToServer(
  merge: (items: GuestCartMergePayloadItem[]) => Promise<unknown>,
) {
  if (mergeInFlight) return mergeInFlight;

  const lines = readGuestCart();
  if (lines.length === 0) return;

  mergeInFlight = (async () => {
    try {
      await merge(toMergePayload(lines));
      clearGuestCart();
      clearGuestCoupon();
    } finally {
      mergeInFlight = null;
    }
  })();

  return mergeInFlight;
}
