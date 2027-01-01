"use client";

import Link from "next/link";
import {
  NilmukhChevronRightIcon as ChevronRight,
  NilmukhGemIcon as Gem,
  NilmukhShieldIcon as ShieldCheck,
  NilmukhBagIcon as ShoppingBag,
  NilmukhStarIcon as Star,
  NilmukhDeliveryIcon as Truck,
  NilmukhVideoIcon as Video,
} from "@/components/shared/NilmukhIcons";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, ClipboardList, Minus, Plus } from "lucide-react";
import { ProductGallery } from "@/components/products/ProductGallery";
// import { ProductBoxOptionPicker } from "@/components/products/ProductBoxOptionPicker";
import { ProductDetailStickyBar } from "@/components/products/ProductDetailStickyBar";
import { ProductLongDescription } from "@/components/products/ProductLongDescription";
// import { ProductSpecificationsModal } from "@/components/products/ProductSpecificationsModal";
import { ShareProductButton } from "@/components/products/ShareProductButton";
import { HeadingHighlight } from "@/components/shared/HeadingHighlight";
import { SectionSkeleton } from "@/components/shared/SectionSkeleton";
import { formatPrice } from "@/lib/formatPrice";
import { buildCollectionUrl } from "@/lib/collectionRoutes";
import { navigateBackOr } from "@/lib/navigateBackOr";
import {
  clearPreservedPdpScrollForSlug,
  peekPreservedPdpScroll,
} from "@/lib/productShuffleSeed";
import { useCartAddBurst } from "@/hooks/useCartAddBurst";
import { useInView } from "@/hooks/useInView";
import {
  setPdpFixedCartBarVisible,
  useProductDetailScrollChrome,
} from "@/hooks/useProductDetailScrollChrome";
import { useCart } from "@/provider/CartProvider";
import { productToAnalyticsItem, trackViewItem } from "@/lib/analytics";
import type { ProductDetail } from "@/types/ProductDetail";
import { cn } from "@/lib/utils";
import {
  PRODUCT_JEWEL_SHAPE_MD,
  PRODUCT_JEWEL_SHAPE_SM,
} from "@/components/products/productJewelShape";

const SimilarProductsSection = dynamic(
  () =>
    import("@/components/products/SimilarProductsSection").then((m) => ({
      default: m.SimilarProductsSection,
    })),
  { loading: () => <SectionSkeleton minHeight="min-h-[280px]" /> },
);

const SimilarCollectionProductsSection = dynamic(
  () =>
    import("@/components/products/SimilarCollectionProductsSection").then((m) => ({
      default: m.SimilarCollectionProductsSection,
    })),
  { loading: () => <SectionSkeleton minHeight="min-h-[320px]" /> },
);

const ProductReviewsSection = dynamic(
  () =>
    import("@/components/products/ProductReviewsSection").then((m) => ({
      default: m.ProductReviewsSection,
    })),
  { loading: () => <SectionSkeleton minHeight="min-h-[220px]" /> },
);

type ProductDetailPageViewProps = {
  product: ProductDetail;
};

function StarRating({ rating, size = "md" }: { rating: number; size?: "sm" | "md" }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={cn(
            size === "md" ? "size-4" : "size-3.5",
            i < Math.round(rating)
              ? "fill-eyoliz-gold text-eyoliz-gold"
              : "fill-eyoliz-beige text-eyoliz-beige",
          )}
          strokeWidth={0}
        />
      ))}
    </div>
  );
}

