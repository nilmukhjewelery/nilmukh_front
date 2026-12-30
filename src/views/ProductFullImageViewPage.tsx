"use client";

import { notFound, useSearchParams } from "next/navigation";
import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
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
        <NilmukhLoader className="size-8 text-eyoliz-gold-dark"/>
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
