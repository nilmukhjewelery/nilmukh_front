"use client";

import Image, { type StaticImageData } from "next/image";
import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import {
  AUTOPLAY_MS,
  BANNER_HEIGHT,
  BANNER_WIDTH,
} from "@/lib/heroBanner";

export type PageImageHeroProps = {
  images: StaticImageData[];
  alt: string;
  autoplay?: boolean;
  /** Accessible label for the hero region */
  ariaLabel?: string;
};

export function PageImageHero({
  images,
  alt,
  autoplay = true,
  ariaLabel = "Page banner",
}: PageImageHeroProps) {
  const slides = images.length > 0 ? images : [];
  const hasMultiple = slides.length > 1;
  const [current, setCurrent] = useState(0);

  const goTo = useCallback(
    (index: number) => {
      setCurrent((index + slides.length) % slides.length);
    },
    [slides.length],
  );

  const next = useCallback(() => {
    setCurrent((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (!hasMultiple || !autoplay) return;
    const timer = window.setInterval(next, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [next, hasMultiple, autoplay]);

  if (slides.length === 0) return null;

  return (
    <section
      className="relative w-full overflow-hidden bg-eyoliz-champagne"
      aria-label={ariaLabel}
      aria-roledescription={hasMultiple ? "carousel" : undefined}
    >
      <div className="relative w-full">
        {slides.map((image, index) => {
          const width = image.width || BANNER_WIDTH;
          const height = image.height || BANNER_HEIGHT;
          const isActive = index === current;
          const slideAlt =
            hasMultiple ? `${alt} — slide ${index + 1}` : alt;

          return (
            <div
              key={`${image.src}-${index}`}
              className={cn(
                "w-full transition-opacity duration-700 ease-out",
                isActive
                  ? "relative z-10 opacity-100"
                  : "pointer-events-none absolute inset-x-0 top-0 z-0 opacity-0",
              )}
              aria-hidden={!isActive}
            >
              <Image
                src={image}
                alt={slideAlt}
                width={width}
                height={height}
                sizes="100vw"
                className="h-auto w-full"
                priority={index === 0}
                fetchPriority={index === 0 ? "high" : "auto"}
                loading={index === 0 ? undefined : "lazy"}
                draggable={false}
              />
            </div>
          );
        })}
      </div>

      {hasMultiple ? (
        <div
          className="absolute bottom-4 left-1/2 z-20 hidden -translate-x-1/2 items-center gap-2 md:flex"
          role="tablist"
          aria-label="Banner pagination"
        >
          {slides.map((_, index) => (
            <button
              key={index}
              type="button"
              role="tab"
              aria-selected={index === current}
              aria-label={`Go to banner ${index + 1}`}
              onClick={() => goTo(index)}
              className="group flex h-5 items-center px-0.5"
            >
              <span
                className={cn(
                  "block h-1.5 rounded-full transition-all duration-300",
                  index === current
                    ? "w-7 bg-eyoliz-gold-dark"
                    : "w-1.5 bg-eyoliz-black/25 group-hover:bg-eyoliz-gold/60",
                )}
              />
            </button>
          ))}
        </div>
      ) : null}
    </section>
  );
}
