"use client";

import { Gem, ShieldCheck, Sparkles, Truck } from "lucide-react";
import type { LucideIcon } from "lucide-react";

type PromiseItem = {
  icon: LucideIcon;
  title: string;
  text: string;
};

const PROMISES: PromiseItem[] = [
  {
    icon: Gem,
    title: "Signature craft",
    text: "Hand-finished pieces with lasting shine.",
  },
  {
    icon: Truck,
    title: "Pan-India delivery",
    text: "Insured shipping to your doorstep.",
  },
  {
    icon: ShieldCheck,
    title: "Wholesale trust",
    text: "Transparent pricing for retailers.",
  },
  {
    icon: Sparkles,
    title: "Fresh drops",
    text: "Festive & bridal edits all year.",
  },
];

export function HomeWhyCelestiaSection() {
  return (
    <section className="relative overflow-hidden bg-[#f8fffd] py-5 sm:py-6 lg:py-7">
      <div className="relative mx-auto max-w-[1440px] px-3 sm:px-4 lg:px-8">
        <div className="mb-4 text-center sm:mb-5">
          <p className="text-[10px] font-semibold tracking-[0.18em] text-eyoliz-gold-dark uppercase">
            Why Celestia
          </p>
          <h2 className="mt-1 font-serif text-xl text-eyoliz-black sm:text-2xl">
            Designed to delight, built to last
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-3">
          {PROMISES.map(({ icon: Icon, title, text }) => (
            <article
              key={title}
              className="group rounded-xl border border-eyoliz-gold/20 bg-white p-3.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-eyoliz-gold/45 hover:shadow-[0_10px_28px_rgba(15,118,110,0.1)] sm:p-4"
            >
              <span className="flex size-9 items-center justify-center rounded-lg bg-eyoliz-champagne text-eyoliz-gold-dark transition-colors group-hover:bg-eyoliz-gold-dark group-hover:text-white">
                <Icon className="size-4" strokeWidth={1.75} />
              </span>
              <h3 className="mt-3 text-sm font-semibold text-eyoliz-black sm:text-[15px]">
                {title}
              </h3>
              <p className="mt-1 text-[12px] leading-snug text-eyoliz-black/55 sm:text-[13px]">
                {text}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
