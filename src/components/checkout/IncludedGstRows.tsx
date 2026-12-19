import { formatPriceDecimal } from "@/lib/formatPrice";
import { extractIncludedGst } from "@/lib/cartConstants";

type IncludedGstRowsProps = {
  subtotal: number;
  discount?: number;
  couponDiscount?: number;
  tax?: number;
  taxPercent?: number;
  className?: string;
  labelClassName?: string;
  valueClassName?: string;
};

export function IncludedGstRows({
  subtotal,
  discount = 0,
  couponDiscount = 0,
  tax,
  taxPercent = 3,
  className = "flex justify-between text-eyoliz-black/60",
  labelClassName,
  valueClassName,
}: IncludedGstRowsProps) {
  // Line removed as per user requirement: GST line should not show in cart/checkout UI
  return null;
}
