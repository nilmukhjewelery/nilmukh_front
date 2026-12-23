"use client";

import { HeadingHighlight } from "@/components/shared/HeadingHighlight";
import { AboutFadeIn } from "@/components/about/AboutFadeIn";

export function AboutStorySection() {
  return (
    <section>
      <AboutFadeIn>
        <HeadingHighlight
          eyebrow="Our Story"
          title="Where Heritage"
          highlight="Meets Modern Luxury"
          description="Nilmukh was born from a love of fine imitation jewellery — blending timeless Indian design with skilled craftsmanship for customers who value elegance, quality, and trust."
          align="center"
          as="h1"
        />
      </AboutFadeIn>

      <AboutFadeIn className="mx-auto mt-4 max-w-7xl sm:mt-4" delay={0.08}>
        <div className="rounded-2xl border border-eyoliz-beige/80 bg-eyoliz-white p-6 text-center shadow-[0_8px_32px_rgba(140,104,48,0.1)] sm:p-7">
          <p className="text-sm leading-relaxed text-eyoliz-black/70 sm:text-[15px] sm:leading-7">
            From bridal sets and temple jewellery to everyday statement pieces, we
            curate collections that celebrate life&apos;s most meaningful moments.
            Whether you shop for yourself, gift a loved one, or partner with us
            as a retailer, nilmukh stands for timeless style backed by
            certified quality.
          </p>
        </div>
      </AboutFadeIn>
    </section>
  );
}
