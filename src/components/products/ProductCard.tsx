"use client";

import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { createPortal } from "react-dom";
import { Eye, Heart, Plus, ShoppingBag } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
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

const TOAST_HALF_WIDTH = 76;
const VIEWPORT_EDGE_MARGIN = 12;
const TOAST_MS = 1450;
const ADD_DEBOUNCE_MS = 450;

type CartToast = { id: number; x: number; y: number };

type ProductCardProps = {
  product: Product;
  index?: number;
  layout?: "carousel" | "grid" | "list";
  flat?: boolean;
};

/* ---------- Discount tag: sits flush on the left edge, arrow-notched right end ---------- */
function DiscountTag({ value, small = false }: { value: number; small?: boolean }) {
  if (value <= 0) return null;
  return (
    <span
      className={cn(
        "inline-flex items-center bg-gradient-to-r from-[#7A5724] via-[#8C6830] to-[#B38A45] font-semibold leading-none text-white shadow-[0_2px_6px_rgba(140,104,48,0.35)]",
        small
          ? "h-[18px] pl-1.5 pr-3 text-[9px] tracking-[0.04em]"
          : "h-[22px] pl-2.5 pr-4 text-[10.5px] tracking-[0.05em]",
      )}
      style={{ clipPath: "polygon(0 0, 100% 0, calc(100% - 7px) 50%, 100% 100%, 0 100%)" }}
      aria-label={`${value} percent off`}
    >
      −{value}%
    </span>
  );
}

