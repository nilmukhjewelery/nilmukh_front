"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  NilmukhArrowRightIcon as ArrowRight,
  NilmukhChevronLeftIcon as ChevronLeft,
  NilmukhChevronRightIcon as ChevronRight,
} from "@/components/shared/NilmukhIcons";
import hero1 from "@/assets/Hero/Hero_1.webp";
import hero2 from "@/assets/Hero/Hero_2.webp";
import hero3 from "@/assets/Hero/Hero_3.webp";
import hero4 from "@/assets/Hero/Hero_4.webp";
import { cn } from "@/lib/utils";

type HeroSlide = {
  image: StaticImageData;
  eyebrow: string;
  title: string;
  subtitle: string;
  primaryCtaText: string;
  primaryCtaHref: string;
  secondaryCtaText: string;
  secondaryCtaHref: string;
};

/* const SLIDES: HeroSlide[] = [
  {
    image: hero2,
    eyebrow: "Autumn / Winter Edit",
    title: "Jewellery That Moves With You",
    subtitle: "Discover timeless pieces designed to elevate every moment.",
    primaryCtaText: "Explore Collection",
    primaryCtaHref: "/shop",
    secondaryCtaText: "New Arrivals",
    secondaryCtaHref: "/new-arrivals",
  },
  {
    image: hero1,
    eyebrow: "Signature 18k Craftsmanship",
    title: "The Art of Everyday Elegance",
    subtitle: "Waterproof, anti-tarnish, and hypoallergenic daily essentials.",
    primaryCtaText: "Shop Best Sellers",
    primaryCtaHref: "/shop?sort_by=best_seller",
    secondaryCtaText: "View Lookbook",
    secondaryCtaHref: "/about",
  },
  {
    image: hero3,
    eyebrow: "Heritage & Modern Bridal",
    title: "Crafted for Unforgettable Occasions",
    subtitle: "Exquisite temple craft and regal finishes celebrating your shine.",
    primaryCtaText: "Shop Festive & Bridal",
    primaryCtaHref: "/shop?collection=festive",
    secondaryCtaText: "Explore All",
    secondaryCtaHref: "/shop",
  },
  {
    image: hero4,
    eyebrow: "Just Arrived",
    title: "Modern Icons, Crafted to Shine",
    subtitle: "Lightweight statement pieces made for effortless layering.",
    primaryCtaText: "Shop New Arrivals",
    primaryCtaHref: "/new-arrivals",
    secondaryCtaText: "View All",
    secondaryCtaHref: "/shop",
  },
]; */

const SLIDES: HeroSlide[] = [
  {
    image: hero2,
    eyebrow: "Daily Wear & Korean Edit",
    title: "Effortless Shine, Every Day",
    subtitle:
      "Anti-tarnish stainless steel pendants, earrings, and handwear crafted for everyday style.",
    primaryCtaText: "Shop Daily Wear",
    primaryCtaHref: "/shop",
    secondaryCtaText: "New Arrivals",
    secondaryCtaHref: "/new-arrivals",
  },
  {
    image: hero1,
    eyebrow: "Anti-Tarnish Stainless Steel",
    title: "Wear It Through Everything",
    subtitle:
      "Skin-safe, sweat-resistant minimalist jewellery designed for non-stop daily styling.",
    primaryCtaText: "Shop Best Sellers",
    primaryCtaHref: "/shop?sort_by=best_seller",
    secondaryCtaText: "Explore All",
    secondaryCtaHref: "/shop",
  },
  {
    image: hero3,
    eyebrow: "Korean Minimalist Edit",
    title: "Delicate Layers, Modern Silhouettes",
    subtitle:
      "Featherlight necklaces, sculpted studs, and bracelets made to stack.",
    primaryCtaText: "Explore Necklaces",
    primaryCtaHref: "/shop?category=necklaces",
    secondaryCtaText: "Shop Pendants",
    secondaryCtaHref: "/shop?category=pendants",
  },
  {
    image: hero4,
    eyebrow: "Just Arrived",
    title: "New Season Icons",
    subtitle: "Fresh imitation and Korean pieces crafted to stay tarnish-free.",
    primaryCtaText: "Shop New Arrivals",
    primaryCtaHref: "/new-arrivals",
    secondaryCtaText: "View All",
    secondaryCtaHref: "/shop",
  },
];

export function HeroSection() {
  const [current, setCurrent] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);

  const next = useCallback(() => {
    setCurrent((prev) => (prev + 1) % SLIDES.length);
  }, []);

  const prev = useCallback(() => {
    setCurrent((prev) => (prev === 0 ? SLIDES.length - 1 : prev - 1));
  }, []);

  useEffect(() => {
    const timer = window.setInterval(next, 6000);
    return () => window.clearInterval(timer);
  }, [next]);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStart === null) return;
    const touchEnd = e.changedTouches[0].clientX;
    const diff = touchStart - touchEnd;
    if (diff > 50) next();
    if (diff < -50) prev();
    setTouchStart(null);
  };

  return (
    <section
      className="relative w-full overflow-hidden bg-[#161616]"
      aria-label="Editorial jewellery campaign"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="relative h-[410px] w-full sm:h-[470px] md:h-[520px] lg:h-[600px] xl:h-[650px]">
        {SLIDES.map((slide, index) => {
          const isActive = index === current;

          return (
            <div
              key={slide.title}
              className={cn(
                "absolute inset-0 transition-opacity duration-700 ease-in-out",
                isActive
                  ? "z-10 opacity-100"
                  : "pointer-events-none z-0 opacity-0",
              )}
              aria-hidden={!isActive}
            >
              <Image
                src={slide.image}
                alt={slide.title}
                fill
                priority={index === 0}
                sizes="100vw"
                className={cn(
                  "object-cover object-[70%_center] sm:object-center",
                  isActive && "eyoliz-hero-zoom",
                )}
              />

              {/* Lighter editorial gradient so jewellery imagery stays bright and crisp */}
              {/* <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/15 sm:bg-gradient-to-r sm:from-black/75 sm:via-black/40 sm:to-transparent" /> */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/25 to-transparent sm:bg-gradient-to-r sm:from-black/60 sm:via-black/25 sm:to-transparent" />

              {/* Editorial Text Content — ultra-minimal: short clean title + CTA only */}
              <div className="site-container relative z-10 flex h-full items-end pb-12 sm:items-center sm:pb-0 md:px-14 lg:px-16">
                <div className="max-w-xl text-white">
                  {/* <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/25 px-3 py-1 backdrop-blur-md">
                    <span className="size-1.5 rounded-full bg-[#D4AF67]" />
                    <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#FAF7F2] sm:text-[11px]">
                      {slide.eyebrow}
                    </span>
                  </div> */}

                  <h1 className="font-sans text-[28px] leading-[1.12] font-semibold tracking-tight sm:text-4xl md:text-5xl lg:text-[50px]">
                    {slide.title}
                  </h1>

                  {/* <p className="mt-2 line-clamp-2 max-w-md text-xs leading-relaxed text-white/90 sm:mt-3 sm:line-clamp-none sm:text-sm md:text-[15px]">
                    {slide.subtitle}
                  </p> */}

                  <div className="mt-4 flex flex-wrap items-center gap-2.5 sm:mt-6 sm:gap-3.5">
                    <Link
                      href={slide.primaryCtaHref}
                      className="group inline-flex h-10 items-center gap-2 rounded-full bg-[#FAF7F2] px-5 text-[11px] font-semibold tracking-[0.12em] text-[#161616] uppercase shadow-md transition-all duration-300 hover:bg-[#D4AF67] sm:h-11 sm:px-7"
                    >
                      <span>{slide.primaryCtaText}</span>
                      <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                    </Link>
{/* 
                    <Link
                      href={slide.secondaryCtaHref}
                      className="inline-flex h-10 items-center justify-center rounded-full border border-white/50 bg-black/25 px-5 text-[11px] font-medium tracking-[0.12em] text-white uppercase backdrop-blur-sm transition-all duration-300 hover:border-white hover:bg-white/15 sm:h-11 sm:px-7"
                    >
                      {slide.secondaryCtaText}
                    </Link> */}
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Carousel Navigation Arrows (Desktop) */}
        <div className="pointer-events-none absolute inset-x-0 top-1/2 z-20 hidden -translate-y-1/2 justify-between px-4 md:flex lg:px-6">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous slide"
            className="pointer-events-auto flex size-10 items-center justify-center rounded-full border border-white/25 bg-black/25 text-white backdrop-blur-sm transition-all hover:bg-white hover:text-[#161616] lg:size-11"
          >
            <ChevronLeft className="size-5" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next slide"
            className="pointer-events-auto flex size-10 items-center justify-center rounded-full border border-white/25 bg-black/25 text-white backdrop-blur-sm transition-all hover:bg-white hover:text-[#161616] lg:size-11"
          >
            <ChevronRight className="size-5" />
          </button>
        </div>

        {/* Minimal Progress Line Indicators */}
        <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 sm:bottom-6">
          {SLIDES.map((slide, index) => (
            <button
              key={slide.title}
              type="button"
              onClick={() => setCurrent(index)}
              aria-label={`Go to slide ${index + 1}`}
              className="group flex h-4 items-center px-1"
            >
              <span
                className={cn(
                  "block h-[2.5px] rounded-full transition-all duration-500",
                  index === current
                    ? "w-8 bg-[#D4AF67]"
                    : "w-2.5 bg-white/45 group-hover:bg-white/75",
                )}
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
