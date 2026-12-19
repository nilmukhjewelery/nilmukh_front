"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronRight } from "lucide-react";
import type { CollectionNavItem } from "@/types/ProductCategory";
import type {
  CollectionMappedCategory,
  EcommerceCollection,
} from "@/types/Collection";
import { useGetCollections } from "@/hooks/useCollections";
import { useGetProductTypes } from "@/hooks/useProductTypes";
import {
  buildShopFiltersUrl,
  buildTypeFiltersUrl,
  type CollectionSlug,
} from "@/lib/collectionRoutes";
import { cn } from "@/lib/utils";

type CollectionMobileNavProps = {
  items: CollectionNavItem[];
  pathname: string;
  onNavigate: () => void;
};

export function CollectionMobileNav({
  items,
  pathname,
  onNavigate,
}: CollectionMobileNavProps) {
  const [openType, setOpenType] = useState<string | null>(null);
  const [openCollection, setOpenCollection] = useState<string | null>(null);
  const { data: collectionsData } = useGetCollections();
  const collections: EcommerceCollection[] = collectionsData ?? [];
  const { data: productTypes = [] } = useGetProductTypes();

  const typeIdBySlug = useMemo(() => {
    const map = new Map<string, string>();
    for (const type of productTypes) {
      if (type.slug) map.set(type.slug, type.id);
    }
    return map;
  }, [productTypes]);

  return (
    <ul className="overflow-hidden rounded-xl border border-eyoliz-beige/80 bg-eyoliz-white">
      {items.map((item, index) => {
        const isTypeOpen = openType === item.slug;
        const isActive =
          pathname === item.href || pathname.startsWith(`${item.href}/`);
        const categoryTypeId = item.productType
          ? (typeIdBySlug.get(item.productType) ?? item.id)
          : null;

        const typeCollections = collections
          .map((collection: EcommerceCollection) => ({
            ...collection,
            categories: (collection.categories ?? []).filter(
              (category: CollectionMappedCategory) =>
                !!category.slug
                && (
                  !item.productType
                  || !categoryTypeId
                  || category.category_type_id === categoryTypeId
                ),
            ),
          }))
          .filter((collection: EcommerceCollection) =>
            item.productType ? collection.categories.length > 0 : true,
          );

        return (
          <li
            key={item.id}
            className={cn(index > 0 && "border-t border-eyoliz-beige/70")}
          >
            <div
              className={cn(
                "flex items-center gap-1 transition-colors",
                isActive || isTypeOpen ? "bg-eyoliz-champagne/35" : "bg-transparent",
              )}
            >
              <Link 
prefetch={false} 
                href={item.href}
                onClick={onNavigate}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "min-w-0 flex-1 px-4 py-3.5 text-sm font-medium tracking-[0.14em] uppercase transition-colors",
                  isActive
                    ? "text-eyoliz-gold-dark"
                    : "text-eyoliz-black/85 hover:text-eyoliz-gold-dark",
                )}
              >
                {item.label}
              </Link>
              <button
                type="button"
                aria-label={`Expand ${item.label}`}
                aria-expanded={isTypeOpen}
                onClick={() => {
                  setOpenType(isTypeOpen ? null : item.slug);
                  setOpenCollection(null);
                }}
                className="mr-1.5 flex size-9 shrink-0 items-center justify-center rounded-full text-eyoliz-black/40 transition-colors hover:bg-eyoliz-champagne/60 hover:text-eyoliz-gold-dark"
              >
                <ChevronRight
                  className={cn(
                    "size-4 transition-transform duration-200",
                    isTypeOpen && "rotate-90",
                  )}
                />
              </button>
            </div>

            {isTypeOpen ? (
              <div className="border-t border-eyoliz-beige/60 bg-eyoliz-ivory/50 px-2 py-2">
                {typeCollections.length === 0 ? (
                  <p className="px-2.5 py-2 text-sm text-eyoliz-black/45">
                    No collections available.
                  </p>
                ) : (
                  <ul className="space-y-1">
                    {typeCollections.map((collection) => {
                      const collectionOpen = openCollection === collection.slug;
                      const collectionHref = item.productType
                        ? buildTypeFiltersUrl({
                            typeSlug: item.productType as CollectionSlug,
                            collectionSlug: collection.slug,
                          })
                        : buildShopFiltersUrl({
                            collectionSlug: collection.slug,
                          });

                      return (
                        <li key={collection.id}>
                          <div className="flex items-center gap-1 rounded-lg">
                            <Link 
prefetch={false} 
                              href={collectionHref}
                              onClick={onNavigate}
                              className="min-w-0 flex-1 px-2.5 py-2 text-sm font-medium tracking-wide text-eyoliz-black/80 uppercase hover:text-eyoliz-gold-dark"
                            >
                              {collection.name}
                            </Link>
                            <button
                              type="button"
                              aria-label={`Expand ${collection.name} categories`}
                              aria-expanded={collectionOpen}
                              onClick={() =>
                                setOpenCollection(
                                  collectionOpen ? null : collection.slug,
                                )
                              }
                              className="mr-1 flex size-8 shrink-0 items-center justify-center rounded-full text-eyoliz-black/35 hover:bg-eyoliz-champagne/70 hover:text-eyoliz-gold-dark"
                            >
                              <ChevronRight
                                className={cn(
                                  "size-3.5 transition-transform duration-200",
                                  collectionOpen && "rotate-90",
                                )}
                              />
                            </button>
                          </div>

                          {collectionOpen ? (
                            <ul className="mb-1 ml-2 space-y-0.5 border-l border-eyoliz-beige/80 pl-2">
                              {collection.categories.map((category) => {
                                const href = item.productType
                                  ? buildTypeFiltersUrl({
                                      typeSlug: item.productType as CollectionSlug,
                                      collectionSlug: collection.slug,
                                      categorySlug: category.slug,
                                    })
                                  : buildShopFiltersUrl({
                                      collectionSlug: collection.slug,
                                      categorySlug: category.slug,
                                    });
                                const categoryActive =
                                  pathname === href
                                  || pathname.startsWith(`${href}?`);

                                return (
                                  <li key={category.id}>
                                    <Link 
prefetch={false} 
                                      href={href}
                                      onClick={onNavigate}
                                      className={cn(
                                        "block rounded-lg px-2.5 py-2 text-sm transition-colors",
                                        categoryActive
                                          ? "bg-eyoliz-champagne/60 font-medium text-eyoliz-gold-dark"
                                          : "text-eyoliz-black/70 hover:bg-eyoliz-ivory hover:text-eyoliz-gold-dark",
                                      )}
                                    >
                                      {category.name}
                                    </Link>
                                  </li>
                                );
                              })}
                            </ul>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
