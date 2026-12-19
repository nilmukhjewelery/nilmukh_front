import { CategoryProductsPage } from "@/components/category/CategoryProductsPage";
import type { CategorySlug } from "@/data/categoryPages";

type CollectionProductsPageProps = {
  category: CategorySlug;
  categoryPath?: string[];
};

export function CollectionProductsPage({
  category,
  categoryPath = [],
}: CollectionProductsPageProps) {
  return (
    <CategoryProductsPage category={category} categoryPath={categoryPath} />
  );
}
