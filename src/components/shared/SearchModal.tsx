"use client";

import { useRouter } from "next/navigation";
import {
  NilmukhGemIcon as Sparkles,
  NilmukhCloseIcon as X,
} from "@/components/shared/NilmukhIcons";
import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
import { useEffect, useMemo, useRef, useState } from "react";
import { Search } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  PRODUCT_JEWEL_SHAPE,
  PRODUCT_JEWEL_SHAPE_MD,
  PRODUCT_JEWEL_SHAPE_SM,
} from "@/components/products/productJewelShape";
import { JewelFilterButton } from "@/components/shared/JewelFilterButton";
import { useGetCollections } from "@/hooks/useCollections";
import { buildSearchUrl } from "@/lib/searchRoutes";
import { buildShopFiltersUrl } from "@/lib/collectionRoutes";
import type { EcommerceCollection } from "@/types/Collection";
import { cn } from "@/lib/utils";

function buildCollectionUrl(collection: EcommerceCollection): string | null {
  const slug = collection.slug?.trim();
  if (!slug) return null;
  return buildShopFiltersUrl({ collectionSlug: slug });
}

type SearchModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function SearchModal({ open, onOpenChange }: SearchModalProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const trimmedQuery = query.trim();

  const { data: collections = [], isLoading: collectionsLoading } =
    useGetCollections(undefined, { enabled: open });

  const collectionChips = useMemo(
    () => collections.filter((collection) => collection.slug?.trim()),
    [collections],
  );

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }

    const timer = window.setTimeout(() => inputRef.current?.focus(), 80);
    return () => window.clearTimeout(timer);
  }, [open]);

  const handleClose = () => onOpenChange(false);

  const goToSearch = (value: string) => {
    const next = value.trim();
    if (!next) return;
    handleClose();
    router.push(buildSearchUrl(next));
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    goToSearch(trimmedQuery);
  };

  const handleCollectionClick = (collection: EcommerceCollection) => {
    const url = buildCollectionUrl(collection);
    handleClose();
    if (url) {
      router.push(url);
    } else {
      goToSearch(collection.name);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className={cn(
          "gap-0 overflow-visible border-0 bg-transparent p-0 shadow-none ring-0",
          "top-[8%] left-1/2 w-[calc(100vw-1.5rem)] max-w-lg -translate-x-1/2 translate-y-0",
          "sm:top-[10%] sm:max-w-xl",
          "data-open:slide-in-from-top-6 data-open:fade-in-0 data-open:zoom-in-100",
        )}
      >
        <div
          className={cn(
            "bg-eyoliz-gold/55 p-px drop-shadow-[0_24px_64px_rgba(17,17,17,0.2)]",
            PRODUCT_JEWEL_SHAPE,
          )}
        >
          <div
            className={cn(
              "overflow-hidden bg-eyoliz-white",
              PRODUCT_JEWEL_SHAPE,
            )}
          >
            <div className="relative border-b border-eyoliz-beige/70 bg-eyoliz-cream/40 px-4 py-4 sm:px-6 sm:py-5">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(22,22,22,0.18)_0%,transparent_60%)]" />

              <div className="relative flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-medium tracking-[0.2em] text-eyoliz-gold-dark uppercase">
                    nilmukh
                  </p>
                  <DialogTitle className="mt-1 font-serif text-lg text-eyoliz-black sm:text-xl">
                    Search Collection
                  </DialogTitle>
                </div>
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Close search"
                  className={cn(
                    "group flex size-8 shrink-0 p-px transition-colors",
                    PRODUCT_JEWEL_SHAPE_SM,
                    "bg-eyoliz-beige/90 hover:bg-eyoliz-gold/60",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-full items-center justify-center bg-eyoliz-white text-eyoliz-black/60 transition-colors group-hover:bg-eyoliz-champagne group-hover:text-eyoliz-black",
                      PRODUCT_JEWEL_SHAPE_SM,
                    )}
                  >
                    <X className="size-3.5" strokeWidth={1.5} />
                  </span>
                </button>
              </div>

              <form onSubmit={handleSubmit} className="relative mt-4 flex gap-2">
                <div
                  className={cn(
                    "min-w-0 flex-1 bg-eyoliz-gold/45 p-px",
                    PRODUCT_JEWEL_SHAPE_MD,
                  )}
                >
                  <div
                    className={cn(
                      "relative bg-white",
                      PRODUCT_JEWEL_SHAPE_MD,
                    )}
                  >
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-eyoliz-gold-dark"
                      strokeWidth={1.5}
                    />
                    <input
                      ref={inputRef}
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search products, brands and more…"
                      className={cn(
                        "h-11 w-full bg-transparent pr-3 pl-10 text-sm text-eyoliz-black outline-none",
                        "placeholder:text-eyoliz-black/35 [&::-webkit-search-cancel-button]:hidden",
                        PRODUCT_JEWEL_SHAPE_MD,
                      )}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={!trimmedQuery}
                  className={cn(
                    "inline-flex h-11 shrink-0 items-center justify-center px-4 text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors",
                    "bg-eyoliz-pink-deep text-white hover:bg-eyoliz-gold-dark",
                    "disabled:cursor-not-allowed disabled:opacity-45",
                    PRODUCT_JEWEL_SHAPE_MD,
                  )}
                >
                  Search
                </button>
              </form>

              <p className="relative mt-3 text-[11px] text-eyoliz-black/45 sm:text-xs">
                Press Enter or Search to view all matching products on the results page.
              </p>
            </div>

            <div className="bg-eyoliz-ivory/50 px-4 py-4 sm:px-6 sm:py-5">
              <div className="flex items-center gap-1.5 text-eyoliz-black/50">
                <Sparkles className="size-3.5 text-eyoliz-gold-dark" strokeWidth={1.5} />
                <p className="text-[10px] font-medium tracking-[0.14em] uppercase sm:text-xs">
                  Popular collections
                </p>
              </div>
              {collectionsLoading ? (
                <div className="flex justify-center py-6">
                  <NilmukhLoader className="size-5 text-eyoliz-gold-dark"/>
                </div>
              ) : collectionChips.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {collectionChips.map((collection) => (
                    <JewelFilterButton
                      key={collection.id}
                      label={collection.name}
                      active={false}
                      compact={false}
                      onClick={() => handleCollectionClick(collection)}
                    />
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm text-eyoliz-black/45">
                  No collections available.
                </p>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
