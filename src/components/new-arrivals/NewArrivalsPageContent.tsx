"use client";

import Link from "next/link";
import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { PageImageHero } from "@/components/shared/PageImageHero";
import { ProductCard } from "@/components/products/ProductCard";
import {
  NEW_ARRIVAL_FILTERS,
  type NewArrivalFilter,
} from "@/data/newArrivalsPage";
import { getNewArrivalsHero } from "@/data/pageHeroImages";
import { useGetNewArrivalProducts } from "@/hooks/useProduct";
import {
  clearPreservedListScroll,
  clearPreservedPdpScroll,
  peekPreservedListScroll,
} from "@/lib/productShuffleSeed";
import { cn } from "@/lib/utils";
import { PRODUCT_JEWEL_SHAPE_SM } from "@/components/products/productJewelShape";
import { JewelFilterButton } from "@/components/shared/JewelFilterButton";

function parseFilter(value: string | null): NewArrivalFilter {
  if (value && NEW_ARRIVAL_FILTERS.includes(value as NewArrivalFilter)) {
    return value as NewArrivalFilter;
  }
  return "All";
}

export function NewArrivalsPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const hero = getNewArrivalsHero();

  const activeFilter = parseFilter(searchParams?.get("filter") ?? null);
  const pagePath = `${pathname}${searchParams?.toString() ? `?${searchParams}` : ""}`;

  const {
    data: products = [],
    isLoading,
    isError,
  } = useGetNewArrivalProducts(activeFilter);

  const scrollRestoredRef = useRef(false);
  const pendingScrollRef = useRef<{ y: number; productId?: string } | null>(null);
  const [maskUntilRestored, setMaskUntilRestored] = useState(false);

  const setActiveFilter = (filter: NewArrivalFilter) => {
    const href =
      filter === "All" ? "/new-arrivals" : `/new-arrivals?filter=${encodeURIComponent(filter)}`;
    router.replace(href, { scroll: false });
  };

  // Back from PDP → same product spot (no reshuffle), like shop.
  useLayoutEffect(() => {
    const pending = peekPreservedListScroll(pagePath);
    if (!pending) {
      pendingScrollRef.current = null;
      setMaskUntilRestored(false);
      return;
    }

    scrollRestoredRef.current = false;
    pendingScrollRef.current = pending;
    setMaskUntilRestored(true);
    const prev = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    return () => {
      window.history.scrollRestoration = prev;
    };
  }, [pagePath]);

  useEffect(() => {
    if (scrollRestoredRef.current) return;

    const pending =
      pendingScrollRef.current ?? peekPreservedListScroll(pagePath);
    if (!pending) return;
    pendingScrollRef.current = pending;

    if (isLoading || products.length === 0) return;

    const finish = (el?: HTMLElement | null) => {
      scrollRestoredRef.current = true;
      clearPreservedListScroll();
      clearPreservedPdpScroll();
      const apply = () => {
        if (el) {
          el.scrollIntoView({
            block: "center",
            inline: "nearest",
            behavior: "auto",
          });
        } else {
          window.scrollTo({ top: pending.y, left: 0, behavior: "auto" });
        }
        setMaskUntilRestored(false);
      };
      requestAnimationFrame(() => {
        requestAnimationFrame(apply);
      });
    };

    if (pending.productId) {
      const el = document.querySelector(
        `[data-pdp-product-id="${pending.productId}"]`,
      );
      if (el instanceof HTMLElement) {
        finish(el);
        return;
      }
    }

    finish(null);
  }, [pagePath, isLoading, products.length]);

  return (
    <>
      {maskUntilRestored ? (
        <div className="fixed inset-0 z-[180] bg-eyoliz-ivory" aria-hidden />
      ) : null}

      {/* <PageImageHero
        images={hero.images}
        alt={hero.alt}
        ariaLabel={hero.ariaLabel}
      /> */}

      <div className="relative min-h-[60vh] overflow-hidden bg-eyoliz-ivory py-4 sm:py-6 lg:py-6">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_15%_0%,rgba(140,104,48,0.14)_0%,transparent_55%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_90%_90%,rgba(140,104,48,0.08)_0%,transparent_45%)]" />

        <div className="relative mx-auto max-w-[1440px] px-1 lg:px-2">
          {/* <nav
            aria-label="Breadcrumb"
            className="mb-2 flex flex-wrap items-center gap-1 text-[11px] sm:mb-6 sm:gap-2 sm:text-sm"
          >
            <Link 
prefetch={false} 
              href="/"
              className="text-eyoliz-black/45 transition-colors hover:text-eyoliz-gold-dark"
            >
              Home
            </Link>
            <ChevronRight
              className="size-3 shrink-0 text-eyoliz-black/25"
              strokeWidth={1.5}
            />
            <span className="font-medium text-eyoliz-black/75">New Arrivals</span>
          </nav>

          <div
            className="mb-2 flex gap-2 overflow-x-auto pb-2 eyoliz-scrollbar-hide sm:mb-6"
            role="tablist"
            aria-label="Filter new arrivals by category"
          >
            {NEW_ARRIVAL_FILTERS.map((filter) => {
              const isActive = activeFilter === filter;
              return (
                <JewelFilterButton
                  key={filter}
                  label={filter}
                  active={isActive}
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(filter)}
                />
              );
            })}
          </div> */}

          {isLoading ? (
            <div className="flex justify-center py-6 sm:py-20">
              <NilmukhLoader className="size-8 text-eyoliz-gold-dark"/>
            </div>
          ) : isError ? (
            <div className="rounded-2xl border border-eyoliz-beige/80 bg-eyoliz-white px-6 py-6 text-center shadow-sm sm:px-8 sm:py-6">
              <p className="font-mono text-lg text-eyoliz-black sm:text-xl">
                Unable to load products
              </p>
              <p className="mt-2 text-sm text-eyoliz-black/50">
                Please refresh the page or try again in a moment.
              </p>
            </div>
          ) : products.length > 0 ? (
            <div className="eyoliz-product-grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-4">
              {products.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  index={index}
                  layout="grid"
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-eyoliz-beige/80 bg-eyoliz-white px-6 py-6 text-center shadow-sm sm:px-8 sm:py-6">
              <p className="font-mono text-lg text-eyoliz-black sm:text-xl">
                No new arrivals in this category
              </p>
              <p className="mt-2 text-sm text-eyoliz-black/50">
                Try another filter or browse our full collection.
              </p>
              <button
                type="button"
                onClick={() => setActiveFilter("All")}
                className={cn(
                  "mt-6 inline-flex h-10 items-center bg-eyoliz-black px-6 text-xs font-semibold tracking-[0.14em] text-eyoliz-white uppercase transition-colors hover:bg-eyoliz-charcoal",
                  PRODUCT_JEWEL_SHAPE_SM,
                )}
              >
                View all new arrivals
              </button>
            </div>
          )}

          {/* <div className="mt-10 flex flex-wrap items-center justify-center gap-3 border-t border-eyoliz-gold/20 pt-8 sm:mt-12 sm:gap-4 sm:pt-10">
            <Link 
prefetch={false} 
              href="/women"
              className={cn(
                "inline-flex h-9 items-center border border-eyoliz-gold/40 px-5 text-[10px] font-semibold tracking-[0.12em] text-eyoliz-black uppercase transition-all hover:bg-eyoliz-champagne sm:h-10 sm:px-6 sm:text-xs sm:tracking-[0.14em]",
                PRODUCT_JEWEL_SHAPE_SM,
              )}
            >
              Shop Women
            </Link>
            <Link 
prefetch={false} 
              href="/men"
              className={cn(
                "inline-flex h-9 items-center border border-eyoliz-gold/40 px-5 text-[10px] font-semibold tracking-[0.12em] text-eyoliz-black uppercase transition-all hover:bg-eyoliz-champagne sm:h-10 sm:px-6 sm:text-xs sm:tracking-[0.14em]",
                PRODUCT_JEWEL_SHAPE_SM,
              )}
            >
              Shop Men
            </Link>
            <Link 
prefetch={false} 
              href="/"
              className={cn(
                "inline-flex h-9 items-center bg-eyoliz-black px-5 text-[10px] font-semibold tracking-[0.12em] text-eyoliz-white uppercase transition-colors hover:bg-eyoliz-charcoal sm:h-10 sm:px-6 sm:text-xs sm:tracking-[0.14em]",
                PRODUCT_JEWEL_SHAPE_SM,
              )}
            >
              Back to Home
            </Link>
          </div> */}
        </div>
      </div>
    </>
  );
}
