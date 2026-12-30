"use client";

import Image from "next/image";
import {
  NilmukhArrowRightIcon as ArrowRight,
  NilmukhGemIcon as Sparkles,
} from "@/components/shared/NilmukhIcons";
import Link from "next/link";
import { Gift } from "lucide-react";

type GiftCategory = {
  id: string;
  title: string;
  tagline: string;
  href: string;
  image: string;
};

const GIFT_CATEGORIES: GiftCategory[] = [
  {
    id: "for-her",
    title: "Gifts for Her",
    tagline: "Timeless pendants & everyday earrings",
    href: "/shop?collection=gifts-for-her",
    image:
      "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "someone-special",
    title: "For Someone Special",
    tagline: "Meaningful solitaire & charm jewellery",
    href: "/shop?collection=special-gifts",
    image:
      "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "birthday",
    title: "Birthday Gifts",
    tagline: "Celebrate milestones with sparkling joy",
    href: "/shop?collection=birthday-gifts",
    image:
      "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "anniversary",
    title: "Anniversary Gifts",
    tagline: "Bespoke sets designed to cherish forever",
    href: "/shop?collection=anniversary-gifts",
    image:
      "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "festive",
    title: "Festive Gifts",
    tagline: "Auspicious gold designs & festive sparkles",
    href: "/shop?collection=festive-gifts",
    image:
      "https://images.unsplash.com/photo-1535632787350-4e68ef0ac584?auto=format&fit=crop&w=800&q=80",
  },
];

export function GiftingSection() {
  return (
    <section className="bg-[#FAF7F2] py-5 sm:py-6 lg:py-7" aria-labelledby="gifting-section-heading">
      <div className="mx-auto max-w-[1140px] px-3 sm:px-4 lg:px-6">
        {/* Header */}
        <div className="mb-3 text-center sm:mb-4">
          <div className="inline-flex items-center gap-1.5 text-[9.5px] font-semibold tracking-[0.2em] text-[#8C6830] uppercase">
            <Gift className="size-3" />
            <span>The Art of Gifting</span>
          </div>
          <h2
            id="gifting-section-heading"
            className="mt-0.5 font-serif text-xl sm:text-2xl font-light tracking-tight text-[#161616]"
          >
            A Little Something Special
          </h2>
          <p className="mt-0.5 text-[11px] text-[#78726A]">
            Thoughtfully boxed and crafted for unforgettable moments.
          </p>
        </div>

        {/* Gift Categories Cards */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5 sm:gap-2.5 xl:gap-3">
          {GIFT_CATEGORIES.map((gift) => (
            <Link
              key={gift.id}
              href={gift.href}
              className="group relative flex flex-col overflow-hidden rounded-md border border-[#EFE9DF] bg-white transition-all duration-300 hover:border-[#8C6830]/40 hover:shadow-md"
            >
              <div className="relative aspect-[4/5] overflow-hidden bg-[#F7F2EA]">
                <Image
                  src={gift.image}
                  alt={gift.title}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-60 transition-opacity group-hover:opacity-40" />
              </div>

              <div className="p-2.5 sm:p-3 flex flex-col justify-between flex-1">
                <div>
                  <h3 className="font-serif text-sm font-normal tracking-wide text-[#161616] group-hover:text-[#8C6830] transition-colors">
                    {gift.title}
                  </h3>
                  <p className="mt-0.5 line-clamp-1 text-[11px] text-[#78726A]">
                    {gift.tagline}
                  </p>
                </div>
                <div className="mt-2 flex items-center gap-1 text-[9.5px] font-semibold tracking-wider uppercase text-[#8C6830]">
                  <span>Explore</span>
                  <ArrowRight className="size-3" />
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Luxury Packaging Banner Callout */}
        <div className="mt-6 sm:mt-8 rounded-md border border-[#EFE9DF] bg-white p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#FAF7F2] text-[#8C6830]">
              <Sparkles className="size-5" />
            </div>
            <div>
              <h4 className="font-serif text-sm font-normal text-[#161616] sm:text-base">
                Complimentary Signature Gift Box
              </h4>
              <p className="mt-0.5 text-[11px] text-[#78726A]">
                Every order arrives in our signature gold-embossed keepsake jewellery box with care guide.
              </p>
            </div>
          </div>
          <Link
            href="/shop"
            className="shrink-0 inline-flex h-9 items-center rounded-full bg-[#161616] px-5 text-[11px] font-semibold tracking-[0.14em] text-white uppercase hover:bg-[#8C6830] transition-colors"
          >
            Find a Gift
          </Link>
        </div>
      </div>
    </section>
  );
}
