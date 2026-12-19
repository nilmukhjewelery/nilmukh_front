"use client";

import Image from "next/image";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { useGetProductCategories } from "@/hooks/useProductCategory";
import { getCategoryPrimaryImage } from "@/lib/categoryImage";

export function ProductCategorySection() {
  const { data: collections = [], isLoading } = useGetProductCategories();
  const visibleCollections = collections.slice(0, 7);

  if (!isLoading && visibleCollections.length === 0) {
    return null;
  }

  return (
    <section className="bg-white py-6 sm:py-8" aria-labelledby="category-discovery-heading">
      <div className="mx-auto max-w-[1280px] px-3 sm:px-4 lg:px-6">
        {/* Section Header */}
        <div className="mb-4 text-center sm:mb-5">
          <p className="text-[9.5px] font-semibold tracking-[0.2em] text-[#8C6830] uppercase">
            Curated Collections
          </p>
          <h2
            id="category-discovery-heading"
            className="mt-0.5 font-serif text-xl sm:text-2xl font-light tracking-tight text-[#161616]"
          >
            Find Your Favourite
          </h2>
          <p className="mt-0.5 max-w-lg mx-auto text-[11px] font-normal text-[#78726A]">
            Explore jewellery designed for every style and moment.
          </p>
        </div>

        {/* Collection Strip */}
        {isLoading ? (
          <div className="flex gap-3 overflow-x-auto pb-2 eyoliz-scrollbar-hide sm:grid sm:grid-cols-4 sm:gap-3.5 lg:grid-cols-7">
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="flex w-24 shrink-0 flex-col items-center sm:w-auto">
                <div className="aspect-square w-full animate-pulse rounded-xl bg-neutral-100" />
                <div className="mt-2 h-3 w-16 animate-pulse rounded bg-neutral-100" />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex gap-3 overflow-x-auto pb-2 eyoliz-scrollbar-hide sm:grid sm:grid-cols-4 sm:gap-3.5 lg:grid-cols-7">
            {visibleCollections.map((collection) => {
              const imageSrc = getCategoryPrimaryImage(collection);
              const href = `/shop?category=${encodeURIComponent(collection.slug || collection.id)}`;

              return (
                <Link
                  key={collection.id}
                  href={href}
                  className="group flex w-24 shrink-0 flex-col items-center text-center sm:w-auto"
                >
                  <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-neutral-200/80 bg-[#FAF9F6] transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-[#8C6830]/50 group-hover:shadow-md">
                    {imageSrc ? (
                      <Image
                        src={imageSrc}
                        alt={collection.name}
                        fill
                        sizes="(max-width: 640px) 96px, (max-width: 1024px) 25vw, 14vw"
                        unoptimized={imageSrc.startsWith("http")}
                        className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex size-full items-center justify-center text-[#8C6830]/50">
                        <Sparkles className="size-6" strokeWidth={1.5} />
                      </div>
                    )}
                  </div>
                  <span className="mt-2 line-clamp-1 text-xs font-medium tracking-wide text-[#161616] transition-colors group-hover:text-[#8C6830]">
                    {collection.name}
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
