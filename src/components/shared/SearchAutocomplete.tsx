"use client";

import Image from "next/image";
import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import {
  NilmukhSearchIcon as Search,
  NilmukhCloseIcon as X,
} from "@/components/shared/NilmukhIcons";
import { PRODUCT_JEWEL_SHAPE_SM } from "@/components/products/productJewelShape";
import { useSearchSuggestions } from "@/hooks/useSearchSuggestions";
import { resolveFileUrl } from "@/lib/mapProduct";
import { getProductHref } from "@/lib/productSlug";
import { buildSearchUrl } from "@/lib/searchRoutes";
import { cn } from "@/lib/utils";

const MIN_QUERY_LENGTH = 2;

/** History state flag for the mobile search overlay (browser / UI back). */
export const MOBILE_SEARCH_HISTORY_KEY = "nilmukhMobileSearch";

function shouldReplaceForMobileSearchNav(): boolean {
  if (typeof window === "undefined") return false;
  const state = window.history.state as Record<string, unknown> | null;
  return Boolean(state?.[MOBILE_SEARCH_HISTORY_KEY]);
}

function useDebouncedValue<T>(value: T, delayMs = 280): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}

type SearchAutocompleteProps = {
  className?: string;
  inputClassName?: string;
  autoFocus?: boolean;
  showCloseButton?: boolean;
  variant?: "desktop" | "mobile";
  /** Back / Escape — close overlay (may use history.back). */
  onClose?: () => void;
  /** Close UI only before navigating away (no history.back). */
  onDismiss?: () => void;
  placeholder?: string;
};

