"use client";

import Image from "next/image";
import {
  NilmukhGemIcon as Sparkles,
} from "@/components/shared/NilmukhIcons";
import Link from "next/link";
import { discountBanners, discountMarqueeItems } from "@/data/discountContent";

/** Banner footprint matching hero / artboard size. */
const BANNER_WIDTH = 1950;
const BANNER_HEIGHT = 528;

export function DiscountSection() {
  const banner = discountBanners[0];
  const width = banner.image.width || BANNER_WIDTH;
  const height = banner.image.height || BANNER_HEIGHT;

  return (
    <section
      aria-label="Special offers and discounts"
      className="w-full overflow-hidden bg-white p-0"
    >
      <Link 
prefetch={false}  href={banner.href} className="group relative block w-full">
        <Image
          src={banner.image}
          alt={banner.alt}
          width={width}
          height={height}
          sizes="100vw"
          className="h-auto w-full transition-opacity duration-500 group-hover:opacity-95"
          loading="lazy"
        />
      </Link>

      <div className="relative overflow-hidden border-t border-eyoliz-gold/25 bg-eyoliz-black">
        <div className="eyoliz-gold-line absolute top-0 left-0 z-10 h-px w-full opacity-30" />
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-linear-to-r from-eyoliz-black to-transparent sm:w-20" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-linear-to-l from-eyoliz-black to-transparent sm:w-20" />

        <div className="flex h-11 items-center overflow-x-auto eyoliz-scrollbar-hide [-webkit-overflow-scrolling:touch] sm:h-12">
          <div className="flex w-max shrink-0 items-center">
            {discountMarqueeItems.map((text) => (
              <span
                key={text}
                className="inline-flex shrink-0 items-center gap-4 px-8"
              >
                <Sparkles
                  className="size-3 shrink-0 text-eyoliz-gold"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span className="text-[11px] font-semibold tracking-[0.2em] text-eyoliz-white uppercase sm:text-xs">
                  {text}
                </span>
                <span
                  className="size-1.5 shrink-0 rounded-full bg-eyoliz-gold/70"
                  aria-hidden="true"
                />
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
