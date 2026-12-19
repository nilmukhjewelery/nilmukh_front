import type { ProductBoxOption } from "@/types/ProductDetail";

export function getDefaultBoxQty(boxOptions: ProductBoxOption[]): number {
  return (
    boxOptions.find((option) => option.inStock)?.qtyPerBox
    ?? boxOptions[0]?.qtyPerBox
    ?? 0
  );
}

export function resolveSelectedBox(
  boxOptions: ProductBoxOption[],
  selectedBoxQty: number,
): ProductBoxOption | undefined {
  return (
    boxOptions.find((option) => option.qtyPerBox === selectedBoxQty)
    ?? boxOptions[0]
  );
}
