"use client";

import Image from "next/image";
import Link from "next/link";
import {
  NilmukhArrowRightIcon as ArrowRight,
  NilmukhGridIcon as LayoutGrid,
  NilmukhGemIcon as Sparkles,
} from "@/components/shared/NilmukhIcons";
import { useGetProductCategories } from "@/hooks/useProductCategory";
import { getCategoryPrimaryImage } from "@/lib/categoryImage";

export function ProductCategorySection() {
  const { data: collections = [], isLoading } = useGetProductCategories();
  const visibleCollections = collections.slice(0, 5);

  if (!isLoading && visibleCollections.length === 0) {
    return null;
  }

  return (
    <section className="site-section bg-white" aria-labelledby="category-discovery-heading">
      <div className="site-container">
        {/* Section Header */}
        <div className="mb-5 text-center sm:mb-6">
          {/* <p className="site-eyebrow">
            Curated Collections
          </p> */}
          <h2
            id="category-discovery-heading"
            className="site-heading"
          >
            {/* Find Your Favourite */}
            Shop by Category
          </h2>
        </div>

        {/* Collection Grid: 2 cards per row on mobile (5 categories + 6th Show All card), 3 on tablet, 6 on desktop */}
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6 lg:gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex flex-col items-center">
                <div className="aspect-square w-full animate-pulse rounded-xl bg-neutral-100" />
                <div className="mt-2 h-3.5 w-20 animate-pulse rounded bg-neutral-100" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6 lg:gap-4">
            {visibleCollections.map((collection) => {
              const imageSrc = getCategoryPrimaryImage(collection);
              const href = `/shop?category=${encodeURIComponent(collection.slug || collection.id)}`;

              return (
                <Link
                  key={collection.id}
                  href={href}
                  className="group flex flex-col items-center text-center"
                >
                  <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-[#EFE9DF] bg-[#FAF9F6] transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-[#8C6830]/50 group-hover:shadow-md">
                    {imageSrc ? (
                      <Image
                        src={imageSrc}
                        alt={collection.name}
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                        unoptimized={imageSrc.startsWith("http")}
                        className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex size-full items-center justify-center text-[#8C6830]/50">
                        <Sparkles className="size-6" strokeWidth={1.5} />
                      </div>
                    )}
                  </div>
                  <span className="mt-2 line-clamp-1 text-xs font-medium tracking-wide text-[#161616] transition-colors group-hover:text-[#8C6830] sm:text-[13px]">
                    {collection.name}
                  </span>
                </Link>
              );
            })}

            {/* 6th Card: Show All */}
            <Link
              href="/shop"
              className="group flex flex-col items-center text-center"
            >
              <div className="relative flex aspect-square w-full flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border border-[#E5DEC9] bg-[#FAF7F2] p-4 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-[#161616] group-hover:bg-[#161616] group-hover:shadow-md">
                <span className="flex size-11 items-center justify-center rounded-full border border-[#8C6830]/25 bg-white text-[#8C6830] transition-colors duration-300 group-hover:border-white/20 group-hover:bg-white/10 group-hover:text-[#D4AF67]">
                  <LayoutGrid className="size-5" strokeWidth={1.6} />
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold tracking-[0.14em] text-[#161616] uppercase transition-colors duration-300 group-hover:text-white">
                  <span>Show All</span>
                  <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                </span>
              </div>
              <span className="mt-2 line-clamp-1 text-xs font-medium tracking-wide text-[#8C6830] transition-colors group-hover:text-[#161616] sm:text-[13px]">
                View All Jewellery
              </span>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
