"use client";

import { useCallback, useMemo } from "react";
import { BestSellerSection } from "@/components/home/BestSellerSection";
import { NewInSection } from "@/components/home/NewInSection";
import { StickyCategoryRail } from "@/components/home/StickyCategoryRail";
import {
  mapCollectionsToRailItems,
  useGetCollections,
} from "@/hooks/useCollections";
import { buildShopFiltersUrl } from "@/lib/collectionRoutes";
import type { EcommerceProductCategory } from "@/types/ProductCategory";

export function HomeRecommendedSection() {
  const { data: collections = [], isLoading } = useGetCollections();

  const railCollections = useMemo(
    () => mapCollectionsToRailItems(collections),
    [collections],
  );

  const shopAllHref = useMemo(() => buildShopFiltersUrl({}), []);

  const getCollectionHref = useCallback(
    (category: EcommerceProductCategory) =>
      buildShopFiltersUrl({
        collectionSlug: category.slug ?? null,
      }),
    [],
  );

  return (
    <section className="bg-white">
      <StickyCategoryRail
        large
        wrap
        sticky={false}
        compact
        desktopHeading="Shop by Category"
        showCollectionTypes={false}
        categories={railCollections}
        selectedId={null}
        allHref={shopAllHref}
        getItemHref={getCollectionHref}
        allPosition="last"
        showAll
        isLoading={isLoading}
        className="border-b border-[var(--eyoliz-grid-border)]"
      />

      <BestSellerSection
        categoryId={null}
        collectionId={null}
        categoryTypeId={null}
        viewAllHref={shopAllHref}
      />
      <NewInSection
        categoryId={null}
        collectionId={null}
        categoryTypeId={null}
        viewAllHref={shopAllHref}
      />
    </section>
  );
}
