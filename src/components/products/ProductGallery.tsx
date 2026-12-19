"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ZoomIn } from "lucide-react";
import type { ProductDetail } from "@/types/ProductDetail";
import { getProductFullImageViewHref } from "@/lib/productFullImageView";
import {
  resolveProductImageSrc,
} from "@/lib/productImage";
import { cn } from "@/lib/utils";
import {
  PRODUCT_JEWEL_SHAPE,
  PRODUCT_JEWEL_SHAPE_SM,
} from "@/components/products/productJewelShape";
import { MobilePinchZoomFrame } from "@/components/products/MobilePinchZoomFrame";

type ProductGalleryProps = {
  product: ProductDetail;
  className?: string;
  imageClassName?: string;
};

export function ProductGallery({
  product,
  className,
  imageClassName,
}: ProductGalleryProps) {
  const router = useRouter();
  const [activeIndex, setActiveIndex] = useState(0);
  const [mobileZoomed, setMobileZoomed] = useState(false);
  const mainScrollRef = useRef<HTMLDivElement | null>(null);
  const thumbRailRef = useRef<HTMLDivElement | null>(null);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const imageAlt = product.name.trim() || product.slug || "Product image";
  const activeImageSrc = resolveProductImageSrc(product.images[activeIndex]);
  const hasMultiple = product.images.length > 1;

  useEffect(() => {
    setActiveIndex(0);
    setMobileZoomed(false);
    mainScrollRef.current?.scrollTo({ left: 0, behavior: "auto" });
  }, [product.id]);

  // Keep active thumb in the rail only (never window / page scroll).
  useEffect(() => {
    const rail = thumbRailRef.current;
    const thumb = thumbRefs.current[activeIndex];
    if (!rail || !thumb) return;

    const railRect = rail.getBoundingClientRect();
    const thumbRect = thumb.getBoundingClientRect();
    const vertical = rail.scrollHeight > rail.clientHeight + 1;

    if (vertical) {
      if (thumbRect.top >= railRect.top && thumbRect.bottom <= railRect.bottom) return;
      rail.scrollTop +=
        thumbRect.top < railRect.top
          ? thumbRect.top - railRect.top - 4
          : thumbRect.bottom - railRect.bottom + 4;
      return;
    }

    if (thumbRect.left >= railRect.left && thumbRect.right <= railRect.right) return;
    rail.scrollLeft +=
      thumbRect.left < railRect.left
        ? thumbRect.left - railRect.left - 4
        : thumbRect.right - railRect.right + 4;
  }, [activeIndex]);

  const scrollMainTo = useCallback(
    (index: number) => {
      const next = Math.max(0, Math.min(index, product.images.length - 1));
      setActiveIndex(next);
      const el = mainScrollRef.current;
      if (el) el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
    },
    [product.images.length],
  );

  const onMainScroll = useCallback(() => {
    const el = mainScrollRef.current;
    if (!el?.clientWidth) return;
    const next = Math.round(el.scrollLeft / el.clientWidth);
    setActiveIndex((prev) =>
      next === prev ? prev : Math.max(0, Math.min(next, product.images.length - 1)),
    );
  }, [product.images.length]);

  return (
    <div
      className={cn(
        "flex min-w-0 flex-col gap-3",
        hasMultiple && "lg:flex-row lg:items-stretch lg:gap-3",
        className,
      )}
    >
      {/* Mobile — swipe photos + two-finger pinch zoom */}
      <div className="order-1 min-w-0 lg:hidden">
        <div className="relative">
          <div
            ref={mainScrollRef}
            onScroll={onMainScroll}
            className={cn(
              "flex snap-x snap-mandatory overscroll-x-contain",
              "eyoliz-scrollbar-hide [-webkit-overflow-scrolling:touch]",
              mobileZoomed
                ? "overflow-x-hidden touch-none"
                : "overflow-x-auto [touch-action:pan-x_pan-y]",
              PRODUCT_JEWEL_SHAPE,
              "ring-1 ring-eyoliz-beige/80",
              imageClassName,
            )}
            aria-label="Product photos"
          >
            {product.images.map((img, i) => {
              const src = resolveProductImageSrc(img);
              return (
                <MobilePinchZoomFrame
                  key={`${product.id}-${i}`}
                  asButton
                  mediaQuery="(max-width: 1023px)"
                  idleTouchAction="pan"
                  resetKey={activeIndex}
                  aria-label={`Open full screen image ${i + 1}`}
                  className="relative aspect-[4/5] sm:aspect-square w-full min-w-full shrink-0 snap-center snap-always bg-eyoliz-ivory"
                  onZoomChange={(zoomed) => {
                    if (i === activeIndex) setMobileZoomed(zoomed);
                    if (!zoomed && i === activeIndex) setMobileZoomed(false);
                  }}
                  onSafeClick={() =>
                    router.push(getProductFullImageViewHref(product.slug, i))
                  }
                >
                  {({ imageStyle }) => (
                    <Image
                      src={src}
                      alt={`${imageAlt} — view ${i + 1}`}
                      fill
                      sizes="100vw"
                      style={imageStyle}
                      className="pointer-events-none object-cover object-center"
                      priority={i === 0}
                      draggable={false}
                    />
                  )}
                </MobilePinchZoomFrame>
              );
            })}
          </div>

          <span className="pointer-events-none absolute right-3 bottom-3 z-10 flex size-9 items-center justify-center rounded-full border border-eyoliz-beige/80 bg-eyoliz-white/90 text-eyoliz-black/55 shadow-sm">
            <ZoomIn className="size-4" strokeWidth={1.5} />
          </span>
        </div>

        {hasMultiple ? (
          <div className="mt-2 flex items-center justify-center gap-1.5">
            {product.images.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Go to image ${i + 1}`}
                aria-current={i === activeIndex ? "true" : undefined}
                onClick={() => scrollMainTo(i)}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  i === activeIndex ? "w-4 bg-eyoliz-gold-dark" : "w-1.5 bg-eyoliz-beige",
                )}
              />
            ))}
          </div>
        ) : null}
      </div>

      {/* Desktop */}
      <Link 
        prefetch={false} 
        href={getProductFullImageViewHref(product.slug, activeIndex)}
        aria-label="Open full screen image view"
        className={cn(
          "group relative order-1 hidden aspect-square w-full lg:max-h-[540px] overflow-hidden bg-eyoliz-ivory lg:order-2 lg:block",
          PRODUCT_JEWEL_SHAPE,
          "ring-1 ring-eyoliz-beige/80",
          imageClassName,
        )}
      >
        <Image
          src={activeImageSrc}
          alt={imageAlt}
          fill
          sizes="(min-width: 1024px) 55vw, 100vw"
          className="object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
          priority
        />
        <span className="absolute right-3 bottom-3 flex size-9 items-center justify-center rounded-full border border-eyoliz-beige/80 bg-eyoliz-white/90 text-eyoliz-black/55 shadow-sm transition-colors group-hover:border-eyoliz-gold/45 group-hover:text-eyoliz-gold-dark sm:right-4 sm:bottom-4">
          <ZoomIn className="size-4" strokeWidth={1.5} />
        </span>
      </Link>

      {hasMultiple ? (
        <div
          ref={thumbRailRef}
          className={cn(
            "order-2 min-w-0 overflow-x-auto overscroll-x-none scroll-smooth eyoliz-scrollbar-hide pb-0.5 [-webkit-overflow-scrolling:touch]",
            "lg:order-1 lg:w-[4.25rem] lg:shrink-0 lg:self-stretch lg:overflow-x-hidden lg:overflow-y-auto lg:overscroll-y-contain lg:pb-0 lg:pr-0.5",
          )}
          aria-label="Product image thumbnails"
        >
          <div
            className={cn(
              "flex w-max min-w-full gap-2 px-0.5",
              "lg:h-full lg:w-auto lg:min-w-0 lg:flex-col lg:gap-2 lg:px-0",
            )}
          >
            {product.images.map((img, i) => {
              const imageSrc = resolveProductImageSrc(img);
              const isActive = i === activeIndex;

              return (
                <button
                  key={i}
                  ref={(el) => {
                    thumbRefs.current[i] = el;
                  }}
                  type="button"
                  onClick={() => scrollMainTo(i)}
                  onMouseEnter={() => {
                    if (window.matchMedia("(min-width: 1024px)").matches) {
                      setActiveIndex(i);
                    }
                  }}
                  aria-label={`View image ${i + 1}`}
                  aria-current={isActive ? "true" : undefined}
                  className={cn(
                    "relative shrink-0 overflow-hidden bg-eyoliz-ivory transition-all duration-300",
                    PRODUCT_JEWEL_SHAPE_SM,
                    "size-16 sm:size-[4.5rem] lg:size-[3.75rem] xl:size-16",
                    isActive
                      ? "ring-2 ring-eyoliz-gold shadow-sm"
                      : "ring-1 ring-eyoliz-beige/80 opacity-75 hover:ring-eyoliz-gold/40 hover:opacity-100",
                  )}
                >
                  <Image
                    src={imageSrc}
                    alt={`${imageAlt} — view ${i + 1}`}
                    fill
                    sizes="72px"
                    className="pointer-events-none object-cover object-center"
                    loading="lazy"
                    draggable={false}
                  />
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
