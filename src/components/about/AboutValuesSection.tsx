"use client";

import { AboutFadeIn } from "@/components/about/AboutFadeIn";
import { ABOUT_VALUES } from "@/components/about/aboutData";
import { AboutSectionHeader, AboutSectionShell } from "@/components/about/AboutPrimitives";

export function AboutValuesSection() {
  return (
    <AboutSectionShell>
      <AboutFadeIn>
        <AboutSectionHeader
          eyebrow="What We Stand For"
          title="Core"
          highlight="Values"
          description="The principles that guide every collection, every order, and every relationship we build."
        />
      </AboutFadeIn>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:mt-4 lg:grid-cols-4 lg:gap-2">
        {ABOUT_VALUES.map((item, index) => (
          <AboutFadeIn key={item.title} delay={index * 0.07}>
            <div className="group relative h-full overflow-hidden rounded-2xl border border-eyoliz-beige/70 bg-eyoliz-white p-6 transition-all duration-500 hover:-translate-y-1.5 hover:border-eyoliz-gold/45 hover:shadow-[0_20px_48px_rgba(20,184,166,0.18)] sm:p-7">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-eyoliz-gold/50 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              <span className="font-mono text-[10px] tracking-[0.2em] text-eyoliz-gold/70">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="mt-4 flex size-11 items-center justify-center rounded-full border border-eyoliz-gold/25 bg-linear-to-br from-eyoliz-champagne to-eyoliz-ivory shadow-[0_4px_16px_rgba(20,184,166,0.15)] transition-transform duration-500 group-hover:scale-105">
                <item.icon className="size-5 text-eyoliz-gold-dark" strokeWidth={1.5} />
              </span>
              <h3 className="mt-5 font-mono text-sm tracking-wide text-eyoliz-black sm:text-base">
                {item.title}
              </h3>
              <p className="mt-2.5 text-xs leading-relaxed text-eyoliz-black/58 sm:text-sm sm:leading-relaxed">
                {item.text}
              </p>
            </div>
          </AboutFadeIn>
        ))}
      </div>
    </AboutSectionShell>
  );
}
