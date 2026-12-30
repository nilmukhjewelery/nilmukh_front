"use client";

import Image, { type StaticImageData } from "next/image";
import {
  NilmukhChevronRightIcon as ChevronRight,
} from "@/components/shared/NilmukhIcons";
import { useRef, useState } from "react";
import { ChevronLeft, Play } from "lucide-react";
import hero1 from "@/assets/Hero/Hero_1.webp";
import hero2 from "@/assets/Hero/Hero_2.webp";
import hero3 from "@/assets/Hero/Hero_3.webp";
import hero4 from "@/assets/Hero/Hero_4.webp";
import womenNecklace from "@/assets/products/women/women_necklace_1.webp";
import menBracelet from "@/assets/products/men/men_bracelet_1.jpg";
import { InstagramIcon } from "@/components/shared/SocialIcons";
import { ReelViewerModal } from "@/components/home/ReelViewerModal";
import { cn } from "@/lib/utils";

const INSTAGRAM_URL = "https://www.instagram.com/nilmukh.jewellery?bqrl=MWNiNjJzdzd1cmE2eA==";

type ReelItem = {
  id: string;
  title: string;
  tag: string;
  views: string;
  image: StaticImageData;
};

const REELS: ReelItem[] = [
  { id: "1", title: "Bridal glow edit", tag: "Bridal", views: "24.8K", image: hero2 },
  { id: "2", title: "Everyday sparkle", tag: "Daily Wear", views: "18.2K", image: womenNecklace },
  { id: "3", title: "Temple classics", tag: "Temple", views: "31.5K", image: hero3 },
  { id: "4", title: "Festive stacks", tag: "Festive", views: "22.1K", image: hero1 },
  { id: "5", title: "Men's statement", tag: "Men", views: "12.4K", image: menBracelet },
  { id: "6", title: "New drop styling", tag: "New In", views: "27.9K", image: hero4 },
];

export function HomeReelsSection() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const scroll = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const amount = Math.min(el.clientWidth * 0.75, 420);
    el.scrollBy({
      left: direction === "left" ? -amount : amount,
      behavior: "smooth",
    });
  };

  const openReel = (index: number) => {
    setActiveIndex(index);
    setViewerOpen(true);
  };

  return (
    <section className="relative overflow-hidden bg-[#072f2c] py-8 text-white sm:py-10 lg:py-12">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 55% at 50% -10%, rgba(140,104,48,0.35), transparent 60%), radial-gradient(ellipse 40% 50% at 100% 100%, rgba(153,246,228,0.12), transparent 50%)",
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-linear-to-t from-black/25 to-transparent"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-[1440px] px-3 sm:px-4 lg:px-8">
        <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 backdrop-blur-sm">
              <span className="relative flex size-2">
                <span className="absolute inset-0 animate-ping rounded-full bg-[#5eead4] opacity-60" />
                <span className="relative size-2 rounded-full bg-[#99f6e4]" />
              </span>
              <span className="text-[10px] font-semibold tracking-[0.2em] text-[#99f6e4] uppercase">
                Nilmukh Reels
              </span>
            </div>
            <h2 className="mt-3 font-serif text-3xl leading-tight sm:text-4xl lg:text-[2.75rem]">
              Watch the jewellery
              <span className="block text-[#99f6e4]">come alive</span>
            </h2>
            <p className="mt-2 max-w-md text-sm text-white/65 sm:text-[15px]">
              Tap any reel to open the full Instagram-style player.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="mr-1 hidden items-center gap-2 sm:flex">
              <button
                type="button"
                onClick={() => scroll("left")}
                aria-label="Previous reels"
                className="flex size-11 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white transition-colors hover:bg-white hover:text-eyoliz-gold-dark"
              >
                <ChevronLeft className="size-5" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={() => scroll("right")}
                aria-label="Next reels"
                className="flex size-11 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white transition-colors hover:bg-white hover:text-eyoliz-gold-dark"
              >
                <ChevronRight className="size-5" strokeWidth={1.75} />
              </button>
            </div>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-4 text-[11px] font-semibold tracking-[0.12em] text-eyoliz-gold-dark uppercase transition-colors hover:bg-[#ccfbf1] sm:px-5"
            >
              <InstagramIcon className="size-4" />
              Watch on Instagram
            </a>
          </div>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="relative snap-x snap-mandatory overflow-x-auto eyoliz-scrollbar-hide [-webkit-overflow-scrolling:touch]"
      >
        <div className="mx-auto flex w-max items-end gap-3 px-3 pb-2 sm:gap-4 sm:px-4 lg:gap-5 lg:px-8">
          {REELS.map((reel, index) => {
            const featured = index === 0 || index === 2;
            return (
              <button
                key={reel.id}
                type="button"
                onClick={() => openReel(index)}
                className={cn(
                  "group relative shrink-0 snap-center overflow-hidden rounded-[1.35rem] ring-1 ring-white/20 text-left",
                  "transition-transform duration-500 hover:-translate-y-2",
                  featured
                    ? "w-[210px] sm:w-[240px] lg:w-[280px]"
                    : "w-[180px] sm:w-[210px] lg:w-[240px]",
                  "aspect-[9/16]",
                )}
              >
                <Image
                  src={reel.image}
                  alt={reel.title}
                  fill
                  sizes="(max-width: 640px) 210px, (max-width: 1024px) 240px, 280px"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                  priority={index < 2}
                />

                <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/20 to-black/10" />
                <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-400 group-hover:opacity-100 bg-[radial-gradient(circle_at_50%_40%,rgba(140,104,48,0.25),transparent_55%)]" />

                <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2 sm:top-4 sm:left-4 sm:right-4">
                  <span className="rounded-full bg-eyoliz-gold-dark/90 px-2.5 py-1 text-[10px] font-semibold tracking-[0.14em] text-white uppercase shadow-lg backdrop-blur-sm">
                    {reel.tag}
                  </span>
                  <span className="rounded-full bg-black/45 px-2.5 py-1 text-[10px] font-medium text-white/90 backdrop-blur-sm">
                    {reel.views} views
                  </span>
                </div>

                <span className="absolute inset-0 flex items-center justify-center">
                  <span
                    className={cn(
                      "flex items-center justify-center rounded-full bg-white/20 text-white shadow-[0_0_0_10px_rgba(255,255,255,0.08)] backdrop-blur-md",
                      "transition-all duration-400 group-hover:scale-110 group-hover:bg-white group-hover:text-eyoliz-gold-dark group-hover:shadow-[0_0_0_14px_rgba(255,255,255,0.12)]",
                      featured ? "size-16 sm:size-[4.5rem]" : "size-14 sm:size-16",
                    )}
                  >
                    <Play
                      className={cn(
                        "fill-current",
                        featured ? "size-7 sm:size-8" : "size-6 sm:size-7",
                      )}
                      strokeWidth={0}
                    />
                  </span>
                </span>

                <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4 lg:p-5">
                  <p className="text-[10px] font-semibold tracking-[0.18em] text-[#99f6e4] uppercase">
                    Tap to open
                  </p>
                  <p
                    className={cn(
                      "mt-1 line-clamp-2 font-semibold leading-snug text-white",
                      featured ? "text-base sm:text-lg" : "text-sm sm:text-base",
                    )}
                  >
                    {reel.title}
                  </p>
                </div>

                <span
                  className="pointer-events-none absolute inset-0 rounded-[1.35rem] ring-1 ring-inset ring-white/10"
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      </div>

      <ReelViewerModal
        reels={REELS}
        startIndex={activeIndex}
        open={viewerOpen}
        onClose={() => setViewerOpen(false)}
      />
    </section>
  );
}
