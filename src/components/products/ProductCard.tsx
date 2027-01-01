"use client";

import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { Minus, Plus } from "lucide-react";
import {
  NilmukhEyeIcon as Eye,
  NilmukhHeartIcon as Heart,
  NilmukhStarIcon as Star,
} from "@/components/shared/NilmukhIcons";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { getProductHref } from "@/lib/productSlug";
import { resolveProductImageSrc } from "@/lib/productImage";
import { formatPrice } from "@/lib/formatPrice";
import { mapProductToQuickViewDetail } from "@/lib/mapProduct";
import { useGetProduct } from "@/hooks/useProduct";
import { useCart } from "@/provider/CartProvider";
import { useWishlist } from "@/provider/WishlistProvider";
import type { Product } from "@/types/Product";
import { cn } from "@/lib/utils";
import { MobilePinchZoomFrame } from "@/components/products/MobilePinchZoomFrame";
import { markPreservePdpScroll, markPreserveProductOrder } from "@/lib/productShuffleSeed";

function onProductCardNavigate(productId: string) {
  if (typeof window === "undefined") return;
  if (window.location.pathname.startsWith("/products/")) {
    markPreservePdpScroll(productId);
    return;
  }
  markPreserveProductOrder(productId);
}

const ProductQuickViewModal = dynamic(
  () =>
    import("@/components/products/ProductQuickViewModal").then((m) => ({
      default: m.ProductQuickViewModal,
    })),
  { ssr: false },
);

const ADD_DEBOUNCE_MS = 450;

type ProductCardProps = {
  product: Product;
  index?: number;
  layout?: "carousel" | "grid" | "list";
  flat?: boolean;
};

