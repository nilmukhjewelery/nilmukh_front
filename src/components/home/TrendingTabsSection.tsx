"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Loader2 } from "lucide-react";
import { ProductCard } from "@/components/products/ProductCard";
import { useGetProducts } from "@/hooks/useProduct";
import { cn } from "@/lib/utils";

type TabKey = "trending" | "new" | "bestseller" | "under999";

const TABS: { key: TabKey; label: string }[] = [
  { key: "trending", label: "Trending" },
  { key: "new", label: "New Arrivals" },
  { key: "bestseller", label: "Best Sellers" },
  { key: "under999", label: "Under ₹999" },
];

export function TrendingTabsSection() {
  const [activeTab, setActiveTab] = useState<TabKey>("trending");

  const queryParams = useMemo(() => {
    switch (activeTab) {
      case "new":
        return { limit: 8, sort_by: "created_at" as const };
      case "bestseller":
        return { limit: 8, sort_by: "best_seller" as const };
      case "under999":
        return { limit: 8, max_price: 999 };
      case "trending":
      default:
        return { limit: 8, sort_by: "random" as const };
    }
  }, [activeTab]);

  const { data: products = [], isLoading } = useGetProducts(queryParams);

  return (
    <section className="bg-white py-6 sm:py-8" aria-labelledby="trending-tabs-heading">
      <div className="mx-auto  px-3 sm:px-4 lg:px-6">
        {/* Header */}
        <div className="mb-2 text-center sm:mb-2.5">
          <p className="text-[9.5px] font-semibold tracking-[0.2em] text-[#8C6830] uppercase">
            Curated Discovery
          </p>
          <h2
            id="trending-tabs-heading"
            className="mt-0.5 font-serif text-xl sm:text-2xl font-light tracking-tight text-[#161616]"
          >
            Trending Right Now
          </h2>
          <p className="mt-0.5 text-[11px] text-[#78726A]">
            The most-coveted jewellery pieces of the season.
          </p>
        </div>

        {/* Tab Filters */}
        <div className="mb-3 sm:mb-4 flex items-center justify-center gap-1 sm:gap-1.5 overflow-x-auto pb-1">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  "shrink-0 rounded-full px-3.5 py-1 text-[10px] font-semibold tracking-[0.12em] uppercase transition-all duration-200",
                  isActive
                    ? "bg-[#161616] text-white shadow-xs"
                    : "border border-[#EFE9DF] bg-white text-[#5A544E] hover:border-[#8C6830] hover:text-[#161616]",
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Product Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="size-6 animate-spin text-[#8C6830]" />
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-2 sm:gap-2 lg:grid-cols-4">
            {products.slice(0, 8).map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                index={index}
                layout="grid"
              />
            ))}
          </div>
        ) : (
          <p className="py-6 text-center text-xs text-[#78726A]">
            No products found in this category.
          </p>
        )}

        {/* View All CTA */}
        <div className="mt-4 flex justify-center sm:mt-5">
          <Link
            href="/shop"
            className="group inline-flex h-8 items-center gap-1.5 rounded-full border border-[#161616] bg-transparent px-6 text-[10.5px] font-semibold tracking-[0.12em] text-[#161616] uppercase transition-colors hover:bg-[#161616] hover:text-white"
          >
            <span>View All Trending</span>
            <ArrowRight className="size-3 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}
