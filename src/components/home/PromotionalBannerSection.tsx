"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import hero4 from "@/assets/Hero/Hero_4.webp";

export function PromotionalBannerSection() {
  return (
    <section className="bg-[#FAF7F2] py-4 sm:py-5" aria-label="Seasonal promotion">
      <div className="mx-auto max-w-[1140px] px-3 sm:px-4 lg:px-6">
        <div className="relative overflow-hidden rounded-md bg-[#161616] text-[#FAF7F2] shadow-xl">
          {/* Background image */}
          <div className="absolute inset-0">
            <Image
              src={hero4}
              alt="Seasonal Jewellery Promotion"
              fill
              sizes="100vw"
              className="object-cover object-[center_35%] opacity-40"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#161616] via-[#161616]/80 to-transparent sm:from-[#161616]/95 sm:via-[#161616]/70" />
          </div>

          {/* Banner Content */}
          <div className="relative z-10 px-5 py-8 sm:px-10 sm:py-12 lg:px-14 lg:py-14 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF67]/30 bg-[#D4AF67]/10 px-3.5 py-1 backdrop-blur-xs">
              <Sparkles className="size-3 text-[#D4AF67]" />
              <span className="text-[10px] font-semibold tracking-[0.22em] text-[#D4AF67] uppercase">
                Limited Seasonal Edit
              </span>
            </div>

            <h2 className="mt-4 font-serif text-2xl font-light leading-tight sm:text-3xl md:text-4xl lg:text-5xl">
              Glow In Timeless Brilliance
            </h2>

            <p className="mt-3 text-xs sm:text-sm text-white/80 leading-relaxed max-w-md">
              Discover our signature 18k gold plated collection. Designed for effortless daily wear,
              guaranteed anti-tarnish, with complimentary luxury gift packaging.
            </p>

            <div className="mt-6 sm:mt-8">
              <Link
                href="/shop"
                className="group inline-flex h-11 items-center gap-2.5 rounded-full bg-[#FAF7F2] px-6 text-xs font-semibold tracking-[0.14em] text-[#161616] uppercase shadow-lg transition-all duration-300 hover:bg-[#D4AF67] hover:text-[#161616]"
              >
                <span>Explore Promotion</span>
                <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
