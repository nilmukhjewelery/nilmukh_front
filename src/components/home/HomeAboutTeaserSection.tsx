"use client";

import Image from "next/image";
import {
  NilmukhArrowRightIcon as ArrowRight,
  NilmukhGemIcon as Gem,
  NilmukhShieldIcon as ShieldCheck,
  NilmukhGemIcon as Sparkles,
} from "@/components/shared/NilmukhIcons";
import Link from "next/link";
import { Award } from "lucide-react";
import hero3 from "@/assets/Hero/Hero_3.webp";
import hero2 from "@/assets/Hero/Hero_2.webp";

export function HomeAboutTeaserSection() {
  return (
    <section className="bg-[#FAF7F2] py-6 sm:py-7 lg:py-8 overflow-hidden" aria-labelledby="brand-story-heading">
      <div className="mx-auto max-w-[1140px] px-3 sm:px-4 lg:px-6">
        <div className="grid items-center gap-6 lg:grid-cols-12 lg:gap-10">
          {/* Images Layout */}
          <div className="relative lg:col-span-6">
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <div className="relative aspect-[3/4] overflow-hidden rounded-md bg-[#EDE5D8] shadow-md">
                <Image
                  src={hero3}
                  alt="Nilmukh fine jewellery craftsmanship"
                  fill
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-cover object-center transition-transform duration-700 hover:scale-105"
                />
              </div>
              <div className="relative mt-8 aspect-[3/4] overflow-hidden rounded-md bg-[#EDE5D8] shadow-md">
                <Image
                  src={hero2}
                  alt="Nilmukh bridal styling and shine"
                  fill
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-cover object-center transition-transform duration-700 hover:scale-105"
                />
              </div>
            </div>

            {/* Small floating badge */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 flex size-20 sm:size-24 flex-col items-center justify-center rounded-full border border-[#D4AF67]/30 bg-[#161616] p-2 text-center text-white shadow-2xl">
              <Sparkles className="size-4 text-[#D4AF67]" />
              <span className="mt-1 text-[8.5px] font-semibold tracking-widest uppercase text-[#D4AF67]">
                18k Gold
              </span>
              <span className="text-[7.5px] tracking-wider text-white/70 uppercase">
                Plated
              </span>
            </div>
          </div>

          {/* Editorial Content */}
          <div className="lg:col-span-6">
            <p className="text-[10.5px] font-semibold tracking-[0.24em] text-[#8C6830] uppercase">
              Our Philosophy
            </p>

            <h2
              id="brand-story-heading"
              className="mt-2.5 font-serif text-3xl font-light leading-[1.18] tracking-tight text-[#161616] sm:text-4xl lg:text-5xl"
            >
              Made to Make Every Moment Shine
            </h2>

            <p className="mt-4 text-sm font-normal leading-relaxed text-[#5A544E] sm:text-base sm:leading-7">
              At nilmukh, we believe luxury should be an everyday ritual, not just an occasion.
              Rooted in royal Indian craftsmanship and designed for modern life, our jewellery blends
              enduring elegance with contemporary versatility.
            </p>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="border border-[#EFE9DF] bg-white p-4 rounded-md">
                <div className="flex size-8 items-center justify-center rounded-full bg-[#FAF7F2] text-[#8C6830]">
                  <Gem className="size-4" />
                </div>
                <h3 className="mt-3 text-xs font-semibold uppercase tracking-wider text-[#161616]">
                  Signature 18k Finish
                </h3>
                <p className="mt-1 text-[11px] leading-relaxed text-[#78726A]">
                  Advanced PVD coating offering superior shine and lasting anti-tarnish protection.
                </p>
              </div>

              <div className="border border-[#EFE9DF] bg-white p-4 rounded-md">
                <div className="flex size-8 items-center justify-center rounded-full bg-[#FAF7F2] text-[#8C6830]">
                  <ShieldCheck className="size-4" />
                </div>
                <h3 className="mt-3 text-xs font-semibold uppercase tracking-wider text-[#161616]">
                  Skin Kind & Pure
                </h3>
                <p className="mt-1 text-[11px] leading-relaxed text-[#78726A]">
                  100% nickel-free and hypoallergenic materials designed for sensitive skin.
                </p>
              </div>
            </div>

            <div className="mt-8">
              <Link
                href="/about"
                className="group inline-flex h-11 items-center gap-2.5 rounded-full bg-[#161616] px-6 text-xs font-semibold tracking-[0.14em] text-white uppercase shadow-md transition-all duration-300 hover:bg-[#8C6830]"
              >
                <span>Discover Our Story</span>
                <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
