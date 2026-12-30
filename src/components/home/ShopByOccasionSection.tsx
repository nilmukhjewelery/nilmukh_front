"use client";

import Image from "next/image";
import {
  NilmukhArrowRightIcon as ArrowRight,
} from "@/components/shared/NilmukhIcons";
import Link from "next/link";

type OccasionItem = {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  image: string;
};

const OCCASIONS: OccasionItem[] = [
  {
    id: "everyday",
    title: "Everyday Essentials",
    subtitle: "Durable, waterproof daily pieces",
    href: "/shop?collection=everyday",
    image:
      "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "minimal",
    title: "Minimal & Elegant",
    subtitle: "Delicate chains & understated brilliance",
    href: "/shop?collection=minimal",
    image:
      "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "party",
    title: "Party Wear",
    subtitle: "Bold cocktail rings & shimmering drops",
    href: "/shop?collection=party",
    image:
      "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "festive",
    title: "Festive Collection",
    subtitle: "Traditional grandeur with modern finesse",
    href: "/shop?collection=festive",
    image:
      "https://images.unsplash.com/photo-1535632787350-4e68ef0ac584?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "statement",
    title: "Statement Pieces",
    subtitle: "Chunky cuffs & head-turning collars",
    href: "/shop?collection=statement",
    image:
      "https://images.unsplash.com/photo-1611591475870-74528148b5db?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "wedding",
    title: "Wedding Edit",
    subtitle: "Opulent bridal chokers & royal sets",
    href: "/shop?collection=wedding",
    image:
      "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80",
  },
];

export function ShopByOccasionSection() {
  return (
    <section className="bg-[#FAF7F2] py-4 sm:py-5 lg:py-6" aria-labelledby="shop-by-style-heading">
      <div className="mx-auto max-w-[1140px] px-3 sm:px-4 lg:px-6">
        <div className="mb-3 text-center sm:mb-4">
          <p className="text-[9.5px] font-semibold tracking-[0.2em] text-[#8C6830] uppercase">
            Lifestyle Curation
          </p>
          <h2
            id="shop-by-style-heading"
            className="mt-0.5 font-serif text-xl sm:text-2xl font-light tracking-tight text-[#161616]"
          >
            Shop by Style & Occasion
          </h2>
          <p className="mt-0.5 text-[11px] text-[#78726A]">
            Curated jewellery designed to celebrate your unique moments.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-2 sm:gap-2.5 lg:grid-cols-3 xl:gap-3">
          {OCCASIONS.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="group relative flex aspect-[4/5] sm:aspect-[3/4] flex-col justify-end overflow-hidden rounded-md bg-[#EDE5D8] p-3 sm:p-4.5 transition-all duration-300 hover:shadow-lg"
            >
              <Image
                src={item.image}
                alt={item.title}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent transition-opacity duration-300 group-hover:opacity-90" />

              <div className="relative z-10 text-white">
                <span className="text-[9px] font-semibold tracking-[0.2em] text-[#D4AF67] uppercase">
                  Explore
                </span>
                <h3 className="mt-0.5 font-serif text-base tracking-wide text-white sm:text-lg lg:text-xl">
                  {item.title}
                </h3>
                <p className="mt-0.5 line-clamp-1 text-[11px] text-white/75 sm:text-xs">
                  {item.subtitle}
                </p>

                <div className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-white transition-transform duration-300 group-hover:translate-x-1">
                  <span>Discover Now</span>
                  <ArrowRight className="size-3 text-[#D4AF67]" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
