"use client";

import Image from "next/image";
import {
  NilmukhArrowRightIcon as ArrowRight,
  NilmukhCheckIcon as Check,
  NilmukhGemIcon as Sparkles,
} from "@/components/shared/NilmukhIcons";
import Link from "next/link";
import hero1 from "@/assets/Hero/Hero_1.webp";
import womenNecklace from "@/assets/products/women/women_necklace_1.webp";

export function FeaturedEditorialSection() {
  return (
    <section className="bg-[#FAF7F2] py-6 sm:py-7 lg:py-8 overflow-hidden" aria-labelledby="featured-collection-heading">
      <div className="mx-auto max-w-[1140px] px-3 sm:px-4 lg:px-6">
        <div className="grid items-center gap-6 lg:grid-cols-12 lg:gap-10 xl:gap-14">
          {/* Left Column: Large Editorial Image with Floating Product Vignette */}
          <div className="relative lg:col-span-6">
            <div className="relative aspect-[3/4] sm:aspect-[4/5] w-full overflow-hidden rounded-md bg-[#EDE5D8] shadow-xl">
              <Image
                src={hero1}
                alt="The Art of Everyday Elegance — Model wearing nilmukh"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-[center_20%] transition-transform duration-700 hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
            </div>

            {/* Floating Luxury Vignette Card */}
            <div className="absolute -bottom-6 -right-3 sm:-bottom-8 sm:-right-6 z-20 flex max-w-[220px] sm:max-w-[260px] items-center gap-3 rounded-md border border-[#EFE9DF] bg-white/95 p-3 sm:p-4 shadow-xl backdrop-blur-md">
              <div className="relative size-14 sm:size-16 shrink-0 overflow-hidden rounded-xs bg-[#F7F2EA]">
                <Image
                  src={womenNecklace}
                  alt="Featured Statement Pendant"
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0">
                <span className="text-[9px] font-semibold tracking-wider text-[#8C6830] uppercase">
                  Featured Piece
                </span>
                <p className="truncate text-xs font-medium text-[#161616]">
                  Nilmukh Layered Chain
                </p>
                <p className="mt-0.5 text-xs font-semibold text-[#161616]">
                  ₹1,499
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Editorial Storytelling */}
          <div className="lg:col-span-6 lg:pl-6">
            <div className="inline-flex items-center gap-2 text-[10.5px] font-semibold tracking-[0.24em] text-[#8C6830] uppercase">
              <Sparkles className="size-3.5" />
              <span>Editorial Spotlight</span>
            </div>

            <h2
              id="featured-collection-heading"
              className="mt-3 font-serif text-3xl font-light leading-[1.18] tracking-tight text-[#161616] sm:text-4xl lg:text-5xl"
            >
              The Art of Everyday Elegance
            </h2>

            <p className="mt-4 text-sm font-normal leading-relaxed text-[#5A544E] sm:text-base sm:leading-7">
              Pieces that complement your everyday style, from quiet mornings to memorable evenings.
              Designed with timeless proportions and crafted in durable 18k gold plating, every piece
              elevates your personal wardrobe effortlessly.
            </p>

            <div className="mt-6 space-y-3 sm:mt-8">
              <div className="flex items-center gap-3 text-xs sm:text-sm text-[#161616]">
                <span className="flex size-5 items-center justify-center rounded-full bg-[#8C6830]/15 text-[#8C6830]">
                  <Check className="size-3 stroke-[2.5]" />
                </span>
                <span>Waterproof, sweat-proof, and anti-tarnish everyday wear</span>
              </div>
              <div className="flex items-center gap-3 text-xs sm:text-sm text-[#161616]">
                <span className="flex size-5 items-center justify-center rounded-full bg-[#8C6830]/15 text-[#8C6830]">
                  <Check className="size-3 stroke-[2.5]" />
                </span>
                <span>Hypoallergenic & skin-friendly for sensitive skin</span>
              </div>
              <div className="flex items-center gap-3 text-xs sm:text-sm text-[#161616]">
                <span className="flex size-5 items-center justify-center rounded-full bg-[#8C6830]/15 text-[#8C6830]">
                  <Check className="size-3 stroke-[2.5]" />
                </span>
                <span>Designed for stacking, layering, and individual expression</span>
              </div>
            </div>

            <div className="mt-8 flex items-center gap-4 sm:mt-10">
              <Link
                href="/shop?collection=everyday"
                className="group inline-flex h-12 items-center gap-3 rounded-full bg-[#161616] px-7 text-xs font-semibold tracking-[0.16em] text-white uppercase shadow-lg transition-all duration-300 hover:bg-[#8C6830]"
              >
                <span>Explore the Collection</span>
                <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