export function ProductCard({ product, index = 0, layout = "carousel" }: ProductCardProps) {
  const [activeImage, setActiveImage] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const [canHoverSwap, setCanHoverSwap] = useState(false);
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [pendingDelta, setPendingDelta] = useState(0);
  const addControlRef = useRef<HTMLDivElement>(null);
  const imageFrameRef = useRef<HTMLDivElement>(null);
  const pendingDeltaRef = useRef(0);
  const cartQtyRef = useRef(0);
  const addDebounceRef = useRef<number | null>(null);

  const { addToCart, updateQuantity, getQuantity } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const wishlisted = isWishlisted(product.id);
  const cartQty = getQuantity(product.id);
  cartQtyRef.current = cartQty;

  // Image swap on hover is desktop only.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const sync = () => {
      setCanHoverSwap(mq.matches);
      if (!mq.matches) {
        setActiveImage(0);
        setIsHovering(false);
      }
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    setPendingDelta(0);
    pendingDeltaRef.current = 0;
  }, [cartQty]);

  useEffect(() => {
    return () => {
      if (addDebounceRef.current != null) window.clearTimeout(addDebounceRef.current);
    };
  }, []);

  const { data: productDetail } = useGetProduct(product.slug, { enabled: quickViewOpen });
  const productHref = getProductHref(product);
  const imageCount = product.images.length;
  const displayImage = canHoverSwap ? activeImage : 0;
  const imageSrc = resolveProductImageSrc(product.images[displayImage] ?? product.images[0]);
  const eager = index < 4 && displayImage === 0;
  const isCarousel = layout === "carousel";
  const isList = layout === "list";
  const isOutOfStock = !product.inStock;
  const displayQty = Math.max(0, cartQty + pendingDelta);
  const isAtMaxStock =
    typeof product.availableStock === "number" &&
    product.availableStock > 0 &&
    displayQty >= product.availableStock;

  const discount =
    product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  const linkProps = {
    prefetch: false,
    href: productHref,
    scroll: false,
    onClick: () => onProductCardNavigate(product.id),
  };

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (!canHoverSwap || imageCount <= 1) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const zone = Math.floor(((e.clientX - rect.left) / rect.width) * imageCount);
    setActiveImage(Math.min(imageCount - 1, Math.max(0, zone)));
  };

  const spawnAddEffect = () => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    // 1. Subtle tactile "pick-up" settle on the product image
    imageFrameRef.current?.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(0.98)", offset: 0.45 },
        { transform: "scale(1)" },
      ],
      { duration: 260, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );

    // 2. Crisp spring-pop on the + / quantity stepper pill
    addControlRef.current?.animate(
      [
        { transform: "scale(0.92)" },
        { transform: "scale(1.06)", offset: 0.55 },
        { transform: "scale(1)" },
      ],
      { duration: 260, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" },
    );

    // 3. Clean, snappy bounce on the visible cart icon
    const cartEl = Array.from(
      document.querySelectorAll('[aria-label*="cart" i], a[href="/cart"]'),
    ).find((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    });
    cartEl?.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(1.18)", offset: 0.45 },
        { transform: "scale(1)" },
      ],
      { duration: 280, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" },
    );
  };

  const flushPendingDelta = useCallback(async () => {
    const delta = pendingDeltaRef.current;
    if (delta === 0) return;
    const boxQty = product.defaultBoxQty;
    if (delta > 0) {
      const added = await addToCart(product, delta, boxQty ? { boxQuantity: boxQty } : undefined);
      if (!added) {
        pendingDeltaRef.current = 0;
        setPendingDelta(0);
      }
      return;
    }
    const targetQty = Math.max(0, cartQtyRef.current + delta);
    await updateQuantity(product.id, targetQty, boxQty ? boxQty : undefined);
    pendingDeltaRef.current = 0;
    setPendingDelta(0);
  }, [addToCart, product, updateQuantity]);

  const scheduleFlush = () => {
    if (addDebounceRef.current != null) window.clearTimeout(addDebounceRef.current);
    addDebounceRef.current = window.setTimeout(() => {
      addDebounceRef.current = null;
      void flushPendingDelta();
    }, ADD_DEBOUNCE_MS);
  };

  const handleIncrement = () => {
    if (isOutOfStock || isAtMaxStock) return;
    pendingDeltaRef.current += 1;
    setPendingDelta(pendingDeltaRef.current);
    spawnAddEffect();
    scheduleFlush();
  };

  const handleDecrement = () => {
    if (displayQty <= 0) return;
    pendingDeltaRef.current -= 1;
    setPendingDelta(pendingDeltaRef.current);
    scheduleFlush();
  };

  const renderImage = (imageStyle?: CSSProperties, shouldSuppressClick?: () => boolean) => (
    <Link
      {...linkProps}
      onClick={(e) => {
        if (shouldSuppressClick?.()) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        onProductCardNavigate(product.id);
      }}
      className="absolute inset-0 block"
      aria-label={`View ${product.name}`}
      onMouseEnter={() => canHoverSwap && setIsHovering(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        setIsHovering(false);
        setActiveImage(0);
      }}
    >
      <Image
        key={`${product.id}-${displayImage}`}
        src={imageSrc}
        alt=""
        fill
        sizes={
          isList
            ? "(max-width: 640px) 128px, 192px"
            : isCarousel
              ? "(max-width: 640px) 200px, (max-width: 1024px) 270px, 310px"
              : "(max-width: 768px) 100vw, (max-width: 1280px) 33vw, 25vw"
        }
        style={imageStyle}
        className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        draggable={false}
        priority={eager}
        loading={eager ? undefined : "lazy"}
      />
    </Link>
  );

  const wishlistButton = (className: string) => (
    <button
      type="button"
      onClick={() => toggleWishlist(product)}
      aria-label={
        wishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`
      }
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-full bg-white/95 shadow-sm transition-transform hover:scale-110",
        className,
      )}
    >
      <Heart
        className={cn("size-4", wishlisted ? "fill-[#8C6830] text-[#8C6830]" : "text-[#161616]")}
        strokeWidth={1.75}
      />
    </button>
  );

  const details = (
    <Link {...linkProps} className="block min-w-0 flex-1">
      <h3 className="line-clamp-2 text-[13px] font-medium leading-[1.3] text-[#161616] transition-colors hover:text-[#8C6830] sm:text-[14.5px]">
        {product.name}
      </h3>
      <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
        <span className="text-[14px] font-semibold text-[#161616] sm:text-[15.5px]">
          {formatPrice(product.price)}
        </span>
        {discount > 0 ? (
          <>
            <span className="text-[11px] text-[#9A9288] line-through sm:text-[11.5px]">
              {formatPrice(product.originalPrice)}
            </span>
            <span className="text-[11px] font-semibold text-[#8C6830] sm:text-[11.5px]">
              {discount}% off
            </span>
          </>
        ) : null}
        {product.rating > 0 ? (
          <span className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-medium text-[#6B655E]">
            <Star className="size-3 fill-[#D4AF67] text-[#D4AF67]" />
            {product.rating.toFixed(1)}
          </span>
        ) : null}
      </div>
    </Link>
  );

  const addButton = (
    <div ref={addControlRef} className="shrink-0">
      {isOutOfStock ? (
        <span
          aria-disabled="true"
          className="inline-flex h-8 cursor-not-allowed items-center justify-center rounded-full border border-[#E5DED0] bg-[#F5F1E8] px-2.5 text-[11px] font-medium text-[#9A9288] sm:h-9 sm:px-3 sm:text-[12px]"
        >
          Sold out
        </span>
      ) : displayQty > 0 ? (
        <div
          role="group"
          aria-label={`${product.name} quantity`}
          className="inline-flex h-8 items-center rounded-full border border-[#161616] bg-white text-[#161616] sm:h-9"
        >
          <button
            type="button"
            onClick={handleDecrement}
            aria-label={`Decrease ${product.name} quantity`}
            className="flex h-full w-7 items-center justify-center text-[#161616]/75 transition-colors hover:text-[#8C6830] active:scale-90 sm:w-8"
          >
            <Minus className="size-3 sm:size-3.5" strokeWidth={2} />
          </button>
          <span
            key={displayQty}
            aria-live="polite"
            className="min-w-[18px] text-center text-[12px] font-semibold tabular-nums text-[#161616] sm:min-w-[22px] sm:text-[12.5px]"
          >
            {displayQty}
          </span>
          <button
            type="button"
            onClick={handleIncrement}
            disabled={isAtMaxStock}
            aria-label={`Increase ${product.name} quantity`}
            className={cn(
              "flex h-full w-7 items-center justify-center transition-colors sm:w-8",
              isAtMaxStock
                ? "cursor-not-allowed text-[#9A9288]"
                : "text-[#161616]/75 hover:text-[#8C6830] active:scale-90",
            )}
          >
            <Plus className="size-3 sm:size-3.5" strokeWidth={2} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleIncrement}
          aria-label={`Add ${product.name} to bag`}
          className="inline-flex size-8 items-center justify-center rounded-full bg-[#161616] text-white shadow-sm transition-all hover:bg-[#8C6830] active:scale-90 sm:size-9"
        >
          <Plus className="size-4" strokeWidth={2.1} />
        </button>
      )}
    </div>
  );

  return (
    <>
      <article
        data-pdp-product-id={product.id}
        className={cn(
          "group relative min-w-0",
          layout === "grid" && "flex h-full w-full flex-col",
          isList && "flex w-full gap-3 rounded-2xl border border-[#EDE6D8] bg-white p-3 sm:gap-5",
          isCarousel && "w-[200px] shrink-0 sm:w-[240px] md:w-[270px] lg:w-[290px] xl:w-[310px]",
        )}
      >
        <div
          ref={imageFrameRef}
          className={cn(
            "relative aspect-[4/5] shrink-0 overflow-hidden rounded-2xl bg-[#FAF7F2]",
            isList ? "w-32 self-start sm:w-48" : "w-full",
          )}
        >
          {isCarousel ? (
            <MobilePinchZoomFrame
              mediaQuery="(max-width: 767px)"
              idleTouchAction="pan"
              className="absolute inset-0"
            >
              {({ imageStyle, shouldSuppressClick }) =>
                renderImage(imageStyle, shouldSuppressClick)
              }
            </MobilePinchZoomFrame>
          ) : (
            renderImage()
          )}

          {!isList && wishlistButton("absolute right-3 top-3 z-20")}

          {!isList && (
            <div className="pointer-events-none absolute inset-x-0 bottom-9 z-20 hidden justify-center opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 lg:flex">
              <button
                type="button"
                onClick={() => setQuickViewOpen(true)}
                className="pointer-events-auto flex h-9 items-center gap-2 rounded-full bg-white/95 px-5 text-[12px] font-medium text-[#161616] shadow-lg hover:bg-[#161616] hover:text-white"
              >
                <Eye className="size-4" strokeWidth={1.5} />
                Quick view
              </button>
            </div>
          )}

          {!isList && isHovering && imageCount > 1 ? (
            <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex justify-center gap-1">
              {product.images.map((_, i) => (
                <span
                  key={i}
                  className={cn(
                    "h-[3px] rounded-full bg-white shadow",
                    i === displayImage ? "w-4" : "w-1.5 opacity-60",
                  )}
                />
              ))}
            </div>
          ) : null}
        </div>

        <div
          className={cn(
            "flex min-w-0 flex-1 flex-col justify-between",
            isList ? "py-1" : "px-1 pt-2.5",
          )}
        >
          {isList ? (
            <>
              <div className="flex items-start justify-between gap-3">
                {details}
                {wishlistButton("border border-[#EDE6D8]")}
              </div>
              <div className="mt-2.5 flex items-center justify-end">{addButton}</div>
            </>
          ) : (
            <div className="flex items-center justify-between gap-2 sm:gap-3">
              {details}
              {addButton}
            </div>
          )}
        </div>
      </article>

      {quickViewOpen && (
        <ProductQuickViewModal
          product={productDetail ?? mapProductToQuickViewDetail(product)}
          open={quickViewOpen}
          onOpenChange={setQuickViewOpen}
        />
      )}
    </>
  );
}   