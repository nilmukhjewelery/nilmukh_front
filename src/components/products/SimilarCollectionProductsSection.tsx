"use client";

import { useEffect, useMemo } from "react";
import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
import { ProductCard } from "@/components/products/ProductCard";
import { HeadingHighlight } from "@/components/shared/HeadingHighlight";
import { useGetCollections } from "@/hooks/useCollections";
import { useGetProductsInfinite } from "@/hooks/useProduct";
import { useInView } from "@/hooks/useInView";
import { cn } from "@/lib/utils";
import { PRODUCT_JEWEL_SHAPE_SM } from "@/components/products/productJewelShape";

const PAGE_LIMIT = 12;

type SimilarCollectionProductsSectionProps = {
  productId: string;
  categoryId?: string | null;
  categoryLabel: string;
  className?: string;
  /** When true (e.g. back-navigation restore), load immediately without waiting for scroll. */
  forceLoad?: boolean;
};

export function SimilarCollectionProductsSection({
  productId,
  categoryId = null,
  categoryLabel,
  className,
  forceLoad = false,
}: SimilarCollectionProductsSectionProps) {
  const { ref, inView } = useInView({
    rootMargin: "120px 0px",
    triggerOnce: true,
  });
  const sectionActive = inView || forceLoad;
  const { ref: loadMoreRef, inView: loadMoreInView } = useInView({
    rootMargin: "200px 0px",
    triggerOnce: false,
  });

  const { data: collections = [], isLoading: collectionsLoading } =
    useGetCollections(undefined, { enabled: sectionActive });

  const matchedCollection = useMemo(() => {
    if (!categoryId && !categoryLabel) return null;
    return (
      collections.find((collection) =>
        collection.categories.some(
          (cat) =>
            (categoryId && cat.id === categoryId)
            || (categoryLabel
              && cat.name.trim().toLowerCase() === categoryLabel.trim().toLowerCase()),
        ),
      ) ?? null
    );
  }, [categoryId, categoryLabel, collections]);

  const canFetch = sectionActive && Boolean(matchedCollection?.id || categoryId);

  const queryParams = useMemo(
    () => ({
      limit: PAGE_LIMIT,
      // Stable order on PDP — shuffle breaks scroll when navigating back.
      sort_by: "created_at" as const,
      ...(matchedCollection?.id
        ? { collection_id: matchedCollection.id }
        : categoryId
          ? { category_id: categoryId }
          : {}),
    }),
    [categoryId, matchedCollection?.id],
  );

  const {
    data,
    isLoading: productsLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useGetProductsInfinite(queryParams, { enabled: canFetch });

  const visibleProducts = useMemo(() => {
    const products = data?.pages.flatMap((page) => page) ?? [];
    return products.filter((product) => product.id !== productId);
  }, [data, productId]);

  useEffect(() => {
    if (!loadMoreInView) return;
    if (!hasNextPage) return;
    if (isFetchingNextPage) return;
    void fetchNextPage();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage, loadMoreInView]);

  const isLoading = collectionsLoading || (canFetch && productsLoading);
  const titleLabel = matchedCollection?.name || categoryLabel || "Collection";

  return (
    <section
      ref={ref}
      className={cn("relative mt-8 scroll-mt-24 sm:mt-10", className)}
    >
      {!sectionActive ? (
        <div className="min-h-[280px]" aria-hidden="true" />
      ) : isLoading ? (
        <div className="flex min-h-[280px] items-center justify-center py-12">
          <NilmukhLoader className="size-7 text-eyoliz-gold-dark"/>
        </div>
      ) : visibleProducts.length > 0 ? (
        <>
          <HeadingHighlight
            align="left"
            eyebrow="More from this collection"
            title={titleLabel}
            highlight="Picks"
            compactOnMobile
            className="mb-4 sm:mb-5"
          />

          <div className="eyoliz-product-grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {visibleProducts.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                index={index}
                layout="grid"
              />
            ))}
          </div>

          {hasNextPage ? (
            <div ref={loadMoreRef} className="flex justify-center pt-5 sm:pt-6">
              <button
                type="button"
                onClick={() => void fetchNextPage()}
                disabled={isFetchingNextPage}
                className={cn(
                  "inline-flex h-10 min-w-[160px] items-center justify-center gap-2 border border-eyoliz-black px-1 text-[11px] font-semibold tracking-[0.14em] text-eyoliz-black uppercase transition-colors hover:bg-eyoliz-black hover:text-eyoliz-white disabled:opacity-60 sm:h-11 sm:px-1 sm:text-xs",
                  PRODUCT_JEWEL_SHAPE_SM,
                )}
              >
                {isFetchingNextPage ? (
                  <>
                    <NilmukhLoader className="size-4"/>
                    Loading…
                  </>
                ) : (
                  "Load more"
                )}
              </button>
            </div>
          ) : (
            <div ref={loadMoreRef} className="h-1" aria-hidden="true" />
          )}
        </>
      ) : null}
    </section>
  );
}
