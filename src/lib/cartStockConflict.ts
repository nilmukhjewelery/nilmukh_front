import axios from "axios";
import type { CartItem } from "@/types/Cart";

export type CartStockConflict = {
  productId: string;
  boxQuantity: number;
  name: string;
  image: string;
  quantity: number;
  available: number;
};

type StockConflictDetail = {
  product_id?: string;
  product_name?: string;
  box_quantity?: number;
  requested?: number;
  available?: number;
  items?: StockConflictDetail[];
};

function getErrorPayload(error: unknown): {
  code?: string;
  message?: string;
  details?: StockConflictDetail;
} {
  if (!axios.isAxiosError(error)) return {};
  const data = error.response?.data as
    | { code?: string; message?: string; details?: StockConflictDetail }
    | undefined;
  return {
    code: data?.code,
    message: data?.message,
    details: data?.details,
  };
}

export function isCheckoutStockError(error: unknown): boolean {
  const { code, message } = getErrorPayload(error);
  const c = String(code ?? "").toLowerCase();
  const m = String(message ?? "").toLowerCase();
  return (
    c === "out_of_stock"
    || m.includes("available in stock")
    || m.includes("out of stock")
    || m.includes("need a quantity update")
  );
}

function fromDetail(
  detail: StockConflictDetail,
  cartItems: CartItem[],
): CartStockConflict | null {
  const productId = detail.product_id;
  if (!productId) return null;

  const boxQuantity = Number(detail.box_quantity) || 0;
  const line =
    cartItems.find(
      (item) =>
        item.productId === productId
        && (item.boxQuantity || 0) === boxQuantity,
    )
    ?? cartItems.find((item) => item.productId === productId);

  return {
    productId,
    boxQuantity: line?.boxQuantity ?? boxQuantity,
    name: detail.product_name || line?.name || "Product",
    image: line?.image || "",
    quantity: Math.max(0, Number(detail.requested) || line?.quantity || 0),
    available: Math.max(0, Number(detail.available) || 0),
  };
}

function fromCartItems(cartItems: CartItem[]): CartStockConflict[] {
  return cartItems
    .filter(
      (item) =>
        item.availableStock != null
        && item.quantity > Number(item.availableStock),
    )
    .map((item) => ({
      productId: item.productId,
      boxQuantity: item.boxQuantity || 0,
      name: item.name,
      image: item.image,
      quantity: item.quantity,
      available: Math.max(0, Number(item.availableStock) || 0),
    }));
}

/** Always returns conflicts for stock errors (modal, never toast). */
export function parseCheckoutStockConflicts(
  error: unknown,
  cartItems: CartItem[],
): CartStockConflict[] | null {
  if (!isCheckoutStockError(error)) return null;

  const { message, details } = getErrorPayload(error);

  const list = details?.items?.length
    ? details.items
    : details?.product_id
      ? [details]
      : [];

  const fromApi = list
    .map((row) => fromDetail(row, cartItems))
    .filter((row): row is CartStockConflict => Boolean(row));

  if (fromApi.length > 0) return fromApi;

  const fromCart = fromCartItems(cartItems);
  if (fromCart.length > 0) return fromCart;

  // Last resort: keep modal usable from API message alone
  const nameMatch = String(message || "").match(/"([^"]+)"/);
  const availableMatch = String(message || "").match(/only\s+(\d+)\s+box/i);
  const fallbackName = nameMatch?.[1] || "Product";
  const available = availableMatch ? Number(availableMatch[1]) : 0;
  const line =
    cartItems.find((item) =>
      item.name.toLowerCase().includes(fallbackName.toLowerCase()),
    ) ?? cartItems[0];

  if (!line) {
    return [
      {
        productId: details?.product_id || "unknown",
        boxQuantity: Number(details?.box_quantity) || 0,
        name: fallbackName,
        image: "",
        quantity: Number(details?.requested) || Math.max(available + 1, 1),
        available,
      },
    ];
  }

  return [
    {
      productId: line.productId,
      boxQuantity: line.boxQuantity || 0,
      name: fallbackName || line.name,
      image: line.image,
      quantity: line.quantity,
      available,
    },
  ];
}
