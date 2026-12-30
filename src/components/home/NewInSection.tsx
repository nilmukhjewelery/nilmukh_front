"use client";

import { ProductCollectionSection } from "@/components/home/ProductCollectionSection";
import { useGetProducts } from "@/hooks/useProduct";

export type NewInSectionProps = {
  categoryId?: string | null;
  collectionId?: string | null;
  categoryTypeId?: string | null;
  viewAllHref?: string;
};

export function NewInSection({
  categoryId = null,
  collectionId = null,
  categoryTypeId = null,
  viewAllHref = "/new-arrivals",
}: NewInSectionProps) {
  const { data: products = [], isLoading } = useGetProducts({
    limit: 8,
    sort_by: "created_at",
    ...(categoryId
      ? {
          category_id: categoryId,
          ...(categoryTypeId ? { category_type_id: categoryTypeId } : {}),
        }
      : collectionId
        ? {
            collection_id: collectionId,
            ...(categoryTypeId ? { category_type_id: categoryTypeId } : {}),
          }
        : categoryTypeId
          ? { category_type_id: categoryTypeId }
          : {}),
  });

  return (
    <ProductCollectionSection
      /* eyebrow="New Arrivals"
      title="Just Arrived" */
      eyebrow=""
      title="New Arrivals"
      // subtitle="Fresh designs, made to become your favourites."
      products={products}
      isLoading={isLoading}
      viewAllHref={viewAllHref}
      viewAllLabel="Explore All"
      layoutMode="grid"
    />
  );
}
