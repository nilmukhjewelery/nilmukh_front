"use client";

import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
import {
  Fragment,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Columns2, Columns3, Columns4, List } from "lucide-react";
import { ProductCard } from "@/components/products/ProductCard";
import { ShopSidebar } from "@/components/shop/ShopSidebar";
import { useHeaderScroll } from "@/hooks/useHeaderScroll";
import { cn } from "@/lib/utils";
import {
  mapCollectionCategoriesToRailItems,
  mapCollectionsToRailItems,
  useGetCollections,
} from "@/hooks/useCollections";
import { useGetProductsInfinite } from "@/hooks/useProduct";
import type { CollectionMappedCategory, EcommerceCollection } from "@/types/Collection";
import {
  buildShopFiltersUrl,
  parsePriceParam,
  parseSortByParam,
} from "@/lib/categoryProductFilters";
import type { ShopSortBy } from "@/lib/collectionRoutes";
import {
  clearPreservedListScroll,
  clearPreservedPdpScroll,
  peekPreservedListScroll,
} from "@/lib/productShuffleSeed";
import { useInView } from "@/hooks/useInView";

/** API page size */
const PAGE_LIMIT = 48;
/** After this many items of the latest API batch are near view → next API call */
const PREFETCH_AFTER = 20;

export function ShopPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlType = searchParams?.get("type") ?? null;
  const urlCollectionSlug = searchParams?.get("collection") ?? null;
  const urlCategorySlug = searchParams?.get("category") ?? null;
  const urlMin = parsePriceParam(searchParams?.get("min_price") ?? null);
  const urlMax = parsePriceParam(searchParams?.get("max_price") ?? null);
  const urlSortBy = parseSortByParam(searchParams?.get("sort_by") ?? null);

  const [collectionTypeId, setCollectionTypeId] = useState<string | null>(urlType);
  const [selectedCollectionId, setSelectedCollectionId] = useState<string | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [minPrice, setMinPrice] = useState(urlMin);
  const [maxPrice, setMaxPrice] = useState(urlMax);
  const [sortBy, setSortBy] = useState<ShopSortBy | "">(urlSortBy);
  const [viewMode, setViewMode] = useState<"list" | 2 | 3 | 4>(4);
  const [gridCols, setGridCols] = useState(4);
  const { stickyTop } = useHeaderScroll();

  // Resolve real column count from viewport (avoids Tailwind class misses on mobile).
  useEffect(() => {
    const sync = () => {
      const w = window.innerWidth;
      if (viewMode === "list") return;
      if (w < 768) {
        setGridCols(2);
        if (viewMode !== 2) setViewMode(2);
        return;
      }
      if (viewMode === 4 && w >= 1024) {
        setGridCols(4);
        return;
      }
      if (viewMode === 3 || viewMode === 4) {
        setGridCols(3);
        return;
      }
      setGridCols(2);
    };
    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, [viewMode]);

  const { data: collectionsData, isLoading: collectionsLoading } = useGetCollections();
  const collections: EcommerceCollection[] = collectionsData ?? [];

  const railCollections = useMemo(
    () => mapCollectionsToRailItems(collections),
    [collections],
  );

  const selectedCollection = useMemo(
    (): EcommerceCollection | null =>
      collections.find((item: EcommerceCollection) => item.id === selectedCollectionId)
      ?? null,
    [collections, selectedCollectionId],
  );

  const mappedCategories = useMemo(
    () => mapCollectionCategoriesToRailItems(selectedCollection, collectionTypeId),
    [collectionTypeId, selectedCollection],
  );

  const selectedMappedCategory = useMemo(
    () => mappedCategories.find((item) => item.id === selectedCategoryId) ?? null,
    [mappedCategories, selectedCategoryId],
  );

  const syncUrl = useCallback(
    (next: {
      typeId?: string | null;
      collectionSlug?: string | null;
      categorySlug?: string | null;
      min?: string;
      max?: string;
      sortBy?: ShopSortBy | "";
    }) => {
      if (pathname !== "/shop") return;
      const href = buildShopFiltersUrl({
        categoryTypeId: next.typeId ?? null,
        collectionSlug: next.collectionSlug ?? null,
        categorySlug: next.categorySlug ?? null,
        minPrice: next.min ?? "",
        maxPrice: next.max ?? "",
        sortBy: next.sortBy ?? "",
      });
      const current = `${pathname}${searchParams?.toString() ? `?${searchParams}` : ""}`;
      if (href === current) return;
      router.replace(href, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  useEffect(() => {
    setCollectionTypeId(urlType);
    setMinPrice(urlMin);
    setMaxPrice(urlMax);
    setSortBy(urlSortBy);
  }, [urlType, urlMin, urlMax, urlSortBy]);

  useEffect(() => {
    if (!urlCollectionSlug) {
      setSelectedCollectionId(null);
      setSelectedCategoryId(null);
      return;
    }
    const match = collections.find(
      (item: EcommerceCollection) => item.slug === urlCollectionSlug,
    );
    if (!match) return;
    setSelectedCollectionId(match.id);

    if (!urlCategorySlug) {
      setSelectedCategoryId(null);
      return;
    }
    const category = match.categories.find(
      (item: CollectionMappedCategory) => item.slug === urlCategorySlug,
    );
    setSelectedCategoryId(category?.id ?? null);
  }, [collections, urlCategorySlug, urlCollectionSlug]);

  const {
    data: productPages,
    isLoading: productsLoading,
    isError: productsError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useGetProductsInfinite({
    limit: PAGE_LIMIT,
    ...(selectedCategoryId
      ? {
        category_id: selectedCategoryId,
        ...(collectionTypeId ? { category_type_id: collectionTypeId } : {}),
      }
      : selectedCollectionId
        ? {
          collection_id: selectedCollectionId,
          ...(collectionTypeId ? { category_type_id: collectionTypeId } : {}),
        }
        : collectionTypeId
          ? { category_type_id: collectionTypeId }
          : {}),
    ...(minPrice ? { min_price: Number(minPrice) } : {}),
    ...(maxPrice ? { max_price: Number(maxPrice) } : {}),
    ...(sortBy ? { sort_by: sortBy } : {}),
  });

  const products = useMemo(
    () => productPages?.pages.flatMap((page) => page) ?? [],
    [productPages],
  );

  // Trigger next 48-fetch near the 20th card of the latest batch (not at list end).
  const loadMoreAtIndex =
    hasNextPage && products.length > 0
      ? Math.min(
        products.length - 1,
        Math.max(0, products.length - PAGE_LIMIT + PREFETCH_AFTER - 1),
      )
      : -1;

  const { ref: loadMoreRef, inView: loadMoreInView } = useInView({
    rootMargin: "400px 0px",
    triggerOnce: false,
  });

  const shopPath = `${pathname}${searchParams?.toString() ? `?${searchParams}` : ""}`;
  const scrollRestoredRef = useRef(false);
  const pendingScrollRef = useRef<{ y: number; productId?: string } | null>(null);
  const [maskUntilRestored, setMaskUntilRestored] = useState(false);
  const fetchedAtLengthRef = useRef(0);

  useLayoutEffect(() => {
    const pending = peekPreservedListScroll(shopPath);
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
  }, [shopPath]);

  // Restore scroll to the clicked shop product (same order / no reshuffle).
  useEffect(() => {
    if (scrollRestoredRef.current) return;

    const pending =
      pendingScrollRef.current ?? peekPreservedListScroll(shopPath);
    if (!pending) return;
    pendingScrollRef.current = pending;

    if (productsLoading || products.length === 0) return;

    const finish = (el?: HTMLElement | null) => {
      scrollRestoredRef.current = true;
      clearPreservedListScroll();
      clearPreservedPdpScroll();
      const apply = () => {
        if (el) {
          el.scrollIntoView({ block: "center", inline: "nearest", behavior: "auto" });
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
    shopPath,
    productsLoading,
    products.length,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  ]);

  // After ~20 products of current batch are shown → one next API (limit 48).
  useEffect(() => {
    if (maskUntilRestored) return;
    if (!loadMoreInView) return;
    if (!hasNextPage || isFetchingNextPage) return;
    if (fetchedAtLengthRef.current === products.length) return;

    fetchedAtLengthRef.current = products.length;
    void fetchNextPage();
  }, [
    maskUntilRestored,
    loadMoreInView,
    hasNextPage,
    isFetchingNextPage,
    products.length,
    fetchNextPage,
  ]);

  useEffect(() => {
    fetchedAtLengthRef.current = 0;
  }, [shopPath]);

  const handleCollectionSelect = (collectionId: string | null) => {
    setSelectedCollectionId(collectionId);
    setSelectedCategoryId(null);
    const slug =
      collections.find((item: EcommerceCollection) => item.id === collectionId)
        ?.slug ?? null;
    syncUrl({
      typeId: collectionTypeId,
      collectionSlug: slug,
      categorySlug: null,
      min: minPrice,
      max: maxPrice,
      sortBy,
    });
  };

  const handleMappedCategorySelect = (categoryId: string | null) => {
    setSelectedCategoryId(categoryId);
    const slug =
      mappedCategories.find((item) => item.id === categoryId)?.slug ?? null;
    syncUrl({
      typeId: collectionTypeId,
      collectionSlug: selectedCollection?.slug ?? null,
      categorySlug: slug,
      min: minPrice,
      max: maxPrice,
      sortBy,
    });
  };

  const hasActiveFilters = Boolean(
    collectionTypeId
    || selectedCollectionId
    || selectedCategoryId
    || minPrice
    || maxPrice
    || sortBy,
  );

  const handleClearFilters = useCallback(() => {
    setCollectionTypeId(null);
    setSelectedCollectionId(null);
    setSelectedCategoryId(null);
    setMinPrice("");
    setMaxPrice("");
    setSortBy("");
    syncUrl({
      typeId: null,
      collectionSlug: null,
      categorySlug: null,
      min: "",
      max: "",
      sortBy: "",
    });
  }, [syncUrl]);

  const handleSortChange = (nextSortBy: ShopSortBy | "") => {
    setSortBy(nextSortBy);
    syncUrl({
      typeId: collectionTypeId,
      collectionSlug: selectedCollection?.slug ?? null,
      categorySlug: selectedMappedCategory?.slug ?? null,
      min: minPrice,
      max: maxPrice,
      sortBy: nextSortBy,
    });
  };

  const handlePriceChange = useCallback(
    (nextMin: string, nextMax: string) => {
      setMinPrice(nextMin);
      setMaxPrice(nextMax);
      syncUrl({
        typeId: collectionTypeId,
        collectionSlug: selectedCollection?.slug ?? null,
        categorySlug: selectedMappedCategory?.slug ?? null,
        min: nextMin,
        max: nextMax,
        sortBy,
      });
    },
    [
      collectionTypeId,
      selectedCollection?.slug,
      selectedMappedCategory?.slug,
      sortBy,
      syncUrl,
    ],
  );

  const pageTitle =
    selectedMappedCategory?.name
    ?? selectedCollection?.name
    ?? "All Jewellery";

  return (
    <div className="bg-white">
      {maskUntilRestored ? (
        <div className="fixed inset-0 z-[180] bg-white" aria-hidden />
      ) : null}
      <section className="pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-12">
        <div className="border-b border-[#EFE9DF] bg-[#FAF9F6]">
          <div className="site-container flex items-end justify-between gap-4 py-4 sm:py-5">
            <div className="min-w-0">
              <p className="site-eyebrow">
                Shop Collection
              </p>
              <h1 className="mt-1 truncate font-serif text-2xl leading-tight font-light text-[#161616] sm:text-3xl">
                {pageTitle}
              </h1>
            </div>
            <div className="flex shrink-0 items-center gap-0.5 rounded-lg border border-[#EFE9DF] bg-white p-1">
              {(
                [
                  { value: 2 as const, label: "2 per row", Icon: Columns2, mobile: true },
                  { value: 3 as const, label: "3 per row", Icon: Columns3, mobile: false },
                  { value: 4 as const, label: "4 per row", Icon: Columns4, mobile: false },
                  { value: "list" as const, label: "List view", Icon: List, mobile: true },
                ] as const
              ).map(({ value, label, Icon, mobile }) => (
                <button
                  key={String(value)}
                  type="button"
                  aria-label={label}
                  aria-pressed={viewMode === value}
                  onClick={() => setViewMode(value)}
                  className={cn(
                    "inline-flex size-8 items-center justify-center rounded-md transition-colors",
                    !mobile && "hidden md:inline-flex",
                    viewMode === value
                      ? "bg-[#161616] text-white"
                      : "text-neutral-500 hover:bg-[#FAF7F2] hover:text-[#161616]",
                  )}
                >
                  <Icon className="size-4" strokeWidth={1.75} />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="site-container grid grid-cols-1 gap-2.5 pt-0 lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-6 lg:pt-5 xl:grid-cols-[264px_minmax(0,1fr)]">
          <div
            className="sticky z-30 -mx-2.5 bg-white shadow-[0_4px_14px_rgba(22,22,22,0.06)] sm:-mx-4 lg:sticky lg:mx-0 lg:self-start lg:shadow-none"
            style={{ top: stickyTop }}
          >
            <ShopSidebar
              categories={railCollections}
              selectedId={selectedCollectionId}
              selectedName={selectedCollection?.name ?? null}
              onSelect={handleCollectionSelect}
              isLoading={collectionsLoading}
              mappedCategories={mappedCategories}
              selectedMappedCategoryId={selectedCategoryId}
              onMappedCategorySelect={handleMappedCategorySelect}
              sortBy={sortBy}
              onSortChange={handleSortChange}
              minPrice={minPrice}
              maxPrice={maxPrice}
              onPriceChange={handlePriceChange}
              hasActiveFilters={hasActiveFilters}
              onClearFilters={handleClearFilters}
            />
          </div>

          <div className="w-full min-w-0">
            {productsLoading ? (
              <div className="flex justify-center py-16">
                <NilmukhLoader className="size-6 text-[#8C6830]"/>
              </div>
            ) : productsError ? (
              <div className="rounded-xl border border-[#EFE9DF] bg-[#FAF9F6] px-6 py-12 text-center">
                <p className="text-sm text-[#6B655E]">
                  Unable to load products right now. Please try again.
                </p>
              </div>
            ) : products.length === 0 ? (
              <div className="rounded-xl border border-[#EFE9DF] bg-[#FAF9F6] px-6 py-12 text-center">
                <p className="font-serif text-lg text-[#161616]">No matching pieces found</p>
                <p className="mt-1 text-xs text-[#6B655E]">
                  Try adjusting your price range or clearing filters to explore all jewellery.
                </p>
              </div>
            ) : (
              <>
                {viewMode === "list" ? (
                  <div className="flex w-full flex-col gap-3">
                    {products.map((product, index) => (
                      <Fragment key={product.id}>
                        <ProductCard
                          product={product}
                          index={index}
                          layout="list"
                        />
                        {index === loadMoreAtIndex ? (
                          <div
                            ref={loadMoreRef}
                            className="h-px w-full"
                            aria-hidden
                          />
                        ) : null}
                      </Fragment>
                    ))}
                  </div>
                ) : (
                  <div
                    className="w-full gap-2.5 sm:gap-3 lg:gap-3.5"
                    style={{
                      display: "grid",
                      gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))`,
                    }}
                  >
                    {products.map((product, index) => (
                      <div
                        key={product.id}
                        className="min-w-0"
                      >
                        <ProductCard
                          product={product}
                          index={index}
                          layout="grid"
                        />
                        {index === loadMoreAtIndex ? (
                          <div
                            ref={loadMoreRef}
                            className="h-0 w-full overflow-hidden"
                            aria-hidden
                          />
                        ) : null}
                      </div>
                    ))}
                  </div>
                )}

                {hasNextPage && isFetchingNextPage ? (
                  <div className="mt-6 flex h-12 items-center justify-center">
                    <NilmukhLoader className="size-5 text-[#8C6830]"/>
                  </div>
                ) : null}
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
