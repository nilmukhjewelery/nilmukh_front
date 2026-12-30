"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
import { notFound, usePathname, useRouter, useSearchParams } from "next/navigation";
import { CategoryProductsView } from "@/components/category/CategoryProductsView";
import {
  getCategoryConfig,
  type CategorySlug,
} from "@/data/categoryPages";
import { useGetProductsInfinite } from "@/hooks/useProduct";
import {
  mapCollectionCategoriesToRailItems,
  mapCollectionsToRailItems,
  useGetCollections,
} from "@/hooks/useCollections";
import { useGetProductTypes } from "@/hooks/useProductTypes";
import {
  parsePriceParam,
  parseSortByParam,
  type CategoryProductFilterValues,
} from "@/lib/categoryProductFilters";
import {
  buildCollectionUrl,
  buildTypeFiltersUrl,
} from "@/lib/collectionRoutes";
import { consumePreservedListScroll } from "@/lib/productShuffleSeed";
import type { EcommerceCollection } from "@/types/Collection";

/** API max per page — pages auto-load until all products are fetched. */
const CATEGORY_PRODUCT_PAGE_SIZE = 100;

type CategoryProductsPageProps = {
  category: CategorySlug;
  categoryPath?: string[];
};

export function CategoryProductsPage(props: CategoryProductsPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] items-center justify-center bg-eyoliz-ivory">
          <NilmukhLoader className="size-8 text-eyoliz-gold-dark"/>
        </div>
      }
    >
      <CategoryProductsPageContent {...props} />
    </Suspense>
  );
}

