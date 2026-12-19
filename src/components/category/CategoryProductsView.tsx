"use client";

import Link from "next/link";
import { ChevronRight, Loader2, Package, X } from "lucide-react";
import { PageImageHero } from "@/components/shared/PageImageHero";
import { HeadingHighlight } from "@/components/shared/HeadingHighlight";
import { ProductCard } from "@/components/products/ProductCard";
import { CategoryProductFiltersDrawer } from "@/components/category/CategoryProductFiltersDrawer";
import { StickyBrowseBar } from "@/components/category/StickyBrowseBar";
import {
  CATEGORY_PAGES,
  type CategorySlug,
} from "@/data/categoryPages";
import { getCategoryPageHero } from "@/data/pageHeroImages";
import type { CategoryProductFilterValues } from "@/lib/categoryProductFilters";
import type { ShopSortBy } from "@/lib/collectionRoutes";
import type { EcommerceProductCategory } from "@/types/ProductCategory";
import type { Product } from "@/types/Product";
import { cn } from "@/lib/utils";
import {
  PRODUCT_JEWEL_SHAPE,
  PRODUCT_JEWEL_SHAPE_MD,
  PRODUCT_JEWEL_SHAPE_SM,
} from "@/components/products/productJewelShape";
import { CategorySeoEditorial } from "./CategorySeoEditorial";

type BreadcrumbItem = {
  label: string;
  href: string;
};

type CategoryProductsViewProps = {
  category: CategorySlug;
  categoryTypeId?: string | null;
  categoryPath: string[];
  selectedCollectionSlug?: string | null;
  breadcrumbItems: BreadcrumbItem[];
  pageTitle: string;
  pageDescription?: string;
  railCategories: EcommerceProductCategory[];
  railSelectedId: string | null;
  onRailSelect: (collectionId: string | null) => void;
  showRail: boolean;
  isRailLoading?: boolean;
  mappedCategories: EcommerceProductCategory[];
  selectedMappedCategoryId: string | null;
  onMappedCategorySelect: (categoryId: string | null) => void;
  showProducts: boolean;
  showEmptyProductCard?: boolean;
  products: Product[];
  isLoading?: boolean;
  isLoadingMore?: boolean;
  minPrice: string;
  maxPrice: string;
  sortBy?: ShopSortBy | "";
  onApplyFilters: (filters: CategoryProductFilterValues) => void;
  onClearFilters: () => void;
  clearFiltersHref: string;
  removeMinPriceHref: string;
  removeMaxPriceHref: string;
  removeSortByHref?: string;
};

type CategoryProductsEmptyCardProps = {
  pageTitle: string;
  category: CategorySlug;
  configLabel: string;
  hasActiveFilters: boolean;
  clearFiltersHref: string;
  onClearFilters: () => void;
};

function CategoryProductsEmptyCard({
  pageTitle,
  category,
  configLabel,
  hasActiveFilters,
  clearFiltersHref,
  onClearFilters,
}: CategoryProductsEmptyCardProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden border border-eyoliz-beige/90 bg-eyoliz-white px-5 py-8 text-center shadow-[0_8px_32px_rgba(15,118,110,0.14)] sm:px-8 sm:py-10",
        PRODUCT_JEWEL_SHAPE,
      )}
    >
      <div className="pointer-events-none absolute -top-10 left-1/2 size-36 -translate-x-1/2 rounded-full bg-eyoliz-champagne/50 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-md">
        <div
          className={cn(
            "mx-auto mb-4 flex size-14 items-center justify-center border border-eyoliz-gold/35 bg-linear-to-br from-eyoliz-champagne to-eyoliz-ivory shadow-[0_4px_16px_rgba(15,118,110,0.22)]",
            PRODUCT_JEWEL_SHAPE_MD,
          )}
        >
          <Package className="size-6 text-eyoliz-gold-dark" strokeWidth={1.5} />
        </div>

        <h2 className="mt-2 font-mono text-lg leading-snug text-eyoliz-black sm:text-xl">
          {hasActiveFilters
            ? "Nothing matches your filters"
            : `No products in ${pageTitle}`}
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-eyoliz-black/55">
          {hasActiveFilters
            ? "Try adjusting your filters or explore other categories in our collection."
            : `New pieces are being added to ${pageTitle.toLowerCase()} soon. Browse more from our ${configLabel.toLowerCase()} collection.`}
        </p>

        <div className="mt-6 flex flex-col items-center justify-center gap-2 sm:flex-row sm:gap-3">
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={onClearFilters}
              className={cn(
                "inline-flex h-10 w-full items-center justify-center border border-eyoliz-gold/50 px-6 text-xs font-semibold tracking-[0.12em] text-eyoliz-black uppercase transition-all duration-300 hover:border-eyoliz-gold hover:bg-eyoliz-champagne sm:w-auto",
                PRODUCT_JEWEL_SHAPE_SM,
              )}
            >
              Clear filters
            </button>
          ) : null}
          <Link 