export function SearchAutocomplete({
  className,
  inputClassName,
  autoFocus = false,
  showCloseButton = false,
  variant = "desktop",
  onClose,
  onDismiss,
  placeholder = "Search pendants, earrings, necklaces...",
}: SearchAutocompleteProps) {
  const isMobile = variant === "mobile";
  const router = useRouter();
  const listboxId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(isMobile);
  const [activeIndex, setActiveIndex] = useState(-1);

  const trimmedQuery = query.trim();
  const debouncedQuery = useDebouncedValue(trimmedQuery);
  const isQuerySynced = debouncedQuery === trimmedQuery;
  const hasMinQuery = trimmedQuery.length >= MIN_QUERY_LENGTH;

  const { data: suggestions = [], isFetching } = useSearchSuggestions(debouncedQuery, {
    enabled: open && hasMinQuery && isQuerySynced,
  });

  const isLoading = hasMinQuery && (!isQuerySynced || isFetching);
  const showResults = isMobile ? open && hasMinQuery : open && hasMinQuery;

  useEffect(() => {
    if (autoFocus) {
      const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [autoFocus]);

  useEffect(() => {
    setActiveIndex(-1);
  }, [debouncedQuery, suggestions.length]);

  useEffect(() => {
    if (!open || isMobile) return undefined;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (rootRef.current?.contains(event.target as Node)) return;
      setOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown, { passive: true });
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
    };
  }, [isMobile, open]);

  const dismissForNavigate = useCallback(() => {
    setOpen(false);
    setQuery("");
    (onDismiss ?? onClose)?.();
  }, [onClose, onDismiss]);

  const goToSearch = useCallback(
    (value: string) => {
      const next = value.trim();
      if (!next) return;
      const href = buildSearchUrl(next);
      const replace = shouldReplaceForMobileSearchNav();
      dismissForNavigate();
      if (replace) router.replace(href);
      else router.push(href);
    },
    [dismissForNavigate, router],
  );

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    goToSearch(trimmedQuery);
  };

  const handleSelectProduct = () => {
    dismissForNavigate();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      if (isMobile) {
        onClose?.();
      } else {
        setOpen(false);
      }
      return;
    }

    if (!showResults || suggestions.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % suggestions.length);
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => (index <= 0 ? suggestions.length - 1 : index - 1));
      return;
    }

    if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault();
      const item = suggestions[activeIndex];
      if (item) {
        const href = getProductHref(item);
        const replace = shouldReplaceForMobileSearchNav();
        handleSelectProduct();
        if (replace) router.replace(href);
        else router.push(href);
      }
    }
  };

  const resultsList = (
    <ul
      id={listboxId}
      role="listbox"
      aria-label="Search suggestions"
      className={cn(
        "py-1",
        isMobile ? "flex-1 overflow-y-auto" : "max-h-[min(420px,60vh)] overflow-y-auto",
      )}
    >
      {isLoading ? (
        <li className="flex items-center justify-center gap-2 px-4 py-6 text-sm text-eyoliz-black/50">
          <NilmukhLoader className="size-4 text-eyoliz-gold-dark"/>
          Searching…
        </li>
      ) : suggestions.length > 0 ? (
        suggestions.map((item, index) => {
          const imageSrc = resolveFileUrl(item.image);
          const isActive = index === activeIndex;

          return (
            <li key={item.id} role="option" aria-selected={isActive}>
              <Link
                prefetch={false}
                href={getProductHref(item)}
                replace={shouldReplaceForMobileSearchNav()}
                onClick={handleSelectProduct}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 transition-colors",
                  isActive
                    ? "bg-eyoliz-champagne/70"
                    : "hover:bg-eyoliz-champagne/45 active:bg-eyoliz-champagne/70",
                )}
              >
                <div
                  className={cn(
                    "relative size-11 shrink-0 overflow-hidden bg-eyoliz-ivory p-px",
                    PRODUCT_JEWEL_SHAPE_SM,
                  )}
                >
                  <div className={cn("relative size-full overflow-hidden bg-eyoliz-ivory", PRODUCT_JEWEL_SHAPE_SM)}>
                    <Image
                      src={imageSrc}
                      alt=""
                      fill
                      sizes="44px"
                      className="object-cover"
                    />
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-eyoliz-black">
                    {item.label}
                  </p>
                  {item.category_name ? (
                    <p className="mt-0.5 truncate text-xs text-eyoliz-gold-dark">
                      in {item.category_name}
                    </p>
                  ) : null}
                </div>
              </Link>
            </li>
          );
        })
      ) : (
        <li className="px-4 py-5 text-center text-sm text-eyoliz-black/45">
          No products found for &ldquo;{trimmedQuery}&rdquo;
        </li>
      )}
    </ul>
  );

  const viewAllButton = trimmedQuery && !isLoading ? (
    <button
      type="button"
      onClick={() => goToSearch(trimmedQuery)}
      className="w-full shrink-0 border-t border-eyoliz-beige/70 px-4 py-3 text-left text-sm font-medium text-eyoliz-gold-dark transition-colors hover:bg-eyoliz-champagne/40 active:bg-eyoliz-champagne/55"
    >
      View all results for &ldquo;{trimmedQuery}&rdquo;
    </button>
  ) : null;

  return (
    <div
      ref={rootRef}
      className={cn(
        "w-full",
        isMobile ? "flex min-h-0 flex-1 flex-col" : "relative",
        className,
      )}
    >
      <form onSubmit={handleSubmit} className={cn(isMobile && "shrink-0")}>
        <div className="flex items-center gap-2">
          {isMobile ? (
            <button
              type="button"
              onClick={onClose}
              aria-label="Back"
              className="flex size-10 shrink-0 items-center justify-center text-eyoliz-black/70"
            >
              <ArrowLeft className="size-5" strokeWidth={1.5} />
            </button>
          ) : null}

          <div
            className={cn(
              "group/search min-w-0 flex-1 rounded-full border border-[#EFE9DF] bg-[#FAF7F2]/60 transition-all duration-200",
              "hover:border-[#8C6830]/40 focus-within:border-[#161616] focus-within:bg-white focus-within:shadow-[0_4px_16px_rgba(22,22,22,0.06)]",
            )}
          >
            <div className="relative flex items-center rounded-full">
              <Search
                className="pointer-events-none ml-4 mr-2.5 size-4 shrink-0 text-neutral-400 transition-colors group-focus-within/search:text-[#161616]"
                strokeWidth={1.75}
              />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setOpen(true);
                }}
                onFocus={() => setOpen(true)}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                role="combobox"
                aria-expanded={showResults}
                aria-controls={showResults ? listboxId : undefined}
                aria-autocomplete="list"
                autoComplete="off"
                enterKeyHint="search"
                className={cn(
                  "h-10 w-full min-w-0 flex-1 bg-transparent pr-3 text-[13px] text-[#161616] outline-none focus:outline-none focus:ring-0 focus:shadow-none placeholder:text-neutral-400 [&::-webkit-search-cancel-button]:hidden",
                  inputClassName,
                )}
              />
              {showCloseButton && query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="mr-1 flex size-7 shrink-0 items-center justify-center text-eyoliz-black/40 transition-colors hover:text-eyoliz-black"
                >
                  <X className="size-4" strokeWidth={1.5} />
                </button>
              ) : null}
              {/* {!isMobile ? (
                <button
                  type="submit"
                  aria-label="Search"
                  className="mr-1 flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-[#161616] px-3.5 text-[10.5px] font-semibold tracking-[0.12em] text-white uppercase transition-colors hover:bg-[#8C6830] sm:px-4"
                >
                  <Search className="size-3.5" strokeWidth={2} />
                  <span className="hidden sm:inline">Search</span>
                </button>
              ) : null} */}
            </div>
          </div>
        </div>
      </form>

      {isMobile ? (
        showResults ? (
          <div className="mt-2 flex min-h-0 flex-1 flex-col overflow-hidden bg-white">
            {resultsList}
            {viewAllButton}
          </div>
        ) : (
          <p className="mt-6 px-2 text-center text-sm text-eyoliz-black/40">
            Type at least 2 characters to search
          </p>
        )
      ) : null}

      {!isMobile && showResults ? (
        <div className="absolute top-[calc(100%+8px)] right-0 left-0 z-120 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-[0_12px_36px_rgba(0,0,0,0.08)]">
          {resultsList}
          {viewAllButton}
        </div>
      ) : null}
    </div>
  );
}
