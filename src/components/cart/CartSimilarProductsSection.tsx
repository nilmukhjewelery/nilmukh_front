"use client";

import { useMemo, useRef } from "react";
import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
import { SimilarProductsSection } from "@/components/products/SimilarProductsSection";
import { useGetCartSimilarProducts } from "@/hooks/useProduct";
import { cn } from "@/lib/utils";

type CartSimilarProductsSectionProps = {
  productIds: string[];
  className?: string;
};

export function CartSimilarProductsSection({
  productIds = [],
  className,
}: CartSimilarProductsSectionProps) {
  const uniqueIds = useMemo(
    () => [...new Set(productIds.filter(Boolean))],
    [productIds],
  );

  const seedIdsRef = useRef<string[]>([]);
  if (uniqueIds.length === 0) {
    seedIdsRef.current = [];
  } else if (seedIdsRef.current.length === 0) {
    seedIdsRef.current = uniqueIds;
  }
  const seedIds = seedIdsRef.current;

  const excludeSet = useMemo(() => new Set(uniqueIds), [uniqueIds]);

  const { data, isPending } = useGetCartSimilarProducts(seedIds, {
    enabled: seedIds.length > 0,
  });

  const groups = useMemo(() => {
    const raw = data?.groups ?? [];
    const seen = new Set<string>();
    return raw
      .map((group) => ({
        ...group,
        products: group.products.filter((product) => !excludeSet.has(product.id)),
      }))
      .filter((group) => {
        if (group.products.length === 0) return false;
        const key = group.category_id || `${group.product_type ?? "type"}-${group.category_label}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
  }, [data?.groups, excludeSet]);

  if (isPending && !data) {
    return (
      <div className={cn("flex items-center justify-center py-12", className)}>
        <NilmukhLoader className="size-7 text-eyoliz-gold-dark"/>
      </div>
    );
  }

  if (groups.length === 0) return null;

  return (
    <div className={cn("space-y-8 sm:space-y-10", className)}>
      {groups.map((group, index) => (
        <SimilarProductsSection
          key={group.category_id || `${group.product_type ?? "type"}-${group.category_label}`}
          categoryLabel={group.category_label}
          products={group.products}
          excludeProductIds={uniqueIds}
          className={index === 0 ? "!mt-0" : undefined}
        />
      ))}
    </div>
  );
}