prefetch={false} 
            href={clearFiltersHref || `/${category}`}
            className={cn(
              "inline-flex h-10 w-full items-center justify-center bg-eyoliz-black px-6 text-xs font-semibold tracking-[0.12em] text-eyoliz-white uppercase shadow-[0_6px_18px_rgba(15,118,110,0.25)] transition-colors hover:bg-eyoliz-gold-dark sm:w-auto",
              PRODUCT_JEWEL_SHAPE_SM,
            )}
          >
            Browse {configLabel}
          </Link>
        </div>
      </div>
    </div>
  );
}

export function CategoryProductsView({
  category,
  categoryTypeId = null,
  categoryPath,
  selectedCollectionSlug = null,
  breadcrumbItems,
  pageTitle,
  pageDescription,
  railCategories,
  railSelectedId,
  onRailSelect,
  showRail,
  isRailLoading = false,
  mappedCategories,
  selectedMappedCategoryId,
  onMappedCategorySelect,
  showProducts,
  showEmptyProductCard = false,
  products,
  isLoading = false,
  isLoadingMore = false,
  minPrice,
  maxPrice,
  sortBy = "",
  onApplyFilters,
  onClearFilters,
  clearFiltersHref,
  removeMinPriceHref,
  removeMaxPriceHref,
  removeSortByHref = "",
}: CategoryProductsViewProps) {
  const config = CATEGORY_PAGES[category];
  const hero = getCategoryPageHero(category, categoryPath[categoryPath.length - 1]);
  const hasActiveFilters = Boolean(minPrice || maxPrice || sortBy);
  const isRootCollection = categoryPath.length === 0;
  const headingTitle = isRootCollection ? config.title : pageTitle;
  const headingDescription = isRootCollection
    ? config.description
    : pageDescription ?? `Explore ${pageTitle.toLowerCase()} in our ${config.label.toLowerCase()} collection.`;
  const showProductToolbar = showProducts && (isLoading || products.length > 0 || hasActiveFilters);

  const pagePadding = "px-4 sm:px-6 lg:px-8";

  const filterDrawer = (
    <CategoryProductFiltersDrawer
      category={category}
      categoryTypeId={categoryTypeId}
      categoryPath={
        selectedMappedCategoryId
          ? [mappedCategories.find((item) => item.id === selectedMappedCategoryId)?.slug].filter(
              Boolean,
            ) as string[]
          : []
      }
      collectionSlug={selectedCollectionSlug}
      minPrice={minPrice}
      maxPrice={maxPrice}
      sortBy={sortBy}
      onApply={onApplyFilters}
      onClear={onClearFilters}
      triggerVariant="circle"
    />
  );

  const activeFilterChips =
    hasActiveFilters ? (
      <div className="flex flex-wrap items-center gap-1.5">
        {minPrice ? (
          <span
            className={cn(
              "inline-flex items-center gap-1 border border-eyoliz-gold/40 bg-eyoliz-champagne/60 px-2.5 py-0.5 text-[11px] text-eyoliz-black sm:px-3 sm:py-1 sm:text-xs",
              PRODUCT_JEWEL_SHAPE_SM,
            )}
          >
            Min ₹{minPrice}
            <Link 
prefetch={false} 
              href={removeMinPriceHref}
              className="p-0.5 transition-colors hover:text-eyoliz-gold-dark"
              aria-label="Remove minimum price filter"
            >
              <X className="size-3" />
            </Link>
          </span>
        ) : null}
        {maxPrice ? (
          <span
            className={cn(
              "inline-flex items-center gap-1 border border-eyoliz-gold/40 bg-eyoliz-champagne/60 px-2.5 py-0.5 text-[11px] text-eyoliz-black sm:px-3 sm:py-1 sm:text-xs",
              PRODUCT_JEWEL_SHAPE_SM,
            )}
          >
            Max ₹{maxPrice}
            <Link 
prefetch={false} 
              href={removeMaxPriceHref}
              className="p-0.5 transition-colors hover:text-eyoliz-gold-dark"
              aria-label="Remove maximum price filter"
            >
              <X className="size-3" />
            </Link>
          </span>
        ) : null}
        {sortBy ? (
          <span
            className={cn(
              "inline-flex items-center gap-1 border border-eyoliz-gold/40 bg-eyoliz-champagne/60 px-2.5 py-0.5 text-[11px] text-eyoliz-black sm:px-3 sm:py-1 sm:text-xs",
              PRODUCT_JEWEL_SHAPE_SM,
            )}
          >
            {sortBy === "price_desc" ? "High to Low" : "Low to High"}
            {removeSortByHref ? (
              <Link
                prefetch={false}
                href={removeSortByHref}
                className="p-0.5 transition-colors hover:text-eyoliz-gold-dark"
                aria-label="Remove price sort"
              >
                <X className="size-3" />
              </Link>
            ) : null}
          </span>
        ) : null}
      </div>
    ) : null;

  const productCountFooter = showProductToolbar ? (
    <p className="text-[11px] text-eyoliz-black/50 sm:text-xs">
      {isLoading
        ? "Loading products..."
        : `${products.length}${isLoadingMore ? "+" : ""} ${products.length === 1 ? "product" : "products"} found`}
    </p>
  ) : null;

  return (
    <>
      <PageImageHero
        images={hero.images}
        alt={hero.alt}
        ariaLabel={hero.ariaLabel}
      />

      <div
        className={cn(
          "relative bg-eyoliz-ivory py-2 sm:py-4 lg:py-3",
          "min-h-[min(70vh,40rem)] [overflow-anchor:none]",
          showEmptyProductCard && "min-h-[min(50vh,28rem)] pb-6 sm:pb-8",
        )}
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,rgba(20,184,166,0.1)_0%,transparent_55%)]" />

        <div className={cn("relative mx-auto max-w-[1440px]", pagePadding)}>
          <nav
            aria-label="Breadcrumb"
            className="mb-2 flex flex-wrap items-center gap-1 text-[11px] sm:mb-3 sm:gap-1.5 sm:text-xs"
          >
            <Link 
