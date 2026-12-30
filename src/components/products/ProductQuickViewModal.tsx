"use client";

import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { ProductGallery } from "@/components/products/ProductGallery";
import { ProductDetailPanel } from "@/components/products/ProductDetailPanel";
import type { ProductDetail } from "@/types/ProductDetail";
import { cn } from "@/lib/utils";

type ProductQuickViewModalProps = {
  product: ProductDetail;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isLoading?: boolean;
};

export function ProductQuickViewModal({
  product,
  open,
  onOpenChange,
  isLoading = false,
}: ProductQuickViewModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton
        className={cn(
          "gap-0 overflow-hidden border-eyoliz-gold/20 bg-eyoliz-white p-0 sm:max-w-4xl",
          "top-[50%] max-h-[min(92vh,720px)] translate-y-[-50%]",
        )}
      >
        <DialogTitle className="sr-only">{product.name} — Quick View</DialogTitle>

        <div className="relative grid max-h-[min(92vh,720px)] grid-cols-1 overflow-hidden md:grid-cols-2">
          {isLoading ? (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-eyoliz-white/70 backdrop-blur-[1px]">
              <NilmukhLoader className="size-8 text-eyoliz-gold-dark"/>
            </div>
          ) : null}

          <div className="border-b border-eyoliz-beige/60 bg-eyoliz-ivory/50 p-5 md:border-r md:border-b-0 lg:p-8">
            <ProductGallery product={product} />
          </div>

          <div className="eyoliz-scrollbar-hide flex max-h-[min(92vh,720px)] flex-col overflow-hidden p-5 lg:p-8">
            <ProductDetailPanel
              product={product}
              variant="modal"
              showViewDetailsLink
              onViewDetailsClick={() => onOpenChange(false)}
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
