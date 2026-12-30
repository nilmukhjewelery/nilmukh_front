"use client";

import Link from "next/link";
import {
  NilmukhChevronLeftIcon as ChevronLeft,
  NilmukhChevronRightIcon as ChevronRight,
} from "@/components/shared/NilmukhIcons";
import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
import { ArrowRight } from "lucide-react";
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
    <section className={cn("site-section bg-white", className)}>
      <div className="site-container">
        {/* Section Header */}
        <div className="mb-6 flex flex-col items-center justify-between gap-3 text-center sm:mb-8 sm:flex-row sm:text-left">
          <div>
            <p className="site-eyebrow">
              {eyebrow}
            </p>
            <h2 className="site-heading mt-1.5">
              {title}
            </h2>
            {subtitle ? (
              <p className="site-subheading mt-1.5">
                {subtitle}
              </p>
            ) : null}
          </div>

          <div className="flex items-center gap-3">
            {layoutMode === "carousel" && (
              <div className="hidden items-center gap-2 sm:flex">
                <button
                  type="button"
                  onClick={() => scroll("left")}
                  aria-label="Scroll left"
                  className="flex size-9 items-center justify-center rounded-full border border-[#EFE9DF] bg-white text-[#161616] transition-colors hover:border-[#8C6830]"
                >
                  <ChevronLeft className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scroll("right")}
                  aria-label="Scroll right"
                  className="flex size-9 items-center justify-center rounded-full border border-[#EFE9DF] bg-white text-[#161616] transition-colors hover:border-[#8C6830]"
                >
                  <ChevronRight className="size-4" />
                </button>
              </div>
            )}

            {viewAllHref ? (
              <Link
                prefetch={false}
                href={viewAllHref}
                className="group inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.12em] text-[#161616] uppercase transition-colors hover:text-[#8C6830]"
              >
                <span>{viewAllLabel}</span>
                <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            ) : null}
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <NilmukhLoader className="size-6 text-[#8C6830]"/>
          </div>
        ) : products.length > 0 ? (
          layoutMode === "carousel" ? (
            <div
              ref={carouselRef}
              className="flex gap-2.5 sm:gap-3 lg:gap-3.5 overflow-x-auto pb-2 pt-0.5 eyoliz-scrollbar-hide [-webkit-overflow-scrolling:touch]"
            >
              {products.map((product, index) => (
                <div key={product.id} className="shrink-0 snap-start">
                  <ProductCard product={product} index={index} layout="carousel" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-4 lg:gap-3.5">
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
          <p className="py-10 text-center text-sm text-[#78726A]">
            Discover fresh pieces arriving soon.
          </p>
        )}
      </div>
    </section>
  );
}