function CategoryProductsPageContent({
  category,
  categoryPath = [],
}: CategoryProductsPageProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const minPrice = parsePriceParam(searchParams?.get("min_price") ?? null);
  const maxPrice = parsePriceParam(searchParams?.get("max_price") ?? null);
  const sortBy = parseSortByParam(searchParams?.get("sort_by") ?? null);
  const scrollRestoredRef = useRef(false);

  const config = getCategoryConfig(category);
  const collectionSlug = categoryPath[0] ?? null;
  const mappedCategorySlug = categoryPath[1] ?? null;

  const { data: productTypes = [] } = useGetProductTypes();
  const categoryTypeId = useMemo(
    () => productTypes.find((type) => type.slug === category)?.id ?? null,
    [category, productTypes],
  );

  const { data: collectionsData, isLoading: isLoadingCollections } =
    useGetCollections();
  const collections: EcommerceCollection[] = collectionsData ?? [];

  const railCollections = useMemo(
    () => mapCollectionsToRailItems(collections),
    [collections],
  );

  const selectedCollection = useMemo(
    (): EcommerceCollection | null =>
      collectionSlug
        ? collections.find((item) => item.slug === collectionSlug) ?? null
        : null,
    [collectionSlug, collections],
  );

  const mappedCategories = useMemo(
    () => mapCollectionCategoriesToRailItems(selectedCollection, categoryTypeId),
    [categoryTypeId, selectedCollection],
  );

  const selectedMappedCategory = useMemo(
    () =>
      mappedCategorySlug
        ? mappedCategories.find((item) => item.slug === mappedCategorySlug) ?? null
        : null,
    [mappedCategories, mappedCategorySlug],
  );

  const pathReady =
    categoryPath.length === 0
    || (!isLoadingCollections
      && !!selectedCollection
      && (categoryPath.length === 1 || !!selectedMappedCategory));

  const isValidPath =
    categoryPath.length === 0
    || (!!selectedCollection
      && (categoryPath.length === 1
        || (categoryPath.length === 2 && !!selectedMappedCategory)));

  const {
    data: productPages,
    isLoading: isLoadingProducts,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
  } = useGetProductsInfinite(
    {
      limit: CATEGORY_PRODUCT_PAGE_SIZE,
      ...(categoryTypeId ? { category_type_id: categoryTypeId } : {}),
      ...(selectedMappedCategory
        ? { category_id: selectedMappedCategory.id }
        : selectedCollection
          ? { collection_id: selectedCollection.id }
          : {}),
      ...(minPrice ? { min_price: Number(minPrice) } : {}),
      ...(maxPrice ? { max_price: Number(maxPrice) } : {}),
      ...(sortBy ? { sort_by: sortBy } : {}),
    },
    { enabled: pathReady && (categoryPath.length === 0 || isValidPath) },
  );

  const products = useMemo(
    () => productPages?.pages.flatMap((page) => page) ?? [],
    [productPages],
  );

  useEffect(() => {
    if (!pathReady || !hasNextPage || isFetchingNextPage) return;
    void fetchNextPage();
  }, [pathReady, hasNextPage, isFetchingNextPage, fetchNextPage]);

  useEffect(() => {
    if (scrollRestoredRef.current || !pathReady || isLoadingProducts) return;
    if (products.length === 0) return;

    const path = `${pathname}${searchParams?.toString() ? `?${searchParams}` : ""}`;
    const y = consumePreservedListScroll(path);
    if (y == null) return;

    scrollRestoredRef.current = true;
    requestAnimationFrame(() => {
      window.scrollTo(0, y);
    });
  }, [pathReady, isLoadingProducts, products.length, pathname, searchParams]);

  if (!config) notFound();
  if (!isLoadingCollections && categoryPath.length > 0 && !isValidPath) notFound();

  const priceParams = { min_price: minPrice, max_price: maxPrice };

  const breadcrumbItems = [
    {
      label: config.label,
      href: buildTypeFiltersUrl({
        typeSlug: category,
        minPrice,
        maxPrice,
        sortBy,
      }),
    },
    ...(selectedCollection
      ? [
          {
            label: selectedCollection.name,
            href: buildTypeFiltersUrl({
              typeSlug: category,
              collectionSlug: selectedCollection.slug,
              minPrice,
              maxPrice,
              sortBy,
            }),
          },
        ]
      : []),
    ...(selectedMappedCategory
      ? [
          {
            label: selectedMappedCategory.name,
            href: buildTypeFiltersUrl({
              typeSlug: category,
              collectionSlug: selectedCollection?.slug ?? null,
              categorySlug: selectedMappedCategory.slug,
              minPrice,
              maxPrice,
              sortBy,
            }),
          },
        ]
      : []),
  ];

  const handleApplyFilters = (filters: CategoryProductFilterValues) => {
    const filterCollection = filters.collectionSlug ?? selectedCollection?.slug ?? null;
    const filterCategory = filters.categoryPath[0] ?? null;
    const nextSortBy =
      filters.sortBy === "price_asc" || filters.sortBy === "price_desc"
        ? filters.sortBy
        : "";
    router.push(
      buildTypeFiltersUrl({
        typeSlug: (filters.productType && filters.productType === category
          ? filters.productType
          : category) as CategorySlug,
        collectionSlug: filterCollection,
        categorySlug: filterCategory,
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice,
        sortBy: nextSortBy,
      }),
    );
  };

  const handleClearFilters = () => {
    router.push(
      buildTypeFiltersUrl({
        typeSlug: category,
        collectionSlug: selectedCollection?.slug ?? null,
        categorySlug: selectedMappedCategory?.slug ?? null,
      }),
    );
  };

  const handleCollectionSelect = (collectionId: string | null) => {
    const slug =
      collections.find((item: EcommerceCollection) => item.id === collectionId)
        ?.slug ?? null;
    router.push(
      buildTypeFiltersUrl({
        typeSlug: category,
        collectionSlug: slug,
        minPrice,
        maxPrice,
        sortBy,
      }),
    );
  };

  const handleMappedCategorySelect = (categoryId: string | null) => {
    const slug =
      mappedCategories.find((item) => item.id === categoryId)?.slug ?? null;
    router.push(
      buildTypeFiltersUrl({
        typeSlug: category,
        collectionSlug: selectedCollection?.slug ?? null,
        categorySlug: slug,
        minPrice,
        maxPrice,
        sortBy,
      }),
    );
  };

  const pageTitle =
    selectedMappedCategory?.name
    ?? selectedCollection?.name
    ?? config.label;

  const pageDescription =
    selectedMappedCategory
      ? `Explore ${selectedMappedCategory.name.toLowerCase()} in our ${config.label.toLowerCase()} collection.`
      : selectedCollection?.description
        || (categoryPath.length === 0 ? config.description : undefined);

  return (
    <CategoryProductsView
      category={category}
      categoryTypeId={categoryTypeId}
      categoryPath={categoryPath}
      selectedCollectionSlug={selectedCollection?.slug ?? null}
      breadcrumbItems={breadcrumbItems}
      pageTitle={pageTitle}
      pageDescription={pageDescription}
      railCategories={railCollections}
      railSelectedId={selectedCollection?.id ?? null}
      onRailSelect={handleCollectionSelect}
      showRail={railCollections.length > 0 || isLoadingCollections}
      isRailLoading={isLoadingCollections}
      mappedCategories={mappedCategories}
      selectedMappedCategoryId={selectedMappedCategory?.id ?? null}
      onMappedCategorySelect={handleMappedCategorySelect}
      showProducts={pathReady}
      showEmptyProductCard={
        pathReady && !isLoadingProducts && products.length === 0
      }
      products={products}
      isLoading={
        (categoryPath.length > 0 && isLoadingCollections) || isLoadingProducts
      }
      isLoadingMore={isFetchingNextPage}
      minPrice={minPrice}
      maxPrice={maxPrice}
      sortBy={sortBy}
      onApplyFilters={handleApplyFilters}
      onClearFilters={handleClearFilters}
      clearFiltersHref={buildCollectionUrl(category, categoryPath, {})}
      removeMinPriceHref={buildCollectionUrl(category, categoryPath, {
        max_price: maxPrice,
        sort_by: sortBy,
      })}
      removeMaxPriceHref={buildCollectionUrl(category, categoryPath, {
        min_price: minPrice,
        sort_by: sortBy,
      })}
      removeSortByHref={buildCollectionUrl(category, categoryPath, {
        min_price: minPrice,
        max_price: maxPrice,
      })}
    />
  );
}
