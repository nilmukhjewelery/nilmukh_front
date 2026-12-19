"use client";

import { ClipboardList } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { ProductSpecification } from "@/types/ProductDetail";
import { cn } from "@/lib/utils";

type ProductSpecificationsModalProps = {
  productName: string;
  specifications: ProductSpecification[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function ProductSpecificationsModal({
  productName,
  specifications,
  open,
  onOpenChange,
}: ProductSpecificationsModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton
        className={cn(
          "gap-0 overflow-hidden border-eyoliz-gold/20 bg-eyoliz-white p-0 sm:max-w-lg",
          "top-[50%] max-h-[min(88vh,560px)] translate-y-[-50%]",
        )}
      >
        <DialogHeader className="border-b border-eyoliz-beige/80 px-4 py-3 pr-11 sm:px-5">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-eyoliz-gold/30 bg-eyoliz-champagne/50">
              <ClipboardList className="size-3.5 text-eyoliz-gold-dark" strokeWidth={1.5} />
            </span>
            <div className="min-w-0">
              <DialogTitle className="font-mono text-base leading-snug text-eyoliz-black sm:text-lg">
                Specifications
              </DialogTitle>
              <DialogDescription className="mt-0.5 line-clamp-1 text-[11px] text-eyoliz-black/55 sm:text-xs">
                {productName}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="eyoliz-scrollbar-hide max-h-[min(calc(88vh-5.5rem),480px)] overflow-y-auto px-4 py-3 sm:px-5">
          {specifications.length > 0 ? (
            <dl className="overflow-hidden rounded-lg border border-eyoliz-beige/80 bg-eyoliz-ivory/30">
              {specifications.map((spec, index) => (
                <div
                  key={spec.label}
                  className={cn(
                    "grid grid-cols-[minmax(0,42%)_1fr] items-start gap-2 px-3 py-2.5 sm:gap-4 sm:px-4 sm:py-3",
                    index !== specifications.length - 1 && "border-b border-eyoliz-beige/70",
                  )}
                >
                  <dt className="text-xs leading-snug text-eyoliz-black/55 sm:text-sm">
                    {spec.label}
                  </dt>
                  <dd className="text-right text-xs font-medium leading-snug text-eyoliz-black sm:text-sm">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="py-4 text-center text-sm text-eyoliz-black/45">
              No specifications available for this product.
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
