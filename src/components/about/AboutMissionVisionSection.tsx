"use client";

import { Target, Telescope } from "lucide-react";
import { AboutFadeIn } from "@/components/about/AboutFadeIn";
import { AboutEyebrow, AboutSectionShell } from "@/components/about/AboutPrimitives";
import { cn } from "@/lib/utils";

/* const CARDS = [
  {
    icon: Target,
    label: "Mission",
    title: "Craft Jewellery That Inspires",
    text: "To make premium jewellery accessible — through thoughtful design, honest craftsmanship, and an experience that feels as refined as the pieces we create.",
    dark: true,
    delay: 0.08,
  },
  {
    icon: Telescope,
    label: "Vision",
    title: "India's Trusted Jewellery House",
    text: "To become the destination for discerning customers and wholesale partners — known for signature 18k gold-plated collections, certified quality, and service that builds lasting relationships.",
    dark: false,
    delay: 0.14,
  },
] as const; */

const CARDS = [
  {
    icon: Target,
    label: "Mission",
    title: "Effortless Everyday Jewellery",
    text: "To make minimalist, Korean-inspired daily wear jewellery accessible — through anti-tarnish stainless steel finishes, skin-safe comfort, and an effortless shopping experience.",
    dark: true,
    delay: 0.08,
  },
  {
    icon: Telescope,
    label: "Vision",
    title: "India's Go-To Daily Wear Brand",
    text: "To be the first choice for modern jewellery lovers across India — known for clean minimalist aesthetics, reliable quality checks, and pieces you can style every single day.",
    dark: false,
    delay: 0.14,
  },
] as const;

export function AboutMissionVisionSection() {
  return (
    <AboutSectionShell>
      <AboutFadeIn>
        <div className="mb-4 text-center lg:mb-4">
          <AboutEyebrow>Purpose & Direction</AboutEyebrow>
          <h2 className="mt-3 font-mono text-2xl tracking-wide text-eyoliz-black sm:text-3xl">
            Mission <span className="text-eyoliz-gold">&</span> Vision
          </h2>
        </div>
      </AboutFadeIn>

      <div className="grid gap-5 lg:grid-cols-2 lg:gap-6">
        {CARDS.map((card, index) => (
          <AboutFadeIn key={card.label} delay={card.delay}>
            <div
              className={cn(
                "group relative h-full overflow-hidden rounded-3xl p-7 sm:p-8 lg:p-9",
                "transition-all duration-500 hover:-translate-y-1",
                card.dark
                  ? "border border-eyoliz-gold/20 bg-eyoliz-black text-eyoliz-white shadow-[0_20px_56px_rgba(17,17,17,0.2)] hover:shadow-[0_28px_64px_rgba(140,104,48,0.15)]"
                  : "border border-eyoliz-beige/80 bg-eyoliz-white shadow-[0_12px_40px_rgba(140,104,48,0.1)] hover:border-eyoliz-gold/35",
              )}
            >
              <div
                className={cn(
                  "pointer-events-none absolute -right-4 -bottom-6 font-mono text-[7rem] leading-none select-none",
                  card.dark ? "text-eyoliz-white/[0.04]" : "text-eyoliz-gold/[0.07]",
                )}
              >
                {String(index + 1).padStart(2, "0")}
              </div>
              {card.dark ? (
                <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-linear-to-b from-eyoliz-gold/10 to-transparent" />
              ) : null}

              <span
                className={cn(
                  "relative flex size-12 items-center justify-center rounded-full border",
                  card.dark
                    ? "border-eyoliz-gold/35 bg-eyoliz-gold/10"
                    : "border-eyoliz-gold/30 bg-eyoliz-champagne/50",
                )}
              >
                <card.icon
                  className="size-5 text-eyoliz-gold"
                  strokeWidth={1.5}
                />
              </span>

              <AboutEyebrow light={card.dark} className="relative mt-5">
                Our {card.label}
              </AboutEyebrow>
              <h3
                className={cn(
                  "relative mt-2 font-mono text-xl leading-snug tracking-wide sm:text-2xl",
                  card.dark ? "text-eyoliz-white" : "text-eyoliz-black",
                )}
              >
                {card.title}
              </h3>
              <p
                className={cn(
                  "relative mt-4 text-sm leading-relaxed sm:text-[15px] sm:leading-7",
                  card.dark ? "text-eyoliz-white/68" : "text-eyoliz-black/62",
                )}
              >
                {card.text}
              </p>
            </div>
          </AboutFadeIn>
        ))}
      </div>
    </AboutSectionShell>
  );
}
