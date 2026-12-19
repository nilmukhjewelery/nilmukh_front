import type { GuestCartLine } from "@/lib/guestCart";

const GUEST_COUPON_KEY = "celestia-guest-coupon";

export type GuestCoupon = {
  id: string;
  code: string;
  title?: string;
  discount: number;
};

export function readGuestCoupon(): GuestCoupon | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(GUEST_COUPON_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GuestCoupon;
    if (!parsed?.id || !parsed?.code || !(Number(parsed.discount) > 0)) return null;
    return {
      id: parsed.id,
      code: parsed.code,
      title: parsed.title,
      discount: Number(parsed.discount) || 0,
    };
  } catch {
    return null;
  }
}

export function writeGuestCoupon(coupon: GuestCoupon | null) {
  if (typeof window === "undefined") return;
  if (!coupon) {
    localStorage.removeItem(GUEST_COUPON_KEY);
    return;
  }
  localStorage.setItem(GUEST_COUPON_KEY, JSON.stringify(coupon));
}

export function clearGuestCoupon() {
  writeGuestCoupon(null);
}

export function guestLinesToCouponItems(lines: GuestCartLine[]) {
  return lines.map((line) => ({
    product_id: line.productId,
    quantity: line.quantity,
    price: line.price,
    box_quantity: line.boxQuantity || 0,
  }));
}
