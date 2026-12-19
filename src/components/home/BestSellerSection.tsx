"use client";

import { ProductCollectionSection } from "@/components/home/ProductCollectionSection";
import { useGetProducts } from "@/hooks/useProduct";

export type BestSellerSectionProps = {
  categoryId?: string | null;
  collectionId?: string | null;
  categoryTypeId?: string | null;
  viewAllHref?: string;
};

export function BestSellerSection({
  categoryId = null,
  collectionId = null,
  categoryTypeId = null,
  viewAllHref = "/shop?sort_by=best_seller",
}: BestSellerSectionProps) {
  const { data: products = [], isLoading } = useGetProducts({
    limit: 10,
    sort_by: "best_seller",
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
      eyebrow="Best Sellers"
      title="Most Loved Pieces"
      subtitle="Discover the jewellery our customers can't stop wearing."
      products={products}
      isLoading={isLoading}
      viewAllHref={viewAllHref}
      viewAllLabel="View Best Sellers"
      layoutMode="carousel"
      className="bg-[#FAF7F2]"
    />
  );
}
