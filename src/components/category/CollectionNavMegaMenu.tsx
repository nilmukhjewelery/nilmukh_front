"use client";

import Link from "next/link";
import {
  NilmukhChevronRightIcon as ChevronRight,
} from "@/components/shared/NilmukhIcons";
import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import type { CollectionNavItem } from "@/types/ProductCategory";
import {
  mapCollectionsToRailItems,
  useGetCollections,
} from "@/hooks/useCollections";
import { useGetProductTypes } from "@/hooks/useProductTypes";
import {
  buildShopFiltersUrl,
  buildTypeFiltersUrl,
  type CollectionSlug,
} from "@/lib/collectionRoutes";
import { getCategoryPrimaryImage } from "@/lib/categoryImage";
import { cn } from "@/lib/utils";
import { PRODUCT_JEWEL_SHAPE_SM } from "@/components/products/productJewelShape";
import type { EcommerceCollection } from "@/types/Collection";

/** Visible collection rows before the left list scrolls. */
const LEFT_COLLECTION_VISIBLE = 5;
const LEFT_ROW_HEIGHT_PX = 52;

function isLinkActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function filterCollectionsForType(
  collections: EcommerceCollection[],
  categoryTypeId: string | null,
  isTypeMenu: boolean,
): EcommerceCollection[] {
  if (!isTypeMenu) return collections;

  return collections
    .map((collection) => ({
      ...collection,
      categories: (collection.categories ?? []).filter(
        (category) =>
          category.slug
          && (!categoryTypeId || category.category_type_id === categoryTypeId),
      ),
    }))
    .filter((collection) => collection.categories.length > 0);
}

type CollectionNavMegaMenuProps = {
  item: CollectionNavItem;
  open: boolean;
  pathname: string;
  onClose: () => void;
};

