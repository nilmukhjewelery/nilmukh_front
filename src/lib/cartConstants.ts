/** Minimum cart amount (after coupon/discount) required before checkout is allowed. Shipping is not included. */
export const MIN_ORDER_AMOUNT = Number(process.env.MIN_ORDER_AMOUNT) || 1000;

/** Jewellery GST rate already included in product price (not added on top). */
export const GST_RATE = 0.03;

function roundMoney(value: number): number {
  return Number((Number(value) || 0).toFixed(2));
}

/** Extract 3% GST from GST-inclusive merchandise. ₹100 → GST ₹3, bill ₹97. */
export function extractIncludedGst(merchandise: number): {
  tax: number;
  taxable: number;
} {
  const value = roundMoney(Math.max(0, Number(merchandise) || 0));
  const tax = roundMoney(value * GST_RATE);
  return { tax, taxable: roundMoney(value - tax) };
}

export type CartBenefitTier = {
  amount: number;
  shipping: number;
  discountPercent: number;
  label: string;
  reward: string;
};

/** Milestone markers for cart progress UI + shipping rules. */
export const CART_BENEFIT_TIERS: CartBenefitTier[] = [
  { amount: 2000, shipping: 180, discountPercent: 0, label: "₹2,000", reward: "Ship ₹180" },
  { amount: 3000, shipping: 240, discountPercent: 0, label: "₹3,000", reward: "Ship ₹240" },
  { amount: 5000, shipping: 0, discountPercent: 0, label: "₹5,000", reward: "Free ship" },
  { amount: 12000, shipping: 0, discountPercent: 5, label: "₹12,000", reward: "5% off" },
  { amount: 25000, shipping: 0, discountPercent: 10, label: "₹25,000", reward: "10% off" },
];

export type CartBenefitTotals = {
  subtotal: number;
  shipping: number;
  discount: number;
  discountPercent: number;
  couponDiscount: number;
  tax: number;
  taxable: number;
  taxPercent: number;
  grandTotal: number;
  freeShipping: boolean;
};

/** Same rules as backend cartBenefit.helper.js */
export function calculateCartBenefits(
  subtotal: number,
  couponDiscount = 0,
): CartBenefitTotals {
  const value = roundMoney(Number(subtotal) || 0);
  const coupon = roundMoney(Number(couponDiscount) || 0);

  let shipping = 0;
  let discountPercent = 0;

  if (value >= 25000) {
    shipping = 0;
    discountPercent = 10;
  } else if (value >= 12000) {
    shipping = 0;
    discountPercent = 5;
  } else if (value >= 5000) {
    shipping = 0;
  } else if (value >= 3000) {
    shipping = 240;
  } else if (value >= 2000) {
    shipping = 180;
  } else {
    shipping = 120;
  }

  const discount =
    discountPercent > 0
      ? roundMoney((value * discountPercent) / 100)
      : 0;

  const merchandise = roundMoney(Math.max(0, value - discount - coupon));
  const { tax, taxable } = extractIncludedGst(merchandise);

  return {
    subtotal: value,
    shipping,
    discount,
    discountPercent,
    couponDiscount: coupon,
    tax,
    taxable,
    taxPercent: GST_RATE * 100,
    grandTotal: roundMoney(Math.max(0, merchandise + shipping)),
    freeShipping: value >= 5000,
  };
}

/** Equal-segment progress across tiers (0 → 25k). */
export function getCartBenefitProgress(subtotal: number): number {
  const points = [0, ...CART_BENEFIT_TIERS.map((t) => t.amount)];
  const value = Number(subtotal) || 0;
  if (value <= 0) return 0;
  if (value >= points[points.length - 1]) return 100;

  for (let i = 1; i < points.length; i += 1) {
    if (value <= points[i]) {
      const start = points[i - 1];
      const end = points[i];
      const segment = (value - start) / (end - start);
      return ((i - 1 + segment) / (points.length - 1)) * 100;
    }
  }
  return 100;
}

export function getCartBenefitHeadline(subtotal: number): string {
  const value = Number(subtotal) || 0;
  const benefits = calculateCartBenefits(value);

  if (value < MIN_ORDER_AMOUNT) {
    const need = MIN_ORDER_AMOUNT - value;
    return `ADD ${formatRupeeShort(need)} MORE TO CHECKOUT`;
  }
  if (benefits.discountPercent >= 10) {
    return "10% OFF + FREE SHIPPING UNLOCKED";
  }
  if (benefits.discountPercent >= 5) {
    const need = 25000 - value;
    return `5% OFF + FREE SHIP · ADD ${formatRupeeShort(need)} FOR 10% OFF`;
  }
  if (benefits.freeShipping) {
    const need = 12000 - value;
    return `FREE SHIPPING · ADD ${formatRupeeShort(need)} FOR 5% OFF`;
  }
  const next = CART_BENEFIT_TIERS.find((t) => t.amount > value);
  if (!next) return "CHECKOUT READY";
  const need = next.amount - value;
  if (next.shipping === 0 && next.discountPercent === 0) {
    return `SHIPPING ₹${benefits.shipping} · ADD ${formatRupeeShort(need)} FOR FREE SHIP`;
  }
  if (next.discountPercent > 0) {
    return `SHIPPING ₹${benefits.shipping} · ADD ${formatRupeeShort(need)} FOR ${next.discountPercent}% OFF`;
  }
  return `SHIPPING ₹${benefits.shipping} · ADD ${formatRupeeShort(need)} FOR NEXT TIER`;
}

function formatRupeeShort(amount: number): string {
  return `₹${Math.ceil(amount).toLocaleString("en-IN")}`;
}

/** @deprecated use calculateCartBenefits — kept for older imports */
export const FREE_SHIPPING_THRESHOLD = 5000;
