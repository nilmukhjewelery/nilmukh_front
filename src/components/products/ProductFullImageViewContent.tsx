"use client";

import Image from "next/image";
import {
  NilmukhCloseIcon as X,
} from "@/components/shared/NilmukhIcons";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Minus, Plus, RotateCcw, ZoomIn } from "lucide-react";
import {
  FULL_IMAGE_ZOOM_DEFAULT,
  FULL_IMAGE_ZOOM_MAX,
  FULL_IMAGE_ZOOM_MIN,
  FULL_IMAGE_ZOOM_STEP,
  FULL_IMAGE_ZOOM_TAP,
  clampFullImagePan,
  clampFullImageZoom,
  getProductFullImageViewHref,
  parseFullImageViewIndex,
  stepFullImageZoom,
  type FullImagePan,
} from "@/lib/productFullImageView";
import { getProductHref } from "@/lib/productSlug";
import {
  resolveProductImageSrc,
} from "@/lib/productImage";
import type { ProductDetail } from "@/types/ProductDetail";
import { cn } from "@/lib/utils";

type ProductFullImageViewContentProps = {
  product: ProductDetail;
  initialIndex: number;
};

function distanceBetween(
  a: { x: number; y: number },
  b: { x: number; y: number },
) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function midpointBetween(
  a: { x: number; y: number },
  b: { x: number; y: number },
): FullImagePan {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

export function ProductFullImageViewContent({
  product,
  initialIndex,
}: ProductFullImageViewContentProps) {
  const router = useRouter();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const modeRef = useRef<"none" | "pan" | "pinch">("none");
  const panStartRef = useRef<FullImagePan>({ x: 0, y: 0 });
  const pointerOriginRef = useRef<{ x: number; y: number } | null>(null);
  const pinchStartDistanceRef = useRef(0);
  const pinchStartScaleRef = useRef(1);
  const pinchOriginRef = useRef<FullImagePan>({ x: 0, y: 0 });
  const lastTapRef = useRef<{ time: number; x: number; y: number } | null>(null);
  const scaleRef = useRef(FULL_IMAGE_ZOOM_DEFAULT);
  const panRef = useRef<FullImagePan>({ x: 0, y: 0 });
  const interactingRef = useRef(false);

  const imageAlt = product.name.trim() || product.slug || "Product image";
  const productHref = getProductHref(product);
  const maxIndex = Math.max(0, product.images.length - 1);
  const [activeIndex, setActiveIndex] = useState(() =>
    parseFullImageViewIndex(String(initialIndex), maxIndex),
  );
  const [scale, setScale] = useState(FULL_IMAGE_ZOOM_DEFAULT);
  const [pan, setPan] = useState<FullImagePan>({ x: 0, y: 0 });
  const isZoomed = scale > FULL_IMAGE_ZOOM_MIN + 0.01;

  scaleRef.current = scale;
  panRef.current = pan;

  const closeToProduct = useCallback(() => {
    router.replace(productHref);
  }, [productHref, router]);

  const resetZoom = useCallback(() => {
    setScale(FULL_IMAGE_ZOOM_DEFAULT);
    setPan({ x: 0, y: 0 });
  }, []);

  const goTo = useCallback(
    (index: number) => {
      const next = Math.max(0, Math.min(index, maxIndex));
      setActiveIndex(next);
      setScale(FULL_IMAGE_ZOOM_DEFAULT);
      setPan({ x: 0, y: 0 });
      router.replace(getProductFullImageViewHref(product.slug, next), {
        scroll: false,
      });
    },
    [maxIndex, product.slug, router],
  );

  const goPrev = useCallback(() => {
    if (activeIndex > 0) goTo(activeIndex - 1);
  }, [activeIndex, goTo]);

  const goNext = useCallback(() => {
    if (activeIndex < maxIndex) goTo(activeIndex + 1);
  }, [activeIndex, goTo, maxIndex]);

  const getStageSize = useCallback(() => {
    const el = stageRef.current;
    return {
      width: el?.clientWidth ?? 1,
      height: el?.clientHeight ?? 1,
    };
  }, []);

  const applyZoomAtPoint = useCallback(
    (nextScale: number, clientX: number, clientY: number) => {
      const el = stageRef.current;
      const clamped = clampFullImageZoom(nextScale);
      if (!el || clamped <= FULL_IMAGE_ZOOM_MIN) {
        setScale(FULL_IMAGE_ZOOM_DEFAULT);
        setPan({ x: 0, y: 0 });
        return;
      }

      const rect = el.getBoundingClientRect();
      const { width, height } = getStageSize();
      const prevScale = scaleRef.current;
      const prevPan = panRef.current;
      const ratio = clamped / prevScale;
      const offsetX = clientX - rect.left - width / 2;
      const offsetY = clientY - rect.top - height / 2;
      const nextPan = clampFullImagePan(
        {
          x: offsetX - (offsetX - prevPan.x) * ratio,
          y: offsetY - (offsetY - prevPan.y) * ratio,
        },
        clamped,
        width,
        height,
      );

      setScale(clamped);
      setPan(nextPan);
    },
    [getStageSize],
  );

  const zoomByStep = useCallback(
    (direction: 1 | -1) => {
      const el = stageRef.current;
      const next = stepFullImageZoom(scaleRef.current, direction);
      if (next <= FULL_IMAGE_ZOOM_MIN) {
        resetZoom();
        return;
      }
      if (!el) {
        setScale(next);
        return;
      }
      const rect = el.getBoundingClientRect();
      applyZoomAtPoint(next, rect.left + rect.width / 2, rect.top + rect.height / 2);
    },
    [applyZoomAtPoint, resetZoom],
  );

  const toggleZoomAtCenter = useCallback(() => {
    const el = stageRef.current;
    if (scaleRef.current > FULL_IMAGE_ZOOM_MIN + 0.01) {
      resetZoom();
      return;
    }
    if (!el) {
      setScale(FULL_IMAGE_ZOOM_TAP);
      return;
    }
    const rect = el.getBoundingClientRect();
    applyZoomAtPoint(
      FULL_IMAGE_ZOOM_TAP,
      rect.left + rect.width / 2,
      rect.top + rect.height / 2,
    );
  }, [applyZoomAtPoint, resetZoom]);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (scaleRef.current > FULL_IMAGE_ZOOM_MIN + 0.01) {
          resetZoom();
          return;
        }
        closeToProduct();
        return;
      }
      if (event.key === "+" || event.key === "=") {
        event.preventDefault();
        zoomByStep(1);
        return;
      }
      if (event.key === "-" || event.key === "_") {
        event.preventDefault();
        zoomByStep(-1);
        return;
      }
      if (event.key === "0") {
        resetZoom();
        return;
      }
      if (scaleRef.current > FULL_IMAGE_ZOOM_MIN + 0.01) return;
      if (event.key === "ArrowLeft") goPrev();
      if (event.key === "ArrowRight") goNext();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeToProduct, goNext, goPrev, resetZoom, zoomByStep]);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    interactingRef.current = true;
    pointersRef.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });
    event.currentTarget.setPointerCapture(event.pointerId);

    if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      modeRef.current = "pinch";
      pinchStartDistanceRef.current = distanceBetween(pts[0], pts[1]);
      pinchStartScaleRef.current = scaleRef.current;
      pinchOriginRef.current = midpointBetween(pts[0], pts[1]);
      panStartRef.current = panRef.current;
      pointerOriginRef.current = null;
      return;
    }

    pointerOriginRef.current = { x: event.clientX, y: event.clientY };
    panStartRef.current = panRef.current;
    modeRef.current =
      scaleRef.current > FULL_IMAGE_ZOOM_MIN + 0.01 ? "pan" : "none";
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(event.pointerId)) return;
    pointersRef.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });

    if (modeRef.current === "pinch" && pointersRef.current.size >= 2) {
      const pts = Array.from(pointersRef.current.values());
      const dist = distanceBetween(pts[0], pts[1]);
      if (pinchStartDistanceRef.current <= 0) return;
      const nextScale = clampFullImageZoom(
        pinchStartScaleRef.current * (dist / pinchStartDistanceRef.current),
      );
      applyZoomAtPoint(
        nextScale,
        pinchOriginRef.current.x,
        pinchOriginRef.current.y,
      );
      return;
    }

    if (modeRef.current === "pan" && pointerOriginRef.current) {
      const { width, height } = getStageSize();
      const dx = event.clientX - pointerOriginRef.current.x;
      const dy = event.clientY - pointerOriginRef.current.y;
      setPan(
        clampFullImagePan(
          {
            x: panStartRef.current.x + dx,
            y: panStartRef.current.y + dy,
          },
          scaleRef.current,
          width,
          height,
        ),
      );
    }
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerOriginRef.current;
    const mode = modeRef.current;
    pointersRef.current.delete(event.pointerId);
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      /* already released */
    }

    if (pointersRef.current.size === 1) {
      const remaining = pointersRef.current.values().next().value;
      modeRef.current =
        scaleRef.current > FULL_IMAGE_ZOOM_MIN + 0.01 ? "pan" : "none";
      panStartRef.current = panRef.current;
      pointerOriginRef.current = remaining
        ? { x: remaining.x, y: remaining.y }
        : null;
      return;
    }

    if (pointersRef.current.size > 0) return;

    interactingRef.current = false;

    if (mode === "pinch") {
      modeRef.current = "none";
      pointerOriginRef.current = null;
      if (scaleRef.current <= FULL_IMAGE_ZOOM_MIN + 0.01) resetZoom();
      return;
    }

    if (start) {
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      const moved = Math.hypot(dx, dy) > 12;

      if (!moved) {
        const now = Date.now();
        const last = lastTapRef.current;
        if (
          last &&
          now - last.time < 320 &&
          Math.hypot(event.clientX - last.x, event.clientY - last.y) < 28
        ) {
          lastTapRef.current = null;
          if (scaleRef.current > FULL_IMAGE_ZOOM_MIN + 0.01) {
            resetZoom();
          } else {
            applyZoomAtPoint(FULL_IMAGE_ZOOM_TAP, event.clientX, event.clientY);
          }
        } else {
          lastTapRef.current = {
            time: now,
            x: event.clientX,
            y: event.clientY,
          };
        }
      } else if (mode !== "pan" && scaleRef.current <= FULL_IMAGE_ZOOM_MIN + 0.01) {
        if (dx > 56) goPrev();
        else if (dx < -56) goNext();
      }
    }

    modeRef.current = "none";
    pointerOriginRef.current = null;
    if (scaleRef.current <= FULL_IMAGE_ZOOM_MIN + 0.01) resetZoom();
  };

  const onWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    event.preventDefault();
    const delta =
      event.deltaY > 0 ? -FULL_IMAGE_ZOOM_STEP * 0.35 : FULL_IMAGE_ZOOM_STEP * 0.35;
    const next = clampFullImageZoom(scaleRef.current + delta);
    if (next <= FULL_IMAGE_ZOOM_MIN) {
      resetZoom();
      return;
    }
    applyZoomAtPoint(next, event.clientX, event.clientY);
  };

  const currentSrc = resolveProductImageSrc(product.images[activeIndex]);
  const nextSrc =
    activeIndex < maxIndex
      ? resolveProductImageSrc(product.images[activeIndex + 1])
      : null;
  const hasMultiple = product.images.length > 1;
  const zoomPercent = Math.round(scale * 100);

  return (
    <div className="fixed inset-0 z-[200] flex flex-col bg-eyoliz-white">
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-eyoliz-beige/60 px-3 py-3 sm:px-5 sm:py-2">
        <button
          type="button"
          onClick={closeToProduct}
          aria-label="Close and return to product"
          className="flex size-10 items-center justify-center rounded-full text-eyoliz-black transition-colors hover:bg-eyoliz-champagne/60"
        >
          <X className="size-5" strokeWidth={1.5} />
        </button>
        <p className="min-w-0 flex-1 truncate text-center text-xs font-medium text-eyoliz-black/55 sm:text-sm">
          {product.name}
        </p>
        <span className="w-10 shrink-0 text-right text-[11px] text-eyoliz-black/45 sm:text-xs">
          {activeIndex + 1}/{product.images.length}
        </span>
      </header>

      <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
        <div
          ref={stageRef}
          className={cn(
            "relative flex min-h-0 flex-1 touch-none items-center justify-center overflow-hidden",
            isZoomed ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in",
          )}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onWheel={onWheel}
          role="img"
          aria-label={`${imageAlt}. Double-tap or use controls to zoom.`}
        >
          <div className="relative flex h-full w-full max-w-[min(100%,920px)] items-center justify-center px-3 py-4 sm:px-6 sm:py-6">
            <div
              className="relative h-full w-full max-h-[min(78dvh,760px)] will-change-transform"
              style={{
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${scale})`,
                transition: interactingRef.current
                  ? "none"
                  : "transform 180ms ease-out",
              }}
            >
              <Image
                src={currentSrc}
                alt={imageAlt}
                fill
                priority
                sizes="100vw"
                draggable={false}
                className="pointer-events-none select-none object-contain object-center"
              />
            </div>
          </div>

          {hasMultiple && activeIndex < maxIndex && !isZoomed && nextSrc ? (
            <button
              type="button"
              onClick={goNext}
              aria-label="View next image preview"
              className="absolute top-1/2 right-0 z-10 hidden h-[min(68dvh,640px)] w-14 -translate-y-1/2 overflow-hidden border-l border-eyoliz-beige/80 bg-eyoliz-ivory/80 sm:block md:w-16"
            >
              <Image
                src={nextSrc}
                alt=""
                fill
                sizes="64px"
                className="object-cover object-left opacity-80"
              />
            </button>
          ) : null}
        </div>

        {/* <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-0.5 rounded-full border border-eyoliz-beige/80 bg-eyoliz-white/95 p-1 shadow-sm sm:bottom-5">
          <button
            type="button"
            onClick={() => zoomByStep(-1)}
            disabled={scale <= FULL_IMAGE_ZOOM_MIN}
            aria-label="Zoom out"
            className="flex size-9 items-center justify-center rounded-full text-eyoliz-black transition-colors hover:bg-eyoliz-champagne/70 disabled:opacity-35"
          >
            <Minus className="size-4" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={toggleZoomAtCenter}
            aria-label={isZoomed ? "Reset zoom" : "Zoom in"}
            className="flex min-w-14 items-center justify-center gap-1 rounded-full px-2 text-[11px] font-medium tabular-nums text-eyoliz-black/70 transition-colors hover:bg-eyoliz-champagne/70"
          >
            {isZoomed ? (
              <RotateCcw className="size-3.5" strokeWidth={1.5} />
            ) : (
              <ZoomIn className="size-3.5" strokeWidth={1.5} />
            )}
            {zoomPercent}%
          </button>
          <button
            type="button"
            onClick={() => zoomByStep(1)}
            disabled={scale >= FULL_IMAGE_ZOOM_MAX}
            aria-label="Zoom in"
            className="flex size-9 items-center justify-center rounded-full text-eyoliz-black transition-colors hover:bg-eyoliz-champagne/70 disabled:opacity-35"
          >
            <Plus className="size-4" strokeWidth={1.5} />
          </button>
        </div> */}
      </div>

      {hasMultiple ? (
        <footer className="shrink-0 border-t border-eyoliz-beige/60 px-4 py-4 sm:py-5">
          <div className="mx-auto flex max-w-lg items-center justify-center gap-2">
            {product.images.map((_, index) => (
              <button
                key={index}
                type="button"
                aria-label={`Go to image ${index + 1}`}
                aria-current={index === activeIndex ? "true" : undefined}
                onClick={() => goTo(index)}
                className={cn(
                  "rounded-full transition-all duration-300",
                  index === activeIndex
                    ? "size-2.5 bg-eyoliz-black"
                    : "size-2 bg-eyoliz-beige hover:bg-eyoliz-gold/70",
                )}
              />
            ))}
          </div>

          <div className="mx-auto mt-4 flex max-w-xl justify-center gap-2 overflow-x-auto eyoliz-scrollbar-hide">
            {product.images.map((img, index) => {
              const thumbSrc = resolveProductImageSrc(img);
              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => goTo(index)}
                  aria-label={`View image ${index + 1}`}
                  className={cn(
                    "relative size-14 shrink-0 overflow-hidden rounded-lg border-2 transition-all sm:size-16",
                    index === activeIndex
                      ? "border-eyoliz-gold shadow-sm"
                      : "border-eyoliz-beige/80 opacity-75 hover:opacity-100",
                  )}
                >
                  <Image
                    src={thumbSrc}
                    alt={`${imageAlt} thumbnail ${index + 1}`}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </button>
              );
            })}
          </div>
        </footer>
      ) : null}
    </div>
  );
}