export function CollectionNavMegaMenu({
  item,
  open,
  pathname,
  onClose,
}: CollectionNavMegaMenuProps) {
  const { data: collections = [], isLoading } = useGetCollections(undefined, {
    enabled: open,
  });
  const { data: productTypes = [] } = useGetProductTypes({ enabled: open });
  const [activeCollectionId, setActiveCollectionId] = useState<string | null>(null);

  const categoryTypeId = useMemo(() => {
    if (!item.productType) return null;
    return productTypes.find((type) => type.slug === item.productType)?.id ?? item.id;
  }, [item.id, item.productType, productTypes]);

  const menuCollections = useMemo(() => {
    if (item.productType) {
      return filterCollectionsForType(collections, categoryTypeId, true);
    }
    const match = collections.find((row) => row.id === item.id);
    return match ? [match] : [];
  }, [categoryTypeId, collections, item.id, item.productType]);

  const collectionImages = useMemo(
    () => mapCollectionsToRailItems(menuCollections),
    [menuCollections],
  );

  useEffect(() => {
    if (!open) {
      setActiveCollectionId(null);
      return;
    }
    if (menuCollections.length === 0) {
      setActiveCollectionId(null);
      return;
    }
    setActiveCollectionId((current) => {
      if (current && menuCollections.some((row) => row.id === current)) {
        return current;
      }
      return menuCollections[0]?.id ?? null;
    });
  }, [menuCollections, open]);

  const activeCollection = useMemo(
    () => menuCollections.find((row) => row.id === activeCollectionId) ?? null,
    [activeCollectionId, menuCollections],
  );

  const activeCategories = useMemo(
    () => (activeCollection?.categories ?? []).filter((category) => category.slug),
    [activeCollection],
  );

  if (!open) return null;

  const collectionHrefFor = (collectionSlug: string) =>
    item.productType
      ? buildTypeFiltersUrl({
          typeSlug: item.productType as CollectionSlug,
          collectionSlug,
        })
      : buildShopFiltersUrl({ collectionSlug });

  const categoryHrefFor = (collectionSlug: string, categorySlug: string | null) =>
    item.productType
      ? buildTypeFiltersUrl({
          typeSlug: item.productType as CollectionSlug,
          collectionSlug,
          categorySlug,
        })
      : buildShopFiltersUrl({
          collectionSlug,
          categorySlug,
        });

  return (
    <div
      className="absolute inset-x-0 top-full z-40 border-t border-eyoliz-beige/80 bg-eyoliz-white shadow-[0_16px_48px_rgba(17,17,17,0.1)] animate-in fade-in slide-in-from-top-1 duration-200"
      role="menu"
    >
      <div className="eyoliz-gold-line h-px w-full opacity-70" />

      <div className="mx-auto max-w-[1440px] px-4 py-3 lg:px-8 lg:py-3.5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <Link 
prefetch={false} 
            href={item.href}
            onClick={onClose}
            className="group inline-flex min-w-0 items-center gap-2 rounded-lg border border-eyoliz-beige/80 bg-eyoliz-ivory/50 px-3 py-1.5 transition-colors hover:border-eyoliz-gold/50 hover:bg-eyoliz-champagne/40"
          >
            <span className="text-[10px] font-medium tracking-[0.14em] text-eyoliz-gold-dark uppercase">
              All {item.label}
            </span>
            <ChevronRight
              className="size-3.5 text-eyoliz-gold-dark transition-transform group-hover:translate-x-0.5"
              strokeWidth={1.75}
            />
          </Link>
          <p className="hidden text-[11px] text-eyoliz-black/45 sm:block">
            Collection → Category
          </p>
        </div>

        {isLoading ? (
          <div className="flex items-center gap-2 py-5 text-sm text-eyoliz-black/50">
            <NilmukhLoader className="size-4 text-eyoliz-gold-dark"/>
            Loading collections…
          </div>
        ) : menuCollections.length === 0 ? (
          <p className="py-4 text-sm text-eyoliz-black/50">
            No collections available for {item.label}.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(220px,280px)_1fr] md:gap-4">
            {/* Left: collections (5 visible, then scroll) */}
            <div className="min-w-0 border border-eyoliz-beige/70 bg-eyoliz-ivory/30 md:border-r-0 md:rounded-l-lg">
              <p className="border-b border-eyoliz-beige/70 px-3 py-2 text-[10px] font-medium tracking-[0.14em] text-eyoliz-gold-dark uppercase">
                Collections
              </p>
              <ul
                className="overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]"
                style={{
                  maxHeight: LEFT_COLLECTION_VISIBLE * LEFT_ROW_HEIGHT_PX,
                }}
              >
                {menuCollections.map((collection) => {
                  const cover = collectionImages.find((row) => row.id === collection.id);
                  const imageSrc = cover
                    ? getCategoryPrimaryImage(cover)
                    : getCategoryPrimaryImage({
                        images: collection.categories?.[0]?.images ?? [],
                      });
                  const isActive = collection.id === activeCollectionId;

                  return (
                    <li key={collection.id} className="border-b border-eyoliz-beige/50 last:border-b-0">
                      <button
                        type="button"
                        onClick={() => setActiveCollectionId(collection.id)}
                        onMouseEnter={() => setActiveCollectionId(collection.id)}
                        className={cn(
                          "flex h-[52px] w-full items-center gap-2.5 px-2.5 text-left transition-colors",
                          isActive
                            ? "bg-eyoliz-champagne/70"
                            : "hover:bg-eyoliz-champagne/35",
                        )}
                      >
                        <span
                          className={cn(
                            "relative size-9 shrink-0 overflow-hidden bg-eyoliz-white",
                            PRODUCT_JEWEL_SHAPE_SM,
                          )}
                        >
                          <Image
                            src={imageSrc}
                            alt={collection.name}
                            fill
                            sizes="36px"
                            className="object-cover"
                            unoptimized={imageSrc.startsWith("http")}
                          />
                        </span>
                        <span
                          className={cn(
                            "min-w-0 flex-1 truncate text-[12px] font-semibold tracking-[0.08em] uppercase",
                            isActive ? "text-eyoliz-gold-dark" : "text-eyoliz-black/85",
                          )}
                        >
                          {collection.name}
                        </span>
                        <ChevronRight
                          className={cn(
                            "size-3.5 shrink-0",
                            isActive ? "text-eyoliz-gold-dark" : "text-eyoliz-black/25",
                          )}
                          strokeWidth={1.75}
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Right: categories for selected collection */}
            <div className="min-w-0 border border-eyoliz-beige/70 bg-eyoliz-white md:rounded-r-lg">
              <div className="flex items-center justify-between gap-2 border-b border-eyoliz-beige/70 px-3 py-2">
                <p className="truncate text-[10px] font-medium tracking-[0.14em] text-eyoliz-gold-dark uppercase">
                  {activeCollection?.name ?? "Categories"}
                </p>
                {activeCollection ? (
                  <Link 
prefetch={false} 
                    href={collectionHrefFor(activeCollection.slug)}
                    onClick={onClose}
                    className="shrink-0 text-[10px] tracking-wide text-eyoliz-black/45 uppercase hover:text-eyoliz-gold-dark"
                  >
                    View all
                  </Link>
                ) : null}
              </div>

              {activeCategories.length === 0 ? (
                <p className="px-3 py-6 text-sm text-eyoliz-black/50">
                  No categories in this collection.
                </p>
              ) : (
                <div className="grid max-h-[min(52vh,420px)] grid-cols-2 gap-2 overflow-y-auto p-2.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                  {activeCategories.map((category) => {
                    const href = categoryHrefFor(
                      activeCollection!.slug,
                      category.slug,
                    );
                    const active = isLinkActive(pathname, href);
                    const imageSrc = getCategoryPrimaryImage({
                      images: category.images ?? [],
                    });

                    return (
                      <Link 
prefetch={false} 
                        key={category.id}
                        href={href}
                        onClick={onClose}
                        className={cn(
                          "group flex items-center gap-2.5 border border-eyoliz-beige/80 bg-eyoliz-ivory/40 p-2 transition-colors hover:border-eyoliz-gold/50 hover:bg-eyoliz-champagne/35",
                          PRODUCT_JEWEL_SHAPE_SM,
                          active && "border-eyoliz-gold/60 bg-eyoliz-champagne/50",
                        )}
                      >
                        <span
                          className={cn(
                            "relative size-11 shrink-0 overflow-hidden bg-eyoliz-white",
                            PRODUCT_JEWEL_SHAPE_SM,
                          )}
                        >
                          <Image
                            src={imageSrc}
                            alt={category.name}
                            fill
                            sizes="44px"
                            className="object-cover"
                            unoptimized={imageSrc.startsWith("http")}
                          />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="line-clamp-2 text-[12px] font-medium text-eyoliz-black group-hover:text-eyoliz-gold-dark">
                            {category.name}
                          </span>
                          <span className="mt-0.5 inline-flex items-center gap-0.5 text-[10px] tracking-wide text-eyoliz-gold-dark uppercase opacity-0 transition-opacity group-hover:opacity-100">
                            Shop
                            <ArrowRight className="size-2.5" strokeWidth={2} />
                          </span>
                        </span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
