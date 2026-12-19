import type { EcommerceProductCategory } from "@/types/ProductCategory";
import { CategoryCard } from "@/components/category/CategoryCard";
import { cn } from "@/lib/utils";

type CategoryCardItem = {
  category: EcommerceProductCategory;
  href: string;
};

type CategoryCardsSectionProps = {
  title: string;
  description?: string;
  items: CategoryCardItem[];
  className?: string;
};

export function CategoryCardsSection({
  title,
  description,
  items,
  className,
}: CategoryCardsSectionProps) {
  if (items.length === 0) return null;

  return (
    <section className={cn("mb-3 sm:mb-4", className)}>
      <div className="mb-2 sm:mb-3">
        <p className="text-[10px] font-medium tracking-widest text-eyoliz-gold-dark uppercase">
          {title}
        </p>
        {description ? (
          <p className="mt-0.5 hidden max-w-2xl text-xs text-eyoliz-black/55 sm:block sm:text-sm">
            {description}
          </p>
        ) : null}
      </div>
      <div className="grid grid-cols-2 gap-1 sm:gap-1 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-5">
        {items.map(({ category, href }) => (
          <CategoryCard key={category.id} category={category} href={href} />
        ))}
      </div>
    </section>
  );
}
