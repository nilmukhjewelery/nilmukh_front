"use client";

import Link from "next/link";
import type { EcommerceProductCategory } from "@/types/ProductCategory";
import { cn } from "@/lib/utils";

type SubcategoryNameRailProps = {
  categories: EcommerceProductCategory[];
  selectedSlug: string | null;
  allHref: string;
  getItemHref: (slug: string) => string;
  className?: string;
};

const linkClass = (active: boolean) =>
  cn(
    "text-[10px] font-semibold tracking-[0.08em] uppercase transition-colors sm:text-xs",
    active
      ? "text-eyoliz-black underline decoration-eyoliz-gold decoration-2 underline-offset-[5px]"
      : "text-eyoliz-black/45 hover:text-eyoliz-gold-dark",
  );

export function SubcategoryNameRail({
  categories,
  selectedSlug,
  allHref,
  getItemHref,
  className,
}: SubcategoryNameRailProps) {
  if (categories.length === 0) return null;

  return (
    <div className={cn("border-b border-eyoliz-beige/70 bg-eyoliz-white/95", className)}>
      <div className="mx-auto max-w-[1440px] px-4 py-1.5 sm:px-6 sm:py-2 lg:px-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 sm:gap-x-4 sm:gap-y-2">
          <Link 
prefetch={false}  href={allHref} className={linkClass(!selectedSlug)} aria-current={!selectedSlug ? "page" : undefined}>
            All
          </Link>
          {categories.map((category) => {
            const active = selectedSlug === category.slug;
            return (
              <Link 
prefetch={false} 
                key={category.id}
                href={category.slug ? getItemHref(category.slug) : allHref}
                className={linkClass(active)}
                aria-current={active ? "page" : undefined}
              >
                {category.name}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
