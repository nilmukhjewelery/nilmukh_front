"use client";

import Link from "next/link";
import {
  NilmukhArrowRightIcon as ArrowRight,
} from "@/components/shared/NilmukhIcons";
import { AboutFadeIn } from "@/components/about/AboutFadeIn";
import { cn } from "@/lib/utils";

export function AboutCtaSection() {
  return (
    <AboutFadeIn className="mt-10 lg:mt-12">
      <div className="relative overflow-hidden rounded-3xl border border-eyoliz-gold/25 bg-eyoliz-black px-6 py-10 text-center sm:px-10 sm:py-12">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(140,104,48,0.18)_0%,transparent_60%)]" />
        <div className="relative">
          <p className="text-[10px] font-medium tracking-[0.22em] text-eyoliz-gold-light uppercase">
            Explore Collections
          </p>
          <h2 className="mt-2.5 font-mono text-2xl tracking-wide text-eyoliz-white sm:text-3xl">
            Discover Your Next Favourite Piece
          </h2>
          <p className="mx-auto mt-3.5 max-w-lg text-sm leading-relaxed text-eyoliz-white/65 sm:mt-4">
            Browse new arrivals, women&apos;s elegance, and men&apos;s signature
            styles from nilmukh — crafted for everyday wear and special
            celebrations.
          </p>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:mt-8 sm:flex-row">
            <Link
              prefetch={false}
              href="/new-arrivals"
              className={cn(
                "inline-flex h-11 items-center justify-center gap-2 rounded-full bg-eyoliz-gold px-7",
                "text-xs font-semibold tracking-[0.14em] text-eyoliz-black uppercase transition-colors hover:bg-eyoliz-gold-light",
              )}
            >
              New Arrivals
              <ArrowRight className="size-4" strokeWidth={1.5} />
            </Link>
            <Link
              prefetch={false}
              href="/women"
              className={cn(
                "inline-flex h-11 items-center justify-center rounded-full border border-eyoliz-gold/50 px-7",
                "text-xs font-medium tracking-[0.14em] text-eyoliz-white uppercase transition-colors hover:border-eyoliz-gold hover:bg-eyoliz-gold/10",
              )}
            >
              Shop Women
            </Link>
            <Link
              prefetch={false}
              href="/men"
              className={cn(
                "inline-flex h-11 items-center justify-center rounded-full border border-eyoliz-white/25 px-7",
                "text-xs font-medium tracking-[0.14em] text-eyoliz-white/90 uppercase transition-colors hover:border-eyoliz-gold/50 hover:text-eyoliz-gold-light",
              )}
            >
              Shop Men
            </Link>
          </div>
        </div>
      </div>
    </AboutFadeIn>
  );
}