prefetch={false}  href="/" className="text-eyoliz-black/45 transition-colors hover:text-eyoliz-gold-dark">
              Home
            </Link>
            {breadcrumbItems.map((item, index) => (
              <span key={item.href} className="flex min-w-0 items-center gap-1 sm:gap-2">
                <ChevronRight className="size-3 shrink-0 text-eyoliz-black/25" strokeWidth={1.5} />
                {index === breadcrumbItems.length - 1 ? (
                  <span className="truncate font-medium text-eyoliz-black/75">{item.label}</span>
                ) : (
                  <Link 
prefetch={false} 
                    href={item.href}
                    className="truncate text-eyoliz-black/45 transition-colors hover:text-eyoliz-gold-dark"
                  >
                    {item.label}
                  </Link>
                )}
              </span>
            ))}
          </nav>

          <HeadingHighlight
            className="mb-3 sm:mb-4"
            eyebrow={config.eyebrow}
            title={headingTitle}
            accent={config.accent}
            description={headingDescription}
            align="left"
            as="h1"
            compactOnMobile
            animated={false}
          />
        </div>

        {showRail || showProductToolbar ? (
          <StickyBrowseBar
            leadingSlot={filterDrawer}
            leadingSlotPlacement="inline"
            compact
            categories={railCategories}
            selectedId={railSelectedId}
            onSelect={onRailSelect}
            isLoading={isRailLoading}
            showAll
            mappedCategories={mappedCategories}
            selectedMappedCategoryId={selectedMappedCategoryId}
            onMappedCategorySelect={onMappedCategorySelect}
            footerSlot={
              activeFilterChips || productCountFooter ? (
                <>
                  {activeFilterChips}
                  {productCountFooter}
                </>
              ) : null
            }
          />
        ) : null}

        <div className={cn("relative mx-auto max-w-[1440px] pt-4 sm:pt-5", pagePadding)}>
          {showProductToolbar ? (
            <>
              {isLoading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="size-7 animate-spin text-eyoliz-gold-dark" />
                </div>
              ) : products.length > 0 ? (
                <div className="space-y-4">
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
                  {isLoadingMore ? (
                    <div className="flex justify-center py-4">
                      <Loader2 className="size-6 animate-spin text-eyoliz-gold-dark" />
                    </div>
                  ) : null}
                </div>
              ) : null}
            </>
          ) : null}

          {showEmptyProductCard ? (
            <div className="pb-4 sm:pb-6">
              <CategoryProductsEmptyCard
                pageTitle={pageTitle}
                category={category}
                configLabel={config.label}
                hasActiveFilters={hasActiveFilters}
                clearFiltersHref={clearFiltersHref}
                onClearFilters={onClearFilters}
              />
            </div>
          ) : null}

          <CategorySeoEditorial
            config={config}
            subLabel={categoryPath.length > 0 ? pageTitle : undefined}
            categorySlug={category}
          />
        </div>
      </div>
    </>
  );
}
