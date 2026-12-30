"use client";

import { useMemo, useRef } from "react";
import {
  NilmukhChevronRightIcon as ChevronRight,
} from "@/components/shared/NilmukhIcons";
import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
import { ChevronLeft } from "lucide-react";
import { ProductCard } from "@/components/products/ProductCard";
import { useGetSimilarProducts } from "@/hooks/useProduct";
import type { Product } from "@/types/Product";
import { cn } from "@/lib/utils";

type SimilarProductsSectionProps = {
  slug?: string;
  categoryLabel: string;
  products?: Product[];
  className?: string;
  excludeProductIds?: string[];
};

export function SimilarProductsSection({
  slug,
  categoryLabel,
  products: productsProp,
  className,
  excludeProductIds = [],
}: SimilarProductsSectionProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const shouldFetch = !productsProp && !!slug;
  const { data: fetchedProducts = [], isLoading } = useGetSimilarProducts(
    slug ?? "",
    10,
    { enabled: shouldFetch },
  );

  const products = productsProp ?? fetchedProducts;

  const visibleProducts = useMemo(() => {
    if (excludeProductIds.length === 0) return products;
    const excluded = new Set(excludeProductIds);
    return products.filter((product) => !excluded.has(product.id));
  }, [excludeProductIds, products]);

  const scroll = (direction: "left" | "right") => {
    const el = scrollRef.current;
    const track = trackRef.current;
    if (!el || !track) return;

    const card = track.querySelector("article");
    const gap =
      Number.parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) ||
      4;
    const cardWidth = card?.clientWidth ?? 150;
    const isMobile = window.matchMedia("(max-width: 639px)").matches;
    const amount = (cardWidth + gap) * (isMobile ? 2 : 1);

    el.scrollBy({
      left: direction === "left" ? -amount : amount,
      behavior: "smooth",
    });
  };

  if (shouldFetch && isLoading) {
    return (
      <section className={cn("relative mt-6 sm:mt-8", className)}>
        <div className="flex items-center justify-center py-12">
          <NilmukhLoader className="size-7 text-eyoliz-gold-dark"/>
        </div>
      </section>
    );
  }

  if (visibleProducts.length === 0) return null;

  return (
    <section className={cn("relative mt-6 sm:mt-8", className)}>
      <div className="mb-4 flex items-end justify-between gap-3 sm:mb-5">
        <div className="min-w-0">
          <p className="text-[10px] font-medium tracking-[0.16em] text-eyoliz-gold-dark uppercase sm:text-[11px]">
            You may also like
          </p>
          <h2 className="site-heading mt-1">
            Similar in {categoryLabel}
          </h2>
        </div>

        {visibleProducts.length > 2 ? (
          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={() => scroll("left")}
              aria-label="Scroll similar products left"
              className="flex size-8 items-center justify-center rounded-full border border-eyoliz-gold/35 bg-eyoliz-white text-eyoliz-black shadow-sm transition-all duration-300 hover:border-eyoliz-gold hover:bg-eyoliz-champagne hover:text-eyoliz-gold-dark sm:size-9"
            >
              <ChevronLeft className="size-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => scroll("right")}
              aria-label="Scroll similar products right"
              className="flex size-8 items-center justify-center rounded-full border border-eyoliz-gold/35 bg-eyoliz-white text-eyoliz-black shadow-sm transition-all duration-300 hover:border-eyoliz-gold hover:bg-eyoliz-champagne hover:text-eyoliz-gold-dark sm:size-9"
            >
              <ChevronRight className="size-4" strokeWidth={1.5} />
            </button>
          </div>
        ) : null}
      </div>

      <div className="relative overflow-hidden">
        <div
          ref={scrollRef}
          className="overflow-x-auto overscroll-x-contain eyoliz-scrollbar-hide [-webkit-overflow-scrolling:touch]"
        >
          <div
            ref={trackRef}
            className="flex w-max touch-manipulation gap-2.5 sm:gap-3 lg:gap-3.5 pb-0"
          >
            {visibleProducts.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                index={index}
                layout="carousel"
                flat
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
