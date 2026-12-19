"use client";

import { HeadingHighlight } from "@/components/shared/HeadingHighlight";
import { AboutFadeIn } from "@/components/about/AboutFadeIn";
import { ABOUT_PILLARS, ABOUT_STATS } from "@/components/about/aboutData";

export function AboutPromiseSection() {
  return (
    <section className="mt-4 lg:mt-4">
      <div className="overflow-hidden rounded-3xl border border-eyoliz-beige/80 bg-eyoliz-white shadow-[0_12px_48px_rgba(17,17,17,0.05)]">
        <div className="grid lg:grid-cols-2">
          <AboutFadeIn className="border-b border-eyoliz-beige/80 p-6 sm:p-8 lg:border-r lg:border-b-0">
            <HeadingHighlight
              eyebrow="The Celestia Promise"
              title="Why Choose"
              highlight="Celestia"
              description="We combine artisanal finishing with modern shopping convenience — so every order feels premium from browse to unboxing."
              align="left"
              as="h2"
              animated={false}
            />
            <ul className="mt-6 space-y-4 sm:mt-7 sm:space-y-5">
              {ABOUT_PILLARS.map((pillar) => (
                <li key={pillar.title} className="flex gap-3.5">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-eyoliz-gold/25 bg-eyoliz-champagne/40">
                    <pillar.icon className="size-4 text-eyoliz-gold-dark" strokeWidth={1.5} />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-eyoliz-black">{pillar.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-eyoliz-black/60 sm:text-sm">
                      {pillar.text}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </AboutFadeIn>

          <AboutFadeIn
            delay={0.1}
            className="bg-linear-to-br from-eyoliz-champagne/40 via-eyoliz-ivory to-eyoliz-beige/30 p-6 sm:p-8"
          >
            <p className="text-[10px] font-medium tracking-[0.22em] text-eyoliz-gold-dark uppercase">
              By The Numbers
            </p>
            <div className="mt-5 grid grid-cols-2 gap-4 sm:mt-6 sm:gap-5">
              {ABOUT_STATS.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-eyoliz-gold/20 bg-eyoliz-white/80 px-4 py-5 text-center sm:py-6"
                >
                  <p className="font-mono text-2xl text-eyoliz-gold-dark sm:text-3xl">
                    {stat.value}
                  </p>
                  <p className="mt-1.5 text-[10px] tracking-[0.12em] text-eyoliz-black/55 uppercase sm:text-xs">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </AboutFadeIn>
        </div>
      </div>
    </section>
  );
}