export function ProductCard({
  product,
  index = 0,
  layout = "carousel",
  flat: _flat = false,
}: ProductCardProps) {
  const [activeImage, setActiveImage] = useState(0);
  const [isHoveringImage, setIsHoveringImage] = useState(false);
  const [canHoverSwap, setCanHoverSwap] = useState(false);
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [pendingAdds, setPendingAdds] = useState(0);
  const [pulseKey, setPulseKey] = useState(0);
  const [cartToasts, setCartToasts] = useState<CartToast[]>([]);
  const [portalReady, setPortalReady] = useState(false);
  const toastIdRef = useRef(0);
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const pendingAddsRef = useRef(0);
  const addDebounceRef = useRef<number | null>(null);

  const { addToCart, getQuantity } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const wishlisted = isWishlisted(product.id);

  useEffect(() => {
    setPortalReady(true);
  }, []);

  // Desktop only — mobile always shows the first image.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const sync = () => {
      const ok = mq.matches;
      setCanHoverSwap(ok);
      if (!ok) {
        setActiveImage(0);
        setIsHoveringImage(false);
      }
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const cartQty = getQuantity(product.id);

  useEffect(() => {
    setPendingAdds(0);
    pendingAddsRef.current = 0;
  }, [cartQty]);

  useEffect(() => {
    return () => {
      if (addDebounceRef.current != null) {
        window.clearTimeout(addDebounceRef.current);
        addDebounceRef.current = null;
      }
    };
  }, []);

  const displayQty = cartQty + pendingAdds;

  const { data: productDetail } = useGetProduct(product.slug, { enabled: quickViewOpen });
  const productHref = getProductHref(product);
  const imageCount = product.images.length;
  const displayImage = canHoverSwap ? activeImage : 0;
  const activeImageSrc = resolveProductImageSrc(product.images[displayImage] ?? product.images[0]);
  const eagerImage = index < 4;
  const quickViewProduct = productDetail ?? mapProductToQuickViewDetail(product);
  const isCarousel = layout === "carousel";
  const isList = layout === "list";
  const isOutOfStock = !product.inStock;

  const discount =
    product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  const baseCard =
    "group relative overflow-hidden rounded-lg border border-[#EDE6D8] bg-white transition-all duration-500 hover:border-[#C9A55C]/60 hover:shadow-[0_14px_36px_-12px_rgba(60,40,10,0.22)]";

  const outerClassName =
    layout === "grid"
      ? cn(baseCard, "flex h-full w-full min-w-0 max-w-full flex-col")
      : layout === "list"
        ? cn(baseCard, "w-full min-w-0")
        : cn(baseCard, "shrink-0 w-[150px] sm:w-[175px] md:w-[195px] lg:w-[215px] xl:w-[230px]");

  const handleImageMouseMove = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      if (!canHoverSwap || imageCount <= 1) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const zone = Math.floor((x / rect.width) * imageCount);
      setActiveImage(Math.min(imageCount - 1, Math.max(0, zone)));
    },
    [canHoverSwap, imageCount],
  );

  const handleImageMouseEnter = () => {
    if (!canHoverSwap) return;
    setIsHoveringImage(true);
  };

  const handleImageMouseLeave = () => {
    setIsHoveringImage(false);
    setActiveImage(0);
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setQuickViewOpen(true);
  };

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  const spawnAddEffect = useCallback(() => {
    setPulseKey((k) => k + 1);

    const rect = addButtonRef.current?.getBoundingClientRect();
    const viewportWidth = typeof window !== "undefined" ? window.innerWidth : 0;
    let x = rect ? rect.left + rect.width / 2 : viewportWidth / 2;
    if (viewportWidth > 0) {
      x = Math.min(
        Math.max(x, VIEWPORT_EDGE_MARGIN + TOAST_HALF_WIDTH),
        viewportWidth - VIEWPORT_EDGE_MARGIN - TOAST_HALF_WIDTH,
      );
    }
    const y = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;

    // Fly-to-cart animation with product thumbnail card
    if (typeof document !== "undefined" && rect) {
      const cartEl =
        document.querySelector('[aria-label*="cart" i]') ??
        document.querySelector('a[href="/cart"]');
      const cartRect = cartEl?.getBoundingClientRect();
      if (cartRect) {
        const flyer = document.createElement("div");
        const size = 56;
        const startX = rect.left + rect.width / 2 - size / 2;
        const startY = rect.top + rect.height / 2 - size / 2;
        const endX = cartRect.left + cartRect.width / 2 - size / 2;
        const endY = cartRect.top + cartRect.height / 2 - size / 2;
        const thumbSrc = resolveProductImageSrc(product.images?.[0]);
        Object.assign(flyer.style, {
          position: "fixed",
          left: `${startX}px`,
          top: `${startY}px`,
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: "10px",
          backgroundImage: thumbSrc ? `url("${thumbSrc}")` : "none",
          backgroundColor: "#FAF7F2",
          backgroundSize: "cover",
          backgroundPosition: "center",
          border: "1.5px solid #D4AF67",
          boxShadow: "0 10px 28px rgba(22,22,22,0.28)",
          zIndex: "9999",
          pointerEvents: "none",
          transition: "transform 950ms cubic-bezier(0.22, 1, 0.36, 1), opacity 950ms ease",
        });
        document.body.appendChild(flyer);
        requestAnimationFrame(() => {
          flyer.style.transform = `translate3d(${endX - startX}px, ${endY - startY}px, 0) scale(0.25)`;
          flyer.style.opacity = "0.25";
        });
        window.setTimeout(() => {
          flyer.remove();
        }, 1000);
      }
    }

    toastIdRef.current += 1;
    const id = toastIdRef.current;
    setCartToasts((prev) => [...prev, { id, x, y }]);
    window.setTimeout(() => {
      setCartToasts((prev) => prev.filter((t) => t.id !== id));
    }, TOAST_MS);
  }, []);

  const flushPendingAdds = useCallback(async () => {
    const qty = pendingAddsRef.current;
    if (qty < 1) return;

    const boxQty = product.defaultBoxQty;
    const added = await addToCart(product, qty, boxQty ? { boxQuantity: boxQty } : undefined);

    if (!added) {
      pendingAddsRef.current = 0;
      setPendingAdds(0);
    }
  }, [addToCart, product]);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!product.inStock) return;

    setPendingAdds((count) => {
      const next = count + 1;
      pendingAddsRef.current = next;
      return next;
    });
    spawnAddEffect();

    if (addDebounceRef.current != null) window.clearTimeout(addDebounceRef.current);
    addDebounceRef.current = window.setTimeout(() => {
      addDebounceRef.current = null;
      void flushPendingAdds();
    }, ADD_DEBOUNCE_MS);
  };

  /* ---------- Price block (proper strike-through on the old price) ---------- */
  const priceBlock = (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
      <span className="text-[14px] font-semibold tracking-tight text-[#161616] sm:text-[15px]">
        {formatPrice(product.price)}
      </span>
      {product.originalPrice > product.price ? (
        <span
          className="text-[11px] text-[#9A9288] decoration-[#9A9288] decoration-1 [text-decoration-line:line-through]"
        >
          {formatPrice(product.originalPrice)}
        </span>
      ) : null}
    </div>
  );

  const addToCartButton = (
    <button
      ref={addButtonRef}
      type="button"
      onClick={handleAddToCart}
      disabled={isOutOfStock}
      aria-label={isOutOfStock ? "Out of stock" : `Add ${product.name} to cart`}
      className={cn(
        "relative flex size-8 shrink-0 items-center justify-center rounded-full transition-all duration-200 sm:size-9",
        isOutOfStock
          ? "cursor-not-allowed border border-[#E5DED0] bg-[#F5F1E8] text-[#9A9288]"
          : "bg-[#161616] text-white shadow-sm hover:bg-[#8C6830] active:scale-90",
      )}
    >
      {isOutOfStock ? (
        <ShoppingBag className="size-3.5" strokeWidth={1.75} />
      ) : (
        <>
          <Plus className="size-4" strokeWidth={2} />
          {displayQty > 0 ? (
            <span
              key={pulseKey}
              className="absolute -top-1 -right-1 inline-flex size-4 items-center justify-center rounded-full bg-[#D4AF67] text-[9px] font-bold text-[#161616] ring-1 ring-white animate-in zoom-in-50 duration-200"
            >
              {displayQty}
            </span>
          ) : null}
        </>
      )}
    </button>
  );

  return (
    <>
      <article className={outerClassName} data-pdp-product-id={product.id}>
        {isList ? (
          <div className="flex w-full min-w-0 items-stretch bg-white">
            <Link
              prefetch={false}
              href={productHref}
              scroll={false}
              onClick={() => onProductCardNavigate(product.id)}
              className="relative block size-[6.5rem] shrink-0 overflow-hidden bg-[#FAF7F2] sm:size-[9rem]"
              aria-label={`View ${product.name}`}
            >
              <Image
                src={activeImageSrc}
                alt=""
                fill
                sizes="(max-width: 640px) 104px, 144px"
                className="object-cover object-center"
                draggable={false}
                priority={eagerImage}
                loading={eagerImage ? undefined : "lazy"}
              />
              <div className="pointer-events-none absolute left-0 top-2 z-10 flex flex-col items-start gap-1">
                {isOutOfStock ? (
                  <span className="bg-[#161616] px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-[0.14em] text-white">
                    Sold Out
                  </span>
                ) : (
                  <>
                    <DiscountTag value={discount} small />
                    {product.badge ? (
                      <span className="ml-1.5 rounded-sm bg-[#161616]/90 px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-[0.14em] text-white">
                        {product.badge}
                      </span>
                    ) : null}
                  </>
                )}
              </div>
            </Link>

            <div className="flex min-w-0 flex-1 flex-col justify-between p-3 sm:flex-row sm:items-center sm:gap-4 sm:p-4">
              <Link
                prefetch={false}
                href={productHref}
                scroll={false}
                onClick={() => onProductCardNavigate(product.id)}
                className="min-w-0 flex-1"
              >
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#A38A5A]">18k Gold Plated</p>
                <h3 className="mt-0.5 line-clamp-2 text-[13px] font-medium text-[#161616] transition-colors hover:text-[#8C6830] sm:text-sm">
                  {product.name}
                </h3>
                <div className="mt-1.5">{priceBlock}</div>
              </Link>

              <div className="mt-2 flex w-full shrink-0 items-center gap-2 sm:mt-0 sm:w-auto">
                <button
                  type="button"
                  aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
                  onClick={handleWishlistToggle}
                  className="flex size-9 shrink-0 items-center justify-center rounded-full border border-[#EDE6D8] transition-colors hover:bg-[#FAF7F2]"
                >
                  <Heart
                    className={cn(
                      "size-4",
                      wishlisted ? "fill-[#8C6830] text-[#8C6830]" : "text-[#78726A]",
                    )}
                    strokeWidth={1.75}
                  />
                </button>
                {addToCartButton}
              </div>
            </div>
          </div>
        ) : (
          <div className="relative flex h-full w-full min-w-0 flex-col bg-white">
            {/* Image frame */}
            <div className="relative aspect-square w-full shrink-0 overflow-hidden bg-[#FAF7F2]">
              {isCarousel ? (
                <MobilePinchZoomFrame
                  mediaQuery="(max-width: 767px)"
                  idleTouchAction="pan-y"
                  className="absolute inset-0"
                >
                  {({ imageStyle, shouldSuppressClick }) => (
                    <Link
                      prefetch={false}
                      href={productHref}
                      scroll={false}
                      onClick={(e) => {
                        if (shouldSuppressClick()) {
                          e.preventDefault();
                          e.stopPropagation();
                          return;
                        }
                        onProductCardNavigate(product.id);
                      }}
                      className="absolute inset-0 block"
                      aria-label={`View ${product.name}`}
                      onMouseEnter={handleImageMouseEnter}
                      onMouseMove={handleImageMouseMove}
                      onMouseLeave={handleImageMouseLeave}
                    >
                      <Image
                        key={`${product.id}-${displayImage}`}
                        src={activeImageSrc}
                        alt=""
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
                        style={imageStyle}
                        className="object-cover object-center transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]"
                        draggable={false}
                        priority={eagerImage && displayImage === 0}
                        loading={eagerImage && displayImage === 0 ? undefined : "lazy"}
                      />
                    </Link>
                  )}
                </MobilePinchZoomFrame>
              ) : (
                <Link
                  prefetch={false}
                  href={productHref}
                  scroll={false}
                  onClick={() => onProductCardNavigate(product.id)}
                  className="absolute inset-0 block"
                  aria-label={`View ${product.name}`}
                  onMouseEnter={handleImageMouseEnter}
                  onMouseMove={handleImageMouseMove}
                  onMouseLeave={handleImageMouseLeave}
                >
                  <Image
                    key={`${product.id}-${displayImage}`}
                    src={activeImageSrc}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
                    className="object-cover object-center transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]"
                    draggable={false}
                    priority={eagerImage && displayImage === 0}
                    loading={eagerImage && displayImage === 0 ? undefined : "lazy"}
                  />
                </Link>
              )}

              {/* Soft bottom fade so overlays stay readable */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-black/10 to-transparent" />

              {/* Left-edge tags: discount always visible, badge stacks under it */}
              <div className="pointer-events-none absolute left-0 top-3 z-20 flex flex-col items-start gap-1.5">
                {isOutOfStock ? (
                  <span className="bg-[#161616] py-1 pl-2.5 pr-3 text-[9px] font-semibold uppercase tracking-[0.16em] text-white">
                    Sold Out
                  </span>
                ) : (
                  <>
                    <DiscountTag value={discount} />
                    {product.badge ? (
                      <span className="ml-2 rounded-sm border border-white/60 bg-white/90 px-2 py-0.5 text-[8.5px] font-semibold uppercase tracking-[0.16em] text-[#161616] backdrop-blur-sm">
                        {product.badge}
                      </span>
                    ) : null}
                  </>
                )}
              </div>

              {/* Wishlist */}
              <button
                type="button"
                onClick={handleWishlistToggle}
                aria-label={
                  wishlisted
                    ? `Remove ${product.name} from wishlist`
                    : `Add ${product.name} to wishlist`
                }
                className="absolute right-2.5 top-2.5 z-20 flex size-8 items-center justify-center rounded-full bg-white/95 text-[#161616] shadow-[0_2px_8px_rgba(0,0,0,0.08)] backdrop-blur-sm transition-transform duration-200 hover:scale-110 sm:size-9"
              >
                <Heart
                  className={cn(
                    "size-4 transition-colors",
                    wishlisted ? "fill-[#8C6830] text-[#8C6830]" : "text-[#78726A] hover:text-[#161616]",
                  )}
                  strokeWidth={1.75}
                />
              </button>

              {/* Image position dots (desktop hover) */}
              {canHoverSwap && imageCount > 1 ? (
                <div
                  className={cn(
                    "pointer-events-none absolute inset-x-0 bottom-2.5 z-20 flex justify-center gap-1 transition-opacity duration-300",
                    isHoveringImage ? "opacity-100" : "opacity-0",
                  )}
                >
                  {product.images.map((_, i) => (
                    <span
                      key={i}
                      className={cn(
                        "h-[3px] rounded-full bg-white transition-all duration-300",
                        i === displayImage ? "w-4 opacity-100" : "w-1.5 opacity-60",
                      )}
                    />
                  ))}
                </div>
              ) : null}

              {/* Quick view */}
              <div className="pointer-events-none absolute inset-x-0 bottom-8 z-20 hidden translate-y-1 justify-center opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 lg:flex">
                <button
                  type="button"
                  aria-label="Quick view"
                  onClick={handleQuickView}
                  className="pointer-events-auto flex h-8 items-center gap-1.5 rounded-full bg-white/95 px-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#161616] shadow-lg backdrop-blur-sm transition-colors hover:bg-[#161616] hover:text-white"
                >
                  <Eye className="size-3.5" strokeWidth={1.5} />
                  Quick View
                </button>
              </div>
            </div>

            {/* Meta */}
            <div className="flex flex-1 flex-col justify-between bg-white px-2.5 py-2 sm:px-3 sm:py-2.5">
              <Link
                prefetch={false}
                href={productHref}
                scroll={false}
                onClick={() => onProductCardNavigate(product.id)}
                className="group/title block"
              >


                <h3 className="mt-1 line-clamp-1 font-sans text-[12.5px] font-medium text-[#161616] transition-colors group-hover/title:text-[#8C6830] sm:text-[13px]">
                  {product.name}
                </h3>
              </Link>

              <div className="mt-2 flex items-center justify-between gap-2">
                <Link
                  prefetch={false}
                  href={productHref}
                  scroll={false}
                  onClick={() => onProductCardNavigate(product.id)}
                  className="min-w-0"
                >
                  {priceBlock}
                </Link>
                {addToCartButton}
              </div>
            </div>
          </div>
        )}
      </article>

      {quickViewOpen && (
        <ProductQuickViewModal
          product={quickViewProduct}
          open={quickViewOpen}
          onOpenChange={setQuickViewOpen}
        />
      )}

      {portalReady &&
        cartToasts.length > 0 &&
        createPortal(
          <div className="pointer-events-none fixed inset-0 z-[150]">
            {cartToasts.map((toast) => (
              <div
                key={toast.id}
                style={{ top: toast.y - 20, left: toast.x - TOAST_HALF_WIDTH }}
                className="pointer-events-none absolute flex items-center gap-1.5 rounded-full border border-[#D4AF67]/30 bg-[#161616] px-3.5 py-1.5 text-xs font-medium text-white shadow-xl animate-in fade-in slide-in-from-bottom-2 duration-300"
              >
                <ShoppingBag className="size-3.5 text-[#D4AF67]" />
                <span>Added to Bag</span>
              </div>
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}