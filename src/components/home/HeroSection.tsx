"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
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

const SLIDES: HeroSlide[] = [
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
      className="relative w-full overflow-hidden bg-[#FAF7F2]"
      aria-label="Editorial jewellery campaign"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="relative w-full">
        {SLIDES.map((slide, index) => {
          const isActive = index === current;

          return (
            <div
              key={slide.title}
              className={cn(
                "w-full transition-opacity duration-700 ease-in-out",
                isActive
                  ? "relative z-10 opacity-100"
                  : "pointer-events-none absolute inset-0 z-0 opacity-0",
              )}
              aria-hidden={!isActive}
            >
              <Image
                src={slide.image}
                alt={slide.title}
                priority={index === 0}
                sizes="100vw"
                className="h-auto w-full object-cover"
              />

              {/* Subtle Gradient Overlay for Text Readability */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/70 via-black/35 to-transparent" />

              {/* Editorial Text Content */}
              <div className="absolute inset-0 mx-auto flex max-w-[1440px] items-center px-5 sm:px-10 lg:px-16">
                <div className="max-w-lg text-white">
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/25 px-3 py-0.5 backdrop-blur-md sm:px-3.5 sm:py-1">
                    <span className="size-1.5 rounded-full bg-[#D4AF67]" />
                    <span className="text-[9px] font-semibold tracking-[0.2em] uppercase text-[#D4AF67] sm:text-[11px]">
                      {slide.eyebrow}
                    </span>
                  </div>

                  <h1 className="mt-2 font-serif text-xl font-light leading-tight tracking-tight sm:mt-3 sm:text-4xl md:text-5xl">
                    {slide.title}
                  </h1>

                  <p className="mt-1.5 hidden max-w-md text-xs font-normal leading-relaxed text-white/85 sm:mt-2.5 sm:block sm:text-sm md:text-[15px]">
                    {slide.subtitle}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-2 sm:mt-6 sm:gap-3.5">
                    <Link
                      href={slide.primaryCtaHref}
                      className="group inline-flex h-8 items-center gap-1.5 rounded-full bg-[#FAF7F2] px-4 text-[10px] font-semibold tracking-[0.12em] text-[#161616] uppercase shadow-md transition-all duration-300 hover:bg-[#D4AF67] sm:h-10 sm:gap-2 sm:px-6 sm:text-[11px]"
                    >
                      <span>{slide.primaryCtaText}</span>
                      <ArrowRight className="size-3 transition-transform duration-300 group-hover:translate-x-0.5 sm:size-3.5" />
                    </Link>

                    <Link
                      href={slide.secondaryCtaHref}
                      className="inline-flex h-8 items-center justify-center rounded-full border border-white/45 bg-black/20 px-4 text-[10px] font-medium tracking-[0.12em] text-white uppercase backdrop-blur-sm transition-all duration-300 hover:border-white hover:bg-white/15 sm:h-10 sm:px-6 sm:text-[11px]"
                    >
                      {slide.secondaryCtaText}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Carousel Navigation Arrows (Desktop) */}
        <div className="pointer-events-none absolute inset-x-0 top-1/2 z-20 hidden -translate-y-1/2 justify-between px-6 md:flex">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous slide"
            className="pointer-events-auto flex size-11 items-center justify-center rounded-full border border-white/20 bg-black/20 text-white backdrop-blur-sm transition-all hover:bg-white hover:text-[#161616]"
          >
            <ChevronLeft className="size-5" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next slide"
            className="pointer-events-auto flex size-11 items-center justify-center rounded-full border border-white/20 bg-black/20 text-white backdrop-blur-sm transition-all hover:bg-white hover:text-[#161616]"
          >
            <ChevronRight className="size-5" />
          </button>
        </div>

        {/* Minimal Progress Line Indicators */}
        <div className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2">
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
                  "block h-[2px] rounded-full transition-all duration-500",
                  index === current
                    ? "w-8 bg-[#D4AF67]"
                    : "w-2.5 bg-white/40 group-hover:bg-white/70",
                )}
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
