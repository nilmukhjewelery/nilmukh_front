"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { EcommerceProductCategory } from "@/types/ProductCategory";
import { getCategoryPrimaryImage } from "@/lib/categoryImage";
import { cn } from "@/lib/utils";

/** Matches ProductCard shell */
const CARD_SHELL =
  "rounded-tl-2xl rounded-tr-lg rounded-br-2xl rounded-bl-lg";

type CategoryCardProps = {
  category: EcommerceProductCategory;
  href: string;
  className?: string;
};

export function CategoryCard({ category, href, className }: CategoryCardProps) {
  const image = getCategoryPrimaryImage(category);

  return (
    <Link 
prefetch={false} 
      href={href}
      className={cn(
        "group flex min-w-0 flex-col overflow-hidden border border-eyoliz-beige/90 bg-eyoliz-cream",
        CARD_SHELL,
        "shadow-[0_4px_18px_rgba(15,118,110,0.08)] transition-all duration-300",
        "hover:-translate-y-1 hover:border-eyoliz-gold/55 hover:shadow-[0_14px_36px_rgba(15,118,110,0.18)]",
        className,
      )}
    >
      <div className="relative aspect-square overflow-hidden bg-eyoliz-champagne/40 sm:aspect-[4/3]">
        <Image
          src={image}
          alt={category.name}
          fill
          sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 20vw"
          className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-eyoliz-cream/80 via-transparent to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-100" />

        <span className="absolute top-3 right-3 z-10 flex size-8 items-center justify-center rounded-full border border-eyoliz-cream/60 bg-eyoliz-cream/90 text-eyoliz-black opacity-0 shadow-sm backdrop-blur-sm transition-all duration-300 group-hover:opacity-100 sm:size-9">
          <ArrowUpRight className="size-3.5 sm:size-4" strokeWidth={1.5} />
        </span>
      </div>

      <div className="relative flex min-w-0 flex-1 flex-col justify-between gap-1.5 border-t border-eyoliz-beige/80 px-3 py-3 sm:gap-2.5 sm:px-4 sm:py-4 md:px-5 md:py-5">
        <div className="eyoliz-gold-line pointer-events-none absolute top-0 right-5 left-5 h-px opacity-45" />

        <div className="min-w-0">
          <h3 className="line-clamp-2 font-serif text-[13px] leading-snug tracking-wide text-eyoliz-black sm:line-clamp-1 sm:text-base md:text-lg">
            {category.name}
          </h3>
          {category.description ? (
            <p className="mt-1.5 hidden line-clamp-2 text-sm leading-relaxed text-eyoliz-black/50 sm:block">
              {category.description}
            </p>
          ) : null}
        </div>

        <span className="mt-1 inline-flex items-center gap-1.5 text-[10px] font-medium tracking-[0.16em] text-eyoliz-gold-dark uppercase sm:mt-0 sm:text-[11px]">
          Explore
          <span className="h-px w-4 bg-eyoliz-gold/70 transition-all duration-300 group-hover:w-7" />
        </span>
      </div>
    </Link>
  );
}
