"use client";

import { cn } from "@/lib/utils";
import type { ProductBoxOption } from "@/types/ProductDetail";

type ProductBoxOptionPickerProps = {
  options: ProductBoxOption[];
  selectedQty: number;
  onSelect: (qtyPerBox: number) => void;
};

export function ProductBoxOptionPicker({
  options,
  selectedQty,
  onSelect,
}: ProductBoxOptionPickerProps) {
  if (options.length <= 1) return null;

  return (
    <div className="mt-4">
      <p className="text-sm font-medium text-eyoliz-black">
        Pack size — <span className="font-normal text-eyoliz-black/60">{selectedQty}</span>
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option.qtyPerBox}
            type="button"
            disabled={!option.inStock}
            onClick={() => onSelect(option.qtyPerBox)}
            className={cn(
              "flex size-12 items-center justify-center rounded-full border-2 text-sm font-semibold transition-all duration-300 sm:size-14 sm:text-base",
              !option.inStock && "cursor-not-allowed opacity-40 line-through",
              selectedQty === option.qtyPerBox && option.inStock
                ? "border-eyoliz-gold bg-eyoliz-champagne/70 text-eyoliz-black shadow-[0_4px_16px_rgba(20,184,166,0.25)]"
                : option.inStock
                  ? "border-eyoliz-beige bg-eyoliz-white text-eyoliz-black hover:border-eyoliz-gold/50"
                  : "border-eyoliz-beige bg-eyoliz-champagne/20 text-eyoliz-black/45",
            )}
          >
            {option.qtyPerBox}
          </button>
        ))}
      </div>
    </div>
  );
}
