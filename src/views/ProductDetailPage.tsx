"use client";

import { useLayoutEffect } from "react";
import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
import { notFound } from "next/navigation";
import { ProductDetailPageView } from "@/components/products/ProductDetailPageView";
import { peekPreservedPdpScroll } from "@/lib/productShuffleSeed";
import { useGetProduct } from "@/hooks/useProduct";

type ProductDetailPageProps = {
  slug: string;
};

export function ProductDetailPage({ slug }: ProductDetailPageProps) {
  const { data: product, isPending, isError } = useGetProduct(slug);

  // Forward nav from shop/list/other PDP: pin to top before paint so the site
  // footer cannot flash while main content is still short / loading.
  useLayoutEffect(() => {
    const pending = peekPreservedPdpScroll(slug);
    const isBackRestore = Boolean(
      pending?.productId || (pending && pending.y > 0),
    );
    if (isBackRestore) return;
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [slug]);

  // Only block on first load — cached PDP (e.g. history back) renders immediately.
  if (isPending && !product) {
    return (
      <>
        <div className="fixed inset-0 z-[180] bg-eyoliz-ivory" aria-hidden />
        <div className="relative z-[181] flex min-h-[100dvh] items-center justify-center bg-eyoliz-ivory">
          <NilmukhLoader className="size-8 text-eyoliz-gold-dark"/>
        </div>
      </>
    );
  }

  if (isError || !product) {
    notFound();
  }

  return (
    <div className="bg-eyoliz-ivory">
      <ProductDetailPageView key={slug} product={product} />
    </div>
  );
}
