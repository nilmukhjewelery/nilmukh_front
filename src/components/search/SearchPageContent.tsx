"use client";

import Link from "next/link";
import {
  NilmukhSearchIcon as Search,
  NilmukhCloseIcon as X,
} from "@/components/shared/NilmukhIcons";
import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/products/ProductCard";
import { useGetProductsInfinite } from "@/hooks/useProduct";
import { useHeaderScroll } from "@/hooks/useHeaderScroll";
import { useInView } from "@/hooks/useInView";
import { buildSearchUrl } from "@/lib/searchRoutes";
import { trackSearch } from "@/lib/analytics";
import {
  clearPreservedListScroll,
  clearPreservedPdpScroll,
  peekPreservedListScroll,
} from "@/lib/productShuffleSeed";
import { cn } from "@/lib/utils";

const PAGE_LIMIT = 24;

export function SearchPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryFromUrl = (searchParams.get("q") ?? "").trim();
  const pagePath = `${pathname}${searchParams?.toString() ? `?${searchParams}` : ""}`;
  const [inputValue, setInputValue] = useState(queryFromUrl);
  const inputRef = useRef<HTMLInputElement>(null);
  const stickyBarRef = useRef<HTMLDivElement>(null);
  const [isStuck, setIsStuck] = useState(false);
  const { stickyTop } = useHeaderScroll();

  const scrollRestoredRef = useRef(false);
  const pendingScrollRef = useRef<{ y: number; productId?: string } | null>(null);
  const [maskUntilRestored, setMaskUntilRestored] = useState(false);

  useEffect(() => {
    const checkStuck = () => {
      const bar = stickyBarRef.current;
      if (!bar) return;
      setIsStuck(bar.getBoundingClientRect().top <= stickyTop + 0.5);
    };

    checkStuck();
    window.addEventListener("scroll", checkStuck, { passive: true });
    window.addEventListener("resize", checkStuck);
    return () => {
      window.removeEventListener("scroll", checkStuck);
      window.removeEventListener("resize", checkStuck);
    };
  }, [stickyTop]);

  useEffect(() => {
    setInputValue(queryFromUrl);
  }, [queryFromUrl]);

  useEffect(() => {
    if (queryFromUrl.length < 2) return;
    trackSearch(queryFromUrl);
  }, [queryFromUrl]);

  const {
    data,
    isLoading,
    isFetching,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useGetProductsInfinite(
    { search: queryFromUrl, limit: PAGE_LIMIT },
    { enabled: queryFromUrl.length > 0 },
  );

  const products = useMemo(
    () => data?.pages.flatMap((page) => page) ?? [],
    [data],
  );

  const { ref: loadMoreRef, inView: loadMoreInView } = useInView({
    rootMargin: "240px 0px",
    triggerOnce: false,
  });

  // Back from PDP → same results order + clicked product (like shop).
  useLayoutEffect(() => {
    if (!queryFromUrl) {
      pendingScrollRef.current = null;
      setMaskUntilRestored(false);
      return;
    }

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
  }, [pagePath, queryFromUrl]);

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
      if (hasNextPage && !isFetchingNextPage) {
        void fetchNextPage();
        return;
      }
      if (isFetchingNextPage) return;
      finish(null);
      return;
    }

    if (
      hasNextPage
      && !isFetchingNextPage
      && document.documentElement.scrollHeight < pending.y + window.innerHeight
    ) {
      void fetchNextPage();
      return;
    }
    if (isFetchingNextPage) return;
    finish(null);
  }, [
    pagePath,
    isLoading,
    products.length,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  ]);

  // Viewport end → load next page (no Load more button).
  useEffect(() => {
    if (maskUntilRestored) return;
    if (!loadMoreInView) return;
    if (!hasNextPage || isFetchingNextPage) return;
    void fetchNextPage();
  }, [
    maskUntilRestored,
    loadMoreInView,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  ]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const next = inputValue.trim();
    router.push(buildSearchUrl(next));
  };

  const handleClear = () => {
    setInputValue("");
    inputRef.current?.focus();
  };

  const showEmptyQuery = !queryFromUrl;
  const showLoading = queryFromUrl && isLoading;
  const showResults = queryFromUrl && !isLoading && products.length > 0;
  const showNoResults = queryFromUrl && !isLoading && !isFetching && products.length === 0;

  return (
    <div className="min-h-[60vh] bg-eyoliz-ivory pb-10">
      {maskUntilRestored ? (
        <div className="fixed inset-0 z-[180] bg-eyoliz-ivory" aria-hidden />
      ) : null}
      <div
        ref={stickyBarRef}
        style={{ top: stickyTop }}
        className={cn(
          "sticky z-40 border-b border-eyoliz-beige/80 bg-eyoliz-white transition-[top,box-shadow,padding] duration-300 ease-in-out",
          isStuck
            ? "shadow-[0_4px_20px_rgba(17,17,17,0.08)]"
            : "shadow-[0_4px_20px_rgba(17,17,17,0.06)]",
        )}
      >
        <div
          className={cn(
            "mx-auto max-w-[1440px] px-1 sm:px-2 lg:px-2",
            isStuck || queryFromUrl ? "py-2" : "py-2 lg:py-3 lg:sm:py-4",
          )}
        >
          {!queryFromUrl ? (
            <nav
              aria-label="Breadcrumb"
              className="mb-3 hidden flex-wrap items-center gap-1 text-[11px] lg:flex lg:text-xs"
            >
              <Link 
prefetch={false} 
                href="/"
                className="text-eyoliz-black/45 transition-colors hover:text-eyoliz-gold-dark"
              >
                Home
              </Link>
              <ChevronRight className="size-3 shrink-0 text-eyoliz-black/25" strokeWidth={1.5} />
              <span className="font-medium text-eyoliz-black/75">Search</span>
            </nav>
          ) : null}

          <form onSubmit={handleSubmit} className="relative flex gap-2">
            <div className="relative min-w-0 flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-eyoliz-gold-dark sm:left-5 sm:size-5"
                strokeWidth={1.5}
              />
              <input
                ref={inputRef}
                type="search"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Search for Products, Brands and More"
                className={cn(
                  "w-full rounded-xl border border-eyoliz-gold/35 bg-eyoliz-ivory/50 pr-10 pl-11 text-sm text-eyoliz-black outline-none transition-all placeholder:text-eyoliz-black/40 focus:border-eyoliz-gold focus:bg-eyoliz-white focus:shadow-[0_0_0_4px_rgba(140,104,48,0.14)] sm:pl-14 [&::-webkit-search-cancel-button]:hidden",
                  isStuck || queryFromUrl
                    ? "h-9 rounded-lg text-sm sm:h-10"
                    : "h-11 sm:h-12 sm:rounded-2xl sm:text-base",
                )}
              />
              {inputValue ? (
                <button
                  type="button"
                  onClick={handleClear}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-3 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-eyoliz-black/45 transition-colors hover:bg-eyoliz-champagne hover:text-eyoliz-black"
                >
                  <X className="size-3.5" strokeWidth={1.5} />
                </button>
              ) : null}
            </div>
            <button
              type="submit"
              className={cn(
                "inline-flex shrink-0 items-center justify-center rounded-xl bg-eyoliz-black text-xs font-semibold tracking-[0.12em] text-eyoliz-white uppercase transition-all hover:bg-eyoliz-charcoal",
                isStuck || queryFromUrl
                  ? "h-9 rounded-lg px-4 text-[11px] sm:h-10 sm:px-6"
                  : "h-11 px-5 sm:h-12 sm:rounded-2xl sm:px-8 sm:text-sm",
              )}
            >
              Search
            </button>
          </form>
        </div>
      </div>

      <div className="relative mx-auto max-w-[1440px] px-1 pt-4 sm:px-2 sm:pt-5 lg:px-2">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,rgba(140,104,48,0.1)_0%,transparent_55%)]" />

        <div className="relative">
          {showEmptyQuery ? (
            <>
              <nav
                aria-label="Breadcrumb"
                className="mb-4 flex flex-wrap items-center gap-1 text-[11px] lg:hidden"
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
                <span className="font-medium text-eyoliz-black/75">Search</span>
              </nav>
              <div className="py-12 text-center sm:py-20">
              <Search className="mx-auto size-10 text-eyoliz-gold-dark/70" strokeWidth={1.25} />
              <h1 className="mt-4 font-serif text-2xl text-eyoliz-black sm:text-3xl">
                Search our collection
              </h1>
              <p className="mx-auto mt-2 max-w-md text-sm text-eyoliz-black/55">
                Type a product name, category, or keyword above and press Search to browse
                matching jewellery.
              </p>
            </div>
            </>
          ) : null}

          {showLoading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <NilmukhLoader className="size-8 text-eyoliz-gold-dark"/>
              <p className="mt-3 text-sm text-eyoliz-black/50">Searching products…</p>
            </div>
          ) : null}

          {isError ? (
            <div className="py-16 text-center">
              <p className="font-serif text-xl text-eyoliz-black">Search unavailable</p>
              <p className="mt-2 text-sm text-eyoliz-black/50">
                Unable to load products right now. Please try again.
              </p>
            </div>
          ) : null}

          {showNoResults && !isError ? (
            <div className="py-16 text-center sm:py-20">
              <p className="font-serif text-2xl text-eyoliz-black">No results found</p>
              <p className="mx-auto mt-2 max-w-md text-sm text-eyoliz-black/55">
                No products match &ldquo;{queryFromUrl}&rdquo;. Try a different keyword or
                check the spelling.
              </p>
            </div>
          ) : null}

          {showResults ? (
            <div className="space-y-4 sm:space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-2 border-b border-eyoliz-beige/70 pb-3">
                <div>
                  <p className="text-[10px] font-medium tracking-[0.16em] text-eyoliz-gold-dark uppercase sm:text-[11px]">
                    Search results
                  </p>
                  <h1 className="mt-1 font-serif text-xl text-eyoliz-black sm:text-2xl">
                    Showing results for &ldquo;{queryFromUrl}&rdquo;
                  </h1>
                </div>
                <p className="text-xs text-eyoliz-black/50 sm:text-sm">
                  {products.length}
                  {hasNextPage ? "+" : ""}{" "}
                  {products.length === 1 ? "product" : "products"}
                  {isFetching && !isLoading ? " · updating…" : ""}
                </p>
              </div>

              <div className="eyoliz-product-grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-4">
                {products.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    index={index}
                    layout="grid"
                  />
                ))}
              </div>

              {hasNextPage ? (
                <div
                  ref={loadMoreRef}
                  className="flex h-12 items-center justify-center pt-4"
                  aria-hidden
                >
                  {isFetchingNextPage ? (
                    <NilmukhLoader className="size-5 text-eyoliz-gold-dark"/>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
