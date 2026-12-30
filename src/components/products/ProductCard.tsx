"use client";

import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { createPortal } from "react-dom";
import {
  NilmukhEyeIcon as Eye,
  NilmukhHeartIcon as Heart,
  NilmukhBagIcon as ShoppingBag,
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

export function ProductCard({ product, index = 0, layout = "carousel" }: ProductCardProps) {
  const [activeImage, setActiveImage] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const [canHoverSwap, setCanHoverSwap] = useState(false);
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [pendingAdds, setPendingAdds] = useState(0);
  const [cartToasts, setCartToasts] = useState<CartToast[]>([]);
  const toastIdRef = useRef(0);
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const pendingAddsRef = useRef(0);
  const addDebounceRef = useRef<number | null>(null);

  const { addToCart, getQuantity } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const wishlisted = isWishlisted(product.id);
  const cartQty = getQuantity(product.id);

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
    setPendingAdds(0);
    pendingAddsRef.current = 0;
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
  const displayQty = cartQty + pendingAdds;
  const tag = isOutOfStock ? "Sold out" : product.badge;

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
    const rect = addButtonRef.current?.getBoundingClientRect();
    if (!rect) return;

    const min = VIEWPORT_EDGE_MARGIN + TOAST_HALF_WIDTH;
    const x = Math.min(Math.max(rect.left + rect.width / 2, min), window.innerWidth - min);
    const y = rect.top + rect.height / 2;

    // Fly-to-cart thumbnail: pick the first actually visible cart icon (fixes mobile hitting hidden desktop header)
    /* const cartEl =
      document.querySelector('[aria-label*="cart" i]') ?? document.querySelector('a[href="/cart"]'); */
    const cartEl = Array.from(
      document.querySelectorAll('[aria-label*="cart" i], a[href="/cart"]'),
    ).find((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    });
    const cartRect = cartEl?.getBoundingClientRect();
    if (cartRect) {
      const flyer = document.createElement("div");
      const size = 56;
      const startX = rect.left + rect.width / 2 - size / 2;
      const startY = y - size / 2;
      const endX = cartRect.left + cartRect.width / 2 - size / 2;
      const endY = cartRect.top + cartRect.height / 2 - size / 2;
      Object.assign(flyer.style, {
        position: "fixed",
        left: `${startX}px`,
        top: `${startY}px`,
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: "10px",
        background: `#FAF7F2 url("${resolveProductImageSrc(product.images[0])}") center / cover`,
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
      window.setTimeout(() => flyer.remove(), 1000);
    }

    const id = ++toastIdRef.current;
    setCartToasts((prev) => [...prev, { id, x, y }]);
    window.setTimeout(() => setCartToasts((prev) => prev.filter((t) => t.id !== id)), TOAST_MS);
  };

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

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    pendingAddsRef.current += 1;
    setPendingAdds(pendingAddsRef.current);
    spawnAddEffect();
    if (addDebounceRef.current != null) window.clearTimeout(addDebounceRef.current);
    addDebounceRef.current = window.setTimeout(() => {
      addDebounceRef.current = null;
      void flushPendingAdds();
    }, ADD_DEBOUNCE_MS);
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
    <Link {...linkProps} className="block min-w-0">
      {/* <h3 className="line-clamp-2 min-h-[2.7em] text-[13.5px] leading-[1.35] text-[#161616] hover:text-[#8C6830] sm:text-[15px]">
        {product.name}
      </h3> */}
      <h3 className="line-clamp-2 text-[13.5px] font-medium leading-[1.3] text-[#161616] transition-colors hover:text-[#8C6830] sm:text-[14.5px]">
        {product.name}
      </h3>
      <div className="mt-1 flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-baseline gap-x-1.5">
          <span className="text-[15px] font-semibold text-[#161616] sm:text-[16px]">
            {formatPrice(product.price)}
          </span>
          {discount > 0 ? (
            <>
              <span className="text-[11.5px] text-[#9A9288] line-through">
                {formatPrice(product.originalPrice)}
              </span>
              <span className="text-[11.5px] font-semibold text-[#8C6830]">{discount}% off</span>
            </>
          ) : null}
        </div>
        {product.rating > 0 ? (
          <span className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-medium text-[#6B655E]">
            <Star className="size-3 fill-[#D4AF67] text-[#D4AF67]" />
            {product.rating.toFixed(1)}
          </span>
        ) : null}
      </div>
      {/* <p className="mt-0.5 truncate text-[11px] text-[#6B655E]">
        Waterproof • Free Size
      </p> */}
    </Link>
  );

  const addButton = (
    <button
      ref={addButtonRef}
      type="button"
      onClick={handleAddToCart}
      disabled={isOutOfStock}
      className={cn(
        /* "mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-full border text-[12.5px] font-medium transition-colors sm:h-11", */
        "mt-2.5 flex h-9 w-full items-center justify-center gap-2 rounded-full border text-[12px] font-medium transition-colors sm:h-10",
        isOutOfStock
          ? "cursor-not-allowed border-[#E5DED0] bg-[#F5F1E8] text-[#9A9288]"
          : "border-[#161616] text-[#161616] hover:bg-[#161616] hover:text-white active:scale-[0.98]",
      )}
    >
      <ShoppingBag className="size-4" strokeWidth={1.75} />
      {isOutOfStock ? "Sold out" : "Add to bag"}
      {!isOutOfStock && displayQty > 0 ? (
        <span
          key={displayQty}
          className="inline-flex size-5 items-center justify-center rounded-full bg-[#D4AF67] text-[10px] font-bold text-[#161616] animate-in zoom-in-50"
        >
          {displayQty}
        </span>
      ) : null}
    </button>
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

          {tag ? (
            <span className="pointer-events-none absolute left-2 top-2 z-20 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-medium text-[#161616]">
              {tag}
            </span>
          ) : null}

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
            /* isList ? "py-1" : "px-1 pt-3", */
            isList ? "py-1" : "px-1 pt-2.5",
          )}
        >
          <div className="flex items-start justify-between gap-3">
            {details}
            {isList && wishlistButton("border border-[#EDE6D8]")}
          </div>
          <div className={cn(isList && "max-w-xs")}>{addButton}</div>
        </div>
      </article>

      {quickViewOpen && (
        <ProductQuickViewModal
          product={productDetail ?? mapProductToQuickViewDetail(product)}
          open={quickViewOpen}
          onOpenChange={setQuickViewOpen}
        />
      )}

      {cartToasts.length > 0 &&
        createPortal(
          <div className="pointer-events-none fixed inset-0 z-[150]">
            {cartToasts.map((toast) => (
              <div
                key={toast.id}
                style={{ top: toast.y - 20, left: toast.x - TOAST_HALF_WIDTH }}
                className="absolute flex items-center gap-1.5 rounded-full bg-[#161616] px-3.5 py-1.5 text-xs font-medium text-white shadow-xl animate-in fade-in slide-in-from-bottom-2"
              >
                <ShoppingBag className="size-3.5 text-[#D4AF67]" />
                <span>Added to bag</span>
              </div>
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}   