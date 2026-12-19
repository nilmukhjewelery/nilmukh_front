"use client";

import { Loader2 } from "lucide-react";
import { notFound, useSearchParams } from "next/navigation";
import { ProductFullImageViewContent } from "@/components/products/ProductFullImageViewContent";
import { useGetProduct } from "@/hooks/useProduct";
import { parseFullImageViewIndex } from "@/lib/productFullImageView";

type ProductFullImageViewPageProps = {
  slug: string;
};

export function ProductFullImageViewPage({ slug }: ProductFullImageViewPageProps) {
  const searchParams = useSearchParams();
  const { data: product, isPending, isError } = useGetProduct(slug);

  if (isPending && !product) {
    return (
      <div className="fixed inset-0 z-[200] flex items-center justify-center bg-eyoliz-white">
        <Loader2 className="size-8 animate-spin text-eyoliz-gold-dark" />
      </div>
    );
  }

  if (isError || !product || product.images.length === 0) {
    notFound();
  }

  const initialIndex = parseFullImageViewIndex(
    searchParams?.get("i"),
    product.images.length - 1,
  );

  return (
    <ProductFullImageViewContent product={product} initialIndex={initialIndex} />
  );
}
