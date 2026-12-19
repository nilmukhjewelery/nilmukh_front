"use client";

import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { useRef } from "react";
import { ProductCard } from "@/components/products/ProductCard";
import type { Product } from "@/types/Product";
import { cn } from "@/lib/utils";

type ProductCollectionSectionProps = {
  eyebrow: string;
  title: string;
  subtitle?: string;
  products: Product[];
  className?: string;
  isLoading?: boolean;
  viewAllHref?: string;
  viewAllLabel?: string;
  layoutMode?: "grid" | "carousel";
};

export function ProductCollectionSection({
  eyebrow,
  title,
  subtitle,
  products,
  className,
  isLoading = false,
  viewAllHref,
  viewAllLabel = "View All",
  layoutMode = "grid",
}: ProductCollectionSectionProps) {
  const carouselRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (!carouselRef.current) return;
    const offset = carouselRef.current.clientWidth * 0.75;
    carouselRef.current.scrollBy({
      left: direction === "left" ? -offset : offset,
      behavior: "smooth",
    });
  };

  return (
    <section className={cn("bg-white py-6 sm:py-8", className)}>
      <div className="mx-auto px-3 sm:px-4 lg:px-6">
        {/* Section Header */}
        <div className="mb-2.5 flex flex-col items-center justify-between gap-2 text-center sm:mb-3.5 sm:flex-row sm:text-left">
          <div>
            <p className="text-[9.5px] font-semibold tracking-[0.2em] text-[#8C6830] uppercase">
              {eyebrow}
            </p>
            <h2 className="mt-0.5 font-serif text-xl sm:text-2xl font-light tracking-tight text-[#161616]">
              {title}
            </h2>
            {subtitle ? (
              <p className="mt-0.5 text-[11px] text-[#78726A]">
                {subtitle}
              </p>
            ) : null}
          </div>

          <div className="flex items-center gap-3">
            {layoutMode === "carousel" && (
              <div className="hidden sm:flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => scroll("left")}
                  aria-label="Scroll left"
                  className="flex size-7.5 items-center justify-center rounded-full border border-[#EFE9DF] bg-white text-[#161616] hover:border-[#8C6830] transition-colors"
                >
                  <ChevronLeft className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => scroll("right")}
                  aria-label="Scroll right"
                  className="flex size-7.5 items-center justify-center rounded-full border border-[#EFE9DF] bg-white text-[#161616] hover:border-[#8C6830] transition-colors"
                >
                  <ChevronRight className="size-3.5" />
                </button>
              </div>
            )}

            {viewAllHref ? (
              <Link
                prefetch={false}
                href={viewAllHref}
                className="group inline-flex items-center gap-1 text-[11px] font-semibold tracking-[0.12em] text-[#161616] uppercase hover:text-[#8C6830] transition-colors"
              >
                <span>{viewAllLabel}</span>
                <ArrowRight className="size-3 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            ) : null}
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="size-6 animate-spin text-[#8C6830]" />
          </div>
        ) : products.length > 0 ? (
          layoutMode === "carousel" ? (
            <div
              ref={carouselRef}
              className="flex gap-1.5 sm:gap-2 overflow-x-auto pb-2 pt-0.5 eyoliz-scrollbar-hide [-webkit-overflow-scrolling:touch]"
            >
              {products.map((product, index) => (
                <div key={product.id} className="shrink-0 snap-start">
                  <ProductCard product={product} index={index} layout="carousel" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-2 sm:gap-2 lg:grid-cols-4">
              {products.slice(0, 8).map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  index={index}
                  layout="grid"
                />
              ))}
            </div>
          )
        ) : (
          <p className="py-6 text-center text-xs text-[#78726A]">
            Discover fresh pieces arriving soon.
          </p>
        )}
      </div>
    </section>
  );
}
