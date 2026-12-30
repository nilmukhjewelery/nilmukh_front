"use client";

import { useMemo, useState } from "react";
import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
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
    <section className="site-section bg-white" aria-labelledby="trending-tabs-heading">
      <div className="site-container">
        {/* Header */}
        <div className="mb-4 text-center sm:mb-5">
          {/* <p className="site-eyebrow">
            Curated Discovery
          </p> */}
          <h2
            id="trending-tabs-heading"
            className="site-heading"
          >
            {/* Trending Right Now */}
            Trending Jewellery
          </h2>
        </div>

        {/* Tab Filters */}
        <div className="mb-5 flex items-center justify-start gap-2 overflow-x-auto pb-1 eyoliz-scrollbar-hide sm:mb-6 sm:justify-center">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  "shrink-0 rounded-full px-4 py-2 text-[11px] font-semibold tracking-[0.12em] uppercase transition-all duration-200",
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
          <div className="flex items-center justify-center py-12">
            <NilmukhLoader className="size-6 text-[#8C6830]"/>
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-4 lg:gap-3.5">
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
          <p className="py-10 text-center text-sm text-[#78726A]">
            No products found in this category.
          </p>
        )}

        {/* View All CTA */}
        <div className="mt-6 flex justify-center sm:mt-7">
          <Link
            href="/shop"
            className="group inline-flex h-10 items-center gap-2 rounded-full border border-[#161616] bg-transparent px-7 text-[11px] font-semibold tracking-[0.14em] text-[#161616] uppercase transition-colors hover:bg-[#161616] hover:text-white"
          >
            <span>View All Trending</span>
            <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}
