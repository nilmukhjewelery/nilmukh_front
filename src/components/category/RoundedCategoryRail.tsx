"use client";

import Image from "next/image";
import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { LayoutGrid } from "lucide-react";
import { getCategoryPrimaryImage } from "@/lib/categoryImage";
import type { EcommerceProductCategory } from "@/types/ProductCategory";
import { cn } from "@/lib/utils";

type CategoryTileProps = {
  label: string;
  imageSrc?: string;
  icon?: ReactNode;
  active: boolean;
  href?: string;
  onClick?: () => void;
  large?: boolean;
};

function CategoryTile({
  label,
  imageSrc,
  icon,
  active,
  href,
  onClick,
  large = false,
}: CategoryTileProps) {
  const inner = large ? (
    <>
      <span
        className={cn(
          "relative mx-auto aspect-square w-full overflow-hidden rounded-xl bg-white",
          active
            ? "ring-2 ring-eyoliz-gold-dark shadow-[0_6px_18px_rgba(22,22,22,0.2)]"
            : "ring-1 ring-[var(--eyoliz-grid-border)] group-hover:ring-eyoliz-gold/45",
        )}
      >
        {imageSrc ? (
          <Image
            src={imageSrc}
            alt={label}
            width={480}
            height={480}
            className="size-full object-cover object-center transition-transform duration-400 group-hover:scale-105"
            loading="lazy"
            unoptimized={imageSrc.startsWith("http")}
          />
        ) : (
          <span
            className={cn(
              "flex size-full items-center justify-center",
              active
                ? "bg-eyoliz-champagne text-eyoliz-gold-dark"
                : "bg-[#FAF7F2] text-eyoliz-gold-dark/70",
            )}
          >
            <span className="scale-110">{icon}</span>
          </span>
        )}
      </span>
      <span
        className={cn(
          "mt-1.5 line-clamp-2 w-full px-0.5 text-center text-[10px] leading-tight tracking-[0.04em] uppercase sm:text-[11px]",
          active
            ? "font-semibold text-eyoliz-gold-dark"
            : "font-medium text-eyoliz-black/55 group-hover:text-eyoliz-black/80",
        )}
      >
        {label}
      </span>
    </>
  ) : (
    <>
      <span
        className={cn(
          "relative flex size-12 items-center justify-center overflow-hidden rounded-full bg-white sm:size-[3.25rem]",
          active
            ? "ring-2 ring-eyoliz-gold-dark ring-offset-1 ring-offset-white shadow-[0_4px_12px_rgba(22,22,22,0.18)]"
            : "ring-1 ring-[var(--eyoliz-grid-border)] group-hover:ring-eyoliz-gold/55",
        )}
      >
        {imageSrc ? (
          <Image
            src={imageSrc}
            alt={label}
            width={64}
            height={64}
            className="size-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
            unoptimized={imageSrc.startsWith("http")}
          />
        ) : (
          <span
            className={cn(
              "flex size-full items-center justify-center",
              active
                ? "bg-eyoliz-gold-dark text-white"
                : "bg-[#FAF7F2] text-eyoliz-gold-dark group-hover:bg-eyoliz-champagne",
            )}
          >
            {icon}
          </span>
        )}
      </span>
      <span
        className={cn(
          "mt-1 w-full truncate px-0.5 text-center text-[9px] leading-tight tracking-[0.02em] sm:text-[10px]",
          active
            ? "font-semibold text-eyoliz-gold-dark"
            : "font-medium text-eyoliz-black/55 group-hover:text-eyoliz-black",
        )}
      >
        {label}
      </span>
    </>
  );

  const className = cn(
    "group flex min-w-0 flex-col items-center",
    large ? "w-full" : "w-[3.65rem] shrink-0 sm:w-[4rem]",
  );

  if (href) {
    return (
      <Link
        prefetch={false}
        href={href}
        className={className}
        aria-current={active ? "page" : undefined}
      >
        {inner}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={className}
      aria-pressed={active}
      aria-label={label}
    >
      {inner}
    </button>
  );
}

export type RoundedCategoryRailProps = {
  categories: EcommerceProductCategory[];
  selectedId?: string | null;
  selectedSlug?: string | null;
  allHref?: string;
  getItemHref?: (category: EcommerceProductCategory) => string;
  onSelect?: (categoryId: string | null) => void;
  isLoading?: boolean;
  showAll?: boolean;
  allPosition?: "first" | "last";
  showEdgeFade?: boolean;
  fadeFromClass?: string;
  className?: string;
  large?: boolean;
  wrap?: boolean;
};

export function RoundedCategoryRail({
  categories,
  selectedId = null,
  selectedSlug = null,
  allHref,
  getItemHref,
  onSelect,
  isLoading = false,
  showAll = true,
  allPosition = "first",
  showEdgeFade = false,
  fadeFromClass = "from-white",
  className,
  large = false,
  wrap = false,
}: RoundedCategoryRailProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [fadeLeft, setFadeLeft] = useState(false);
  const [fadeRight, setFadeRight] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setFadeLeft(scrollLeft > 4);
    setFadeRight(scrollLeft + clientWidth < scrollWidth - 4);
  }, []);

  const handleWheel = useCallback((event: WheelEvent) => {
    const el = scrollRef.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    event.preventDefault();
    el.scrollLeft += event.deltaY;
  }, []);

  useEffect(() => {
    if (wrap) return;
    const el = scrollRef.current;
    if (!el) return;
    updateScrollState();
    el.addEventListener("scroll", updateScrollState, { passive: true });
    el.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("resize", updateScrollState);
    return () => {
      el.removeEventListener("scroll", updateScrollState);
      el.removeEventListener("wheel", handleWheel);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [categories, isLoading, handleWheel, updateScrollState, wrap]);

  const isCategoryActive = (category: EcommerceProductCategory) => {
    if (selectedId) return selectedId === category.id;
    if (selectedSlug) return selectedSlug === category.slug;
    return false;
  };

  const isAllActive = !selectedId && !selectedSlug;

  if (isLoading) {
    return (
      <div
        className={cn(
          "flex items-center justify-center",
          large ? "h-[118px] sm:h-[132px]" : "h-[76px] sm:h-[82px]",
          className,
        )}
      >
        <NilmukhLoader className="size-5 text-eyoliz-gold-dark"/>
      </div>
    );
  }

  return (
    <div className={cn("relative min-w-0", className)}>
      {showEdgeFade && !wrap ? (
        <>
          <div
            className={cn(
              "pointer-events-none absolute inset-y-0 left-0 z-10 w-6 bg-linear-to-r to-transparent sm:w-8",
              fadeFromClass,
              fadeLeft ? "opacity-100" : "opacity-0",
            )}
            aria-hidden="true"
          />
          <div
            className={cn(
              "pointer-events-none absolute inset-y-0 right-0 z-10 w-6 bg-linear-to-l to-transparent sm:w-8",
              fadeFromClass,
              fadeRight ? "opacity-100" : "opacity-0",
            )}
            aria-hidden="true"
          />
        </>
      ) : null}
      <div
        ref={scrollRef}
        className={cn(
          wrap
            ? cn(
                "grid w-full justify-items-stretch gap-x-2 gap-y-2.5 sm:gap-x-2.5",
                large
                  ? "grid-cols-5 lg:grid-cols-8 lg:gap-3"
                  : "grid-cols-[repeat(auto-fill,minmax(5rem,1fr))] justify-items-center",
              )
            : cn(
                "flex overflow-x-auto overflow-y-hidden overscroll-x-contain eyoliz-scrollbar-hide [-webkit-overflow-scrolling:touch] [scrollbar-width:none]",
                large ? "gap-2 sm:gap-2.5" : "gap-2 sm:gap-2.5",
                "px-0.5 py-0.5",
              ),
        )}
      >
        {showAll && allPosition === "first" ? (
          <CategoryTile
            label="All"
            icon={
              <LayoutGrid
                className={large ? "size-6 sm:size-7" : "size-4 sm:size-[1.1rem]"}
                strokeWidth={1.5}
              />
            }
            large={large}
            active={isAllActive}
            href={allHref}
            onClick={onSelect ? () => onSelect(null) : undefined}
          />
        ) : null}
        {categories.map((category) => (
          <CategoryTile
            key={category.id}
            label={category.name}
            imageSrc={getCategoryPrimaryImage(category)}
            large={large}
            active={isCategoryActive(category)}
            href={getItemHref?.(category)}
            onClick={onSelect ? () => onSelect(category.id) : undefined}
          />
        ))}
        {showAll && allPosition === "last" ? (
          <CategoryTile
            label="All"
            icon={
              <LayoutGrid
                className={large ? "size-6 sm:size-7" : "size-4 sm:size-[1.1rem]"}
                strokeWidth={1.5}
              />
            }
            large={large}
            active={isAllActive}
            href={allHref}
            onClick={onSelect ? () => onSelect(null) : undefined}
          />
        ) : null}
      </div>
    </div>
  );
}