export function ProductDetailPageView({ product }: ProductDetailPageViewProps) {
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [qtyDraft, setQtyDraft] = useState("1");
  // const [specsOpen, setSpecsOpen] = useState(false);
  const { addToCart, getQuantity } = useCart();
  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.name ?? "");
  const defaultSize =
    product.sizes.find((s) => s.inStock)?.label ?? product.sizes[0]?.label ?? "";
  const [selectedSize, setSelectedSize] = useState(defaultSize);
  const defaultBoxQty =
    product.boxOptions.find((option) => option.inStock)?.qtyPerBox
    ?? product.boxOptions[0]?.qtyPerBox
    ?? 0;
  const [selectedBoxQty, setSelectedBoxQty] = useState(defaultBoxQty);

  const selectedBox = useMemo(
    () => product.boxOptions.find((option) => option.qtyPerBox === selectedBoxQty)
      ?? product.boxOptions[0],
    [product.boxOptions, selectedBoxQty],
  );

  const displayPrice = selectedBox?.price ?? product.price;
  const canPurchase = Boolean(selectedBox?.inStock);
  const maxBoxes = selectedBox?.boxCount ?? 0;
  const totalPieces =
    selectedBoxQty > 0 ? quantity * selectedBoxQty : quantity;

  const cartQuantity = getQuantity(
    product.id,
    selectedBoxQty > 0 ? selectedBoxQty : undefined,
  );

  useEffect(() => {
    trackViewItem(
      productToAnalyticsItem(
        {
          id: product.id,
          name: product.name,
          category: product.category,
          price: displayPrice,
        },
        1,
        selectedBoxQty > 0 ? `box_${selectedBoxQty}` : undefined,
      ),
      displayPrice,
    );
  }, [product.id, product.name, product.category, displayPrice, selectedBoxQty]);

  // Keep qty input in sync with cart (e.g. 20 already in cart → show 20)
  useEffect(() => {
    const next = cartQuantity > 0 ? cartQuantity : 1;
    const capped = maxBoxes > 0 ? Math.min(next, maxBoxes) : next;
    setQuantity(capped);
    setQtyDraft(String(capped));
  }, [product.id, selectedBoxQty, cartQuantity, maxBoxes]);

  const commitQuantity = useCallback(
    (raw: string) => {
      const parsed = Number.parseInt(raw.replace(/\D/g, ""), 10);
      let next = Number.isNaN(parsed) || parsed < 1 ? 1 : parsed;
      if (maxBoxes > 0) next = Math.min(maxBoxes, next);
      setQuantity(next);
      setQtyDraft(String(next));
    },
    [maxBoxes],
  );

  const backScroll =
    typeof window !== "undefined" ? peekPreservedPdpScroll(product.slug) : null;
  const isBackRestore = Boolean(backScroll?.productId || (backScroll && backScroll.y > 0));
  const [forceShowBottom] = useState(() => isBackRestore);
  // Always hide until scroll is applied — prevents layout footer flashing mid-page.
  const [reveal, setReveal] = useState(false);
  const bottomNodeRef = useRef<HTMLDivElement | null>(null);
  const restoredRef = useRef(false);

  useEffect(() => {
    // reset color/size when product changes; qty synced from cart above
    setSelectedColor(product.colors[0]?.name ?? "");
    setSelectedSize(
      product.sizes.find((s) => s.inStock)?.label ?? product.sizes[0]?.label ?? "",
    );
    setSelectedBoxQty(
      product.boxOptions.find((option) => option.inStock)?.qtyPerBox
        ?? product.boxOptions[0]?.qtyPerBox
        ?? 0,
    );
  }, [product.id]);

  useEffect(() => {
    const prev = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    return () => {
      window.history.scrollRestoration = prev;
    };
  }, []);

  const hasDiscount = product.originalPrice > displayPrice;
  const discount = hasDiscount
    ? Math.round(
        ((product.originalPrice - displayPrice) / product.originalPrice) * 100,
      )
    : 0;

  const { pagePadding } = useProductDetailScrollChrome();
  const { buttonRef, buttonPulseKey, spawnCartBurst, burstPortal, easeOut } =
    useCartAddBurst();
  const { ref: bottomInViewRef, inView: showBottomContent } = useInView({
    rootMargin: "80px 0px",
    triggerOnce: true,
  });
  const setBottomRef = useCallback(
    (el: HTMLDivElement | null) => {
      bottomNodeRef.current = el;
      bottomInViewRef(el);
    },
    [bottomInViewRef],
  );
  const showBottom = showBottomContent || forceShowBottom;

  // Back from similar: wait for the clicked card, then scroll once (no footer blink).
  useLayoutEffect(() => {
    if (restoredRef.current) return;

    const pending = peekPreservedPdpScroll(product.slug);
    if (!pending?.productId && !(pending && pending.y > 0)) {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      restoredRef.current = true;
      setReveal(true);
      return;
    }

    if (!showBottom) return;

    const finish = (el?: HTMLElement | null) => {
      if (el) {
        el.scrollIntoView({ block: "center", inline: "nearest", behavior: "auto" });
      } else if (pending.y > 0) {
        window.scrollTo({ top: pending.y, left: 0, behavior: "auto" });
      }
      clearPreservedPdpScrollForSlug(product.slug);
      restoredRef.current = true;
      setReveal(true);
    };

    const apply = () => {
      if (restoredRef.current) return true;
      if (pending.productId) {
        const el = document.querySelector(
          `[data-pdp-product-id="${pending.productId}"]`,
        );
        if (el instanceof HTMLElement) {
          finish(el);
          return true;
        }
        // Similar list rendered but target missing — use saved Y once (no early jump).
        const listReady = Boolean(
          bottomNodeRef.current?.querySelector("[data-pdp-product-id]"),
        );
        if (listReady) {
          finish(null);
          return true;
        }
        return false;
      }
      finish(null);
      return true;
    };

    if (apply()) return;

    const root = bottomNodeRef.current ?? document.body;
    const observer = new MutationObserver(() => {
      if (apply()) observer.disconnect();
    });
    observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [product.slug, showBottom]);

  const handleAddToCart = useCallback(() => {
    if (!canPurchase || !selectedBox) return;
    addToCart(
      { ...product, price: displayPrice },
      quantity,
      { boxQuantity: selectedBox.qtyPerBox, mode: "replace" },
    );
  }, [addToCart, canPurchase, displayPrice, product, quantity, selectedBox]);

  const handleMainAddToCart = useCallback(() => {
    if (!canPurchase || !selectedBox) return;
    const previousPieces =
      selectedBoxQty > 0 ? cartQuantity * selectedBoxQty : cartQuantity;
    const burstQty = Math.max(1, Math.abs(totalPieces - previousPieces) || totalPieces);
    spawnCartBurst(burstQty);
    handleAddToCart();
  }, [
    canPurchase,
    cartQuantity,
    handleAddToCart,
    selectedBox,
    selectedBoxQty,
    spawnCartBurst,
    totalPieces,
  ]);

  // Inline cart slot always stays in the document (no mount/unmount jump).
  // Fixed overlay only while that slot is still below the sticky-band.
  const inlineCartRef = useRef<HTMLDivElement | null>(null);
  const [showFixedCartBar, setShowFixedCartBar] = useState(true);

  useEffect(() => {
    const ATTACH_BAND_PX = 88; // ~ floating ATC height + bottom padding

    const updateCartBarMode = () => {
      const el = inlineCartRef.current;
      if (!el) {
        setShowFixedCartBar(true);
        setPdpFixedCartBarVisible(true);
        return;
      }
      const { top } = el.getBoundingClientRect();
      // Handoff when inline top meets the floating bar band.
      // Stay attached after scrolling past (top < 0).
      const stillBelow = top > window.innerHeight - ATTACH_BAND_PX;
      setShowFixedCartBar(stillBelow);
      setPdpFixedCartBarVisible(stillBelow);
    };

    updateCartBarMode();
    window.addEventListener("scroll", updateCartBarMode, { passive: true });
    window.addEventListener("resize", updateCartBarMode);
    return () => {
      window.removeEventListener("scroll", updateCartBarMode);
      window.removeEventListener("resize", updateCartBarMode);
      setPdpFixedCartBarVisible(false);
    };
  }, [product.id, showBottom]);

  const onDecreaseQty = useCallback(() => {
    setQuantity((q) => {
      const next = Math.max(1, q - 1);
      setQtyDraft(String(next));
      return next;
    });
  }, []);

  const onIncreaseQty = useCallback(() => {
    setQuantity((q) => {
      const next = maxBoxes > 0 ? Math.min(maxBoxes, q + 1) : q + 1;
      setQtyDraft(String(next));
      return next;
    });
  }, [maxBoxes]);

  const stickyBarProps = {
    quantity,
    qtyDraft,
    maxBoxes,
    inStock: canPurchase,
    selectedBoxQty,
    totalPieces,
    hasPackOptions: product.boxOptions.length > 0,
    onQtyDraftChange: setQtyDraft,
    onCommitQty: commitQuantity,
    onDecrease: onDecreaseQty,
    onIncrease: onIncreaseQty,
    onAddToCart: handleAddToCart,
  };

  const productType = product.product_type;

  return (
    <>
      {/* Covers site footer while invisible — scroll may still be mid-page from the list. */}
      {!reveal ? (
        <div className="fixed inset-0 z-[180] bg-eyoliz-ivory" aria-hidden />
      ) : null}
    <div className={cn("relative overflow-x-clip", !reveal && "invisible")}>
      {/* overflow-x-clip (not hidden) so the sticky product photo can pin while details scroll */}

      <div
        className={cn(
          "site-container relative pt-4 transition-[padding] duration-300 sm:pt-6 lg:pt-8",
          // Keep padding stable while scrolling — avoids jump when fixed bar toggles.
          pagePadding,
        )}
      >
        <nav
          aria-label="Breadcrumb"
          className="mb-3 flex min-w-0 flex-wrap items-center gap-1 text-[11px] sm:mb-4 sm:gap-1.5 sm:text-xs"
        >
          <button
            type="button"
            onClick={() => navigateBackOr(router, "/shop")}
            aria-label="Go back"
            className="mr-1 flex size-7 shrink-0 items-center justify-center rounded-full text-eyoliz-black/55 transition-colors hover:bg-eyoliz-champagne/70 hover:text-eyoliz-black sm:size-8"
          >
            <ArrowLeft className="size-4" strokeWidth={1.5} />
          </button>
          <Link 
prefetch={false} 
            href="/"
            className="shrink-0 text-eyoliz-black/45 transition-colors hover:text-eyoliz-gold-dark"
          >
            Home
          </Link>
          <ChevronRight className="size-3 shrink-0 text-eyoliz-black/25" strokeWidth={1.5} />
          <Link 
prefetch={false} 
            href="/shop"
            className="shrink-0 text-eyoliz-black/45 transition-colors hover:text-eyoliz-gold-dark"
          >
            Shop
          </Link>
          {productType || product.category ? (
            <>
              <ChevronRight className="size-3 shrink-0 text-eyoliz-black/25" strokeWidth={1.5} />
              {productType ? (
                <Link 
prefetch={false} 
                  href={buildCollectionUrl(productType)}
                  className="max-w-[40%] truncate text-eyoliz-black/45 transition-colors hover:text-eyoliz-gold-dark sm:max-w-none"
                >
                  {product.category || productType}
                </Link>
              ) : (
                <span className="max-w-[40%] truncate text-eyoliz-black/45 sm:max-w-none">
                  {product.category}
                </span>
              )}
            </>
          ) : null}
          <ChevronRight className="size-3 shrink-0 text-eyoliz-black/25" strokeWidth={1.5} />
       
        </nav>

        {/* Editorial 2-col gallery on desktop + sticky purchase column; swipeable carousel on mobile/tablet */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-10 xl:gap-12">
          <div className="min-w-0 -mx-4 sm:mx-0 lg:col-span-7 xl:col-span-8">
            <ProductGallery
              product={product}
              layout="editorial-grid"
              imageClassName="bg-eyoliz-ivory shadow-none sm:bg-[#FAF9F6]"
            />
          </div>

          <div className="min-w-0 lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24 lg:self-start lg:max-h-[calc(100vh-6.5rem)] lg:overflow-y-auto eyoliz-scrollbar-hide lg:pr-1">
            <div className="mb-2 flex items-start justify-between gap-3 lg:hidden">
              <div className="min-w-0 flex-1">
                {product.category ? (
                  <p className="mb-1 text-[10px] font-medium tracking-[0.22em] text-eyoliz-black/55 uppercase sm:text-[11px]">
                    {product.category}
                  </p>
                ) : null}
                <h1 className="font-serif text-2xl leading-tight text-eyoliz-black sm:text-3xl">
                  {product.name}
                </h1>
              </div>
              <ShareProductButton
                title={product.name}
                description={product.shortDescription}
                className="mt-0.5"
              />
            </div>
            {product.category ? (
              <p className="hidden text-[10px] font-medium tracking-[0.22em] text-eyoliz-black/55 uppercase lg:block sm:text-[11px]">
                {product.category}
              </p>
            ) : null}

            <div className="mt-1 hidden items-start justify-between gap-3 lg:mt-1.5 lg:flex">
              <h1 className="min-w-0 flex-1 font-serif text-2xl leading-[1.2] tracking-tight text-eyoliz-black lg:text-[1.75rem] xl:text-[1.9rem]">
                {product.name}
              </h1>
              <ShareProductButton
                title={product.name}
                description={product.shortDescription}
                className="mt-0.5 shrink-0"
              />
            </div>
            {product.reviews > 0 ? (
              <div className="mt-2 flex flex-wrap items-center gap-2.5">
                <StarRating rating={product.rating} size="sm" />
                <span className="text-xs text-eyoliz-black/55">
                  {product.rating.toFixed(1)} · {product.reviews}{" "}
                  {product.reviews === 1 ? "review" : "reviews"}
                </span>
              </div>
            ) : null}

            <div className="mt-3 flex flex-wrap items-baseline gap-2.5 sm:mt-4">
              <p className="font-sans text-xl font-medium tracking-wide text-eyoliz-black sm:text-2xl">
                {formatPrice(displayPrice)}
              </p>
              {hasDiscount ? (
                <>
                  <p className="text-sm text-eyoliz-black/40 line-through sm:text-base">
                    {formatPrice(product.originalPrice)}
                  </p>
                  <span className="rounded-sm bg-eyoliz-champagne px-2 py-0.5 text-[11px] font-semibold tracking-wider text-eyoliz-gold-dark uppercase">
                    Save {discount}%
                  </span>
                </>
              ) : null}
            </div>
            <p className="mt-1 text-[11px] text-eyoliz-black/50">
              Inclusive of all taxes · Prepaid checkout (UPI, Cards &amp; Net Banking)
            </p>

            <div className="mt-4 h-px w-full bg-eyoliz-beige/70" />

            <p className="mt-4 text-[13.5px] leading-relaxed text-eyoliz-black/75 sm:text-sm sm:leading-6">
              {product.shortDescription}
            </p>

            {/* Highlights */}
            {product.highlights.length > 0 ? (
              <ul className="mt-3.5 space-y-1.5">
                {product.highlights.map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-[13px] text-eyoliz-black/65">
                    <span className="mt-2 size-1 shrink-0 rounded-full bg-eyoliz-gold-dark" />
                    {point}
                  </li>
                ))}
              </ul>
            ) : null}

            {/* Wholesale box picker commented out for retail-first storefront
            <ProductBoxOptionPicker
              options={product.boxOptions}
              selectedQty={selectedBoxQty}
              onSelect={setSelectedBoxQty}
            />
            */}

            {product.colors.length > 0 ? (
              <div className="mt-5">
                <p className="text-sm font-medium text-eyoliz-black">
                  Color — <span className="font-normal text-eyoliz-black/60">{selectedColor}</span>
                </p>
                <div className="mt-2 flex gap-2">
                  {product.colors.map((color) => (
                    <button
                      key={color.name}
                      type="button"
                      onClick={() => setSelectedColor(color.name)}
                      className={cn(
                        "rounded-lg border-2 px-3 py-2 text-sm font-medium transition-all duration-300",
                        selectedColor === color.name
                          ? "border-eyoliz-black bg-eyoliz-champagne/60 shadow-sm"
                          : "border-eyoliz-beige hover:border-eyoliz-gold/50",
                      )}
                    >
                      {color.name}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {product.sizes.length > 0 ? (
              <div className="mt-4">
                <p className="text-sm font-medium text-eyoliz-black">
                  Size — <span className="font-normal text-eyoliz-black/60">{selectedSize}</span>
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size.label}
                      type="button"
                      disabled={!size.inStock}
                      onClick={() => setSelectedSize(size.label)}
                      className={cn(
                        "min-w-11 rounded-lg border-2 px-3 py-2 text-sm font-medium transition-all duration-300",
                        !size.inStock && "cursor-not-allowed opacity-40 line-through",
                        selectedSize === size.label && size.inStock
                          ? "border-eyoliz-black bg-eyoliz-champagne/60 shadow-sm"
                          : size.inStock
                            ? "border-eyoliz-beige hover:border-eyoliz-gold/50"
                            : "border-eyoliz-beige bg-eyoliz-champagne/20",
                      )}
                    >
                      {size.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {/* <div className="mt-4">
              <span
                className={cn(
                  "inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium sm:text-sm",
                  product.inStock && canPurchase
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-red-50 text-red-600",
                )}
              >
                <span
                  className={cn(
                    "size-2 rounded-full",
                    product.inStock && canPurchase ? "bg-emerald-500" : "bg-red-500",
                  )}
                />
                {product.inStock && canPurchase
                  ? "In stock — ready to ship within 24 hours"
                  : "Currently out of stock"}
              </span>
            </div> */}

            <div className="mt-4 sm:mt-5">
              <div className="hidden flex-nowrap items-center gap-2 sm:gap-2.5 lg:flex">
                <div
                  className={cn(
                    "flex h-11 shrink-0 items-center border border-eyoliz-beige bg-eyoliz-white sm:h-12",
                    PRODUCT_JEWEL_SHAPE_MD,
                  )}
                >
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => {
                      setQuantity((q) => {
                        const next = Math.max(1, q - 1);
                        setQtyDraft(String(next));
                        return next;
                      });
                    }}
                    className="flex size-10 items-center justify-center text-eyoliz-black/60 transition-colors hover:text-eyoliz-black sm:size-12"
                  >
                    <Minus className="size-3.5 sm:size-4" strokeWidth={1.5} />
                  </button>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    aria-label="Quantity"
                    value={qtyDraft}
                    onChange={(e) => setQtyDraft(e.target.value.replace(/\D/g, ""))}
                    onBlur={() => commitQuantity(qtyDraft)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") e.currentTarget.blur();
                    }}
                    className="w-10 min-w-8 bg-transparent text-center text-sm font-semibold text-eyoliz-black outline-none sm:min-w-10"
                  />
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => {
                      setQuantity((q) => {
                        const next =
                          maxBoxes > 0 ? Math.min(maxBoxes, q + 1) : q + 1;
                        setQtyDraft(String(next));
                        return next;
                      });
                    }}
                    disabled={maxBoxes > 0 && quantity >= maxBoxes}
                    className="flex size-10 items-center justify-center text-eyoliz-black/60 transition-colors hover:text-eyoliz-black disabled:opacity-40 sm:size-12"
                  >
                    <Plus className="size-3.5 sm:size-4" strokeWidth={1.5} />
                  </button>
                </div>

                <div className="relative min-w-0 flex-1 overflow-hidden sm:min-w-[200px]">
                  <AnimatePresence>
                    {buttonPulseKey > 0 ? (
                      <>
                        <motion.span
                          key={`ring-a-${buttonPulseKey}`}
                          initial={{ scale: 0.96, opacity: 0.65 }}
                          animate={{ scale: 1.08, opacity: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 1.05, ease: easeOut }}
                          className={cn(
                            "pointer-events-none absolute inset-0 border-2 border-eyoliz-gold",
                            PRODUCT_JEWEL_SHAPE_MD,
                          )}
                          aria-hidden="true"
                        />
                        <motion.span
                          key={`ring-b-${buttonPulseKey}`}
                          initial={{ scale: 0.96, opacity: 0.4 }}
                          animate={{ scale: 1.14, opacity: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 1.25, ease: easeOut, delay: 0.08 }}
                          className={cn(
                            "pointer-events-none absolute inset-0 border border-eyoliz-pink",
                            PRODUCT_JEWEL_SHAPE_MD,
                          )}
                          aria-hidden="true"
                        />
                      </>
                    ) : null}
                  </AnimatePresence>

                  <motion.button
                    ref={buttonRef}
                    type="button"
                    disabled={!canPurchase}
                    onClick={handleMainAddToCart}
                    animate={
                      buttonPulseKey > 0
                        ? { scale: [1, 1.02, 0.99, 1.01, 1] }
                        : { scale: 1 }
                    }
                    transition={{ duration: 0.85, ease: easeOut }}
                    className={cn(
                      "relative z-10 inline-flex h-11 w-full max-w-full items-center justify-center gap-2 rounded-none border-0 px-4 text-[11px] font-semibold tracking-[0.14em] uppercase transition-colors duration-300 sm:h-12 sm:px-10 sm:text-xs sm:tracking-[0.18em]",
                      PRODUCT_JEWEL_SHAPE_MD,
                      canPurchase
                        ? "bg-eyoliz-black text-eyoliz-white shadow-[0_8px_24px_rgba(22,22,22,0.18)] hover:bg-eyoliz-gold-dark"
                        : "cursor-not-allowed bg-eyoliz-black/25 text-eyoliz-white/70",
                    )}
                  >
                    <ShoppingBag className="size-3.5 sm:size-4" strokeWidth={1.5} />
                    {canPurchase ? "Add to Cart" : "Out of Stock"}
                  </motion.button>
                </div>
              </div>

              {/* Wholesale piece multiplier commented out for retail-first storefront
              {selectedBoxQty > 0 && product.boxOptions.length > 0 ? (
                <p className="mt-2.5 hidden text-sm font-medium text-eyoliz-black/60 lg:block">
                  <span className="text-eyoliz-black">{quantity}</span>
                  {" × "}
                  <span className="text-eyoliz-black">{selectedBoxQty}</span>
                  {" = "}
                  <span className="font-semibold text-eyoliz-gold-dark">
                    {totalPieces}
                  </span>
                  {" Qty"}
                </p>
              ) : null}
              */}

              {/* Modal trigger commented out — Product Specifications moved into inline expand/collapse accordion below
              {product.specifications.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setSpecsOpen(true)}
                  className="mt-3 flex h-11 w-full items-center justify-between rounded-lg border border-[#EFE9DF] bg-[#FAF9F6] px-4 text-xs font-semibold tracking-[0.1em] text-[#161616] uppercase transition-colors hover:border-[#8C6830] hover:bg-[#FAF7F2]"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <ClipboardList className="size-4 text-[#8C6830]" strokeWidth={1.75} />
                    <span>Product Specifications</span>
                  </span>
                  <ChevronRight className="size-4 text-neutral-400" strokeWidth={1.75} />
                </button>
              ) : null}
              */}
            </div>

            {/* Compact 1-row Trust Strip (mobile & desktop) */}
            <div className="mt-5 grid grid-cols-3 gap-2 border-y border-eyoliz-beige/70 py-3">
              {[
                { icon: Truck, label: "Free shipping ₹1,000+" },
                { icon: ShieldCheck, label: "Anti-tarnish & skin safe" },
                { icon: Video, label: "Same-day damage support" },
              ].map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="flex flex-col items-center justify-center gap-1.5 text-center sm:flex-row sm:justify-start sm:gap-2 sm:text-left"
                >
                  <Icon className="size-3.5 shrink-0 text-eyoliz-gold-dark" strokeWidth={1.5} />
                  <span className="text-[10.5px] font-medium leading-tight text-eyoliz-black/75 sm:text-[11px]">
                    {label}
                  </span>
                </div>
              ))}
            </div>

            {/* Inline Expand / Collapse: Specifications, Material Care & Shipping/Return Policy */}
            <Accordion type="multiple" className="mt-1 w-full" defaultValue={["shipping-returns"]}>
              {product.specifications.length > 0 ? (
                <AccordionItem value="specifications" className="border-eyoliz-beige/80">
                  <AccordionTrigger className="py-3.5 text-xs font-semibold tracking-[0.12em] text-eyoliz-black uppercase hover:no-underline">
                    <span className="flex items-center gap-2">
                      <ClipboardList className="size-4 text-eyoliz-gold-dark" strokeWidth={1.5} />
                      Product Specifications
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="pb-4">
                    <dl className="divide-y divide-eyoliz-beige/60">
                      {product.specifications.map((spec) => (
                        <div
                          key={spec.label}
                          className="flex items-center justify-between gap-4 py-2 text-xs sm:text-sm"
                        >
                          <dt className="text-eyoliz-black/55">{spec.label}</dt>
                          <dd className="text-right font-medium text-eyoliz-black">{spec.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </AccordionContent>
                </AccordionItem>
              ) : null}
              <AccordionItem value="material-care" className="border-eyoliz-beige/80">
                <AccordionTrigger className="py-3.5 text-xs font-semibold tracking-[0.12em] text-eyoliz-black uppercase hover:no-underline">
                  <span className="flex items-center gap-2">
                    <Gem className="size-4 text-eyoliz-gold-dark" strokeWidth={1.5} />
                    Material &amp; Care
                  </span>
                </AccordionTrigger>
                <AccordionContent className="pb-4">
                  <p className="text-xs leading-relaxed text-eyoliz-black/70 sm:text-sm">
                    {product.careInstructions ||
                      "Crafted in anti-tarnish, skin-safe stainless steel. Wipe gently with a soft dry cloth after wear and store in a dry pouch away from direct perfume sprays."}
                  </p>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="shipping-returns" className="border-eyoliz-beige/80">
                <AccordionTrigger className="py-3.5 text-xs font-semibold tracking-[0.12em] text-eyoliz-black uppercase hover:no-underline">
                  <span className="flex items-center gap-2">
                    <Video className="size-4 text-eyoliz-gold-dark" strokeWidth={1.5} />
                    Shipping &amp; Return Policy
                  </span>
                </AccordionTrigger>
                <AccordionContent className="pb-4">
                  <ul className="space-y-2 text-xs leading-relaxed text-eyoliz-black/70 sm:text-sm">
                    <li className="flex items-start gap-2">
                      <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-eyoliz-gold" />
                      <span>
                        <strong className="font-medium text-eyoliz-black">Free Shipping:</strong>{" "}
                        Complimentary insured delivery on orders ₹1,000 and above across India.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-eyoliz-gold" />
                      <span>
                        <strong className="font-medium text-eyoliz-black">Prepaid Only:</strong>{" "}
                        100% secure checkout via UPI, Cards &amp; Net Banking.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-eyoliz-gold" />
                      <span>
                        <strong className="font-medium text-eyoliz-black">Damaged Item Return:</strong>{" "}
                        Accepted only for damaged products reported on the{" "}
                        <strong className="font-medium text-eyoliz-black">same day of delivery</strong>,
                        strictly with a continuous, uncut parcel-opening video from the sealed package
                        showing the damage.
                      </span>
                    </li>
                  </ul>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>

        {/* About + similar — only when this bottom area is reached */}
        <div ref={setBottomRef} className="mt-4 space-y-8 lg:mt-6 lg:space-y-10">
          {showBottom ? (
            <>
              {product.longDescription ? (
                <section>
                  <HeadingHighlight
                    align="left"
                    title="About the Product"
                    compactOnMobile
                    className="mb-4 sm:mb-5"
                  />
                  <ProductLongDescription
                    content={product.longDescription}
                    className="max-w-4xl space-y-3"
                  />
                </section>
              ) : null}

              <ProductReviewsSection slug={product.slug} />

              {/* Inline cart always in flow before similar — prevents scroll jump on up/down */}
              <div ref={inlineCartRef} className="lg:hidden">
                <ProductDetailStickyBar
                  {...stickyBarProps}
                  variant="inline"
                />
              </div>

              <div>
                <SimilarProductsSection
                  slug={product.slug}
                  categoryLabel={product.category}
                />

                <SimilarCollectionProductsSection
                  productId={product.id}
                  categoryId={product.categoryId}
                  categoryLabel={product.category}
                  forceLoad={forceShowBottom}
                />
              </div>
            </>
          ) : (
            <div className="min-h-[240px]" aria-hidden="true" />
          )}
        </div>
      </div>

      {/* Specifications modal commented out in favor of inline accordion
      <ProductSpecificationsModal
        productName={product.name}
        specifications={product.specifications}
        open={specsOpen}
        onOpenChange={setSpecsOpen}
      />
      */}

      {showFixedCartBar ? (
        <ProductDetailStickyBar
          {...stickyBarProps}
          variant="fixed"
        />
      ) : null}

      {burstPortal}

      {/* <ProductDetailDesktopStickyCard
        name={product.name}
        categoryLabel={
          product.subcategory
            ? `${product.category} · ${product.subcategory}`
            : product.category
        }
        price={displayPrice}
        image={product.images[0]}
        inStock={canPurchase}
        quantity={quantity}
        selectedBoxQty={selectedBoxQty}
        totalPieces={totalPieces}
        hasPackOptions={product.boxOptions.length > 0}
        onAddToCart={handleAddToCart}
      /> */}
    </div>
    </>
  );
}
