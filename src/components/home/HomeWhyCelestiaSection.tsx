"use client";

import type { ComponentType } from "react";
import {
  NilmukhGemIcon as Gem,
  NilmukhShieldIcon as ShieldCheck,
  NilmukhGemIcon as Sparkles,
  NilmukhDeliveryIcon as Truck,
  type NilmukhIconProps,
} from "@/components/shared/NilmukhIcons";

type PromiseItem = {
  icon: ComponentType<NilmukhIconProps>;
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

export function HomeWhyNilmukhSection() {
  return (
    <section className="site-section relative overflow-hidden bg-[#FAF7F2]">
      <div className="site-container relative">
        <div className="mb-6 text-center sm:mb-8">
          <p className="site-eyebrow">
            Why Nilmukh
          </p>
          <h2 className="site-heading mt-1.5">
            Designed to delight, built to last
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
          {PROMISES.map(({ icon: Icon, title, text }) => (
            <article
              key={title}
              className="group rounded-xl border border-[#EFE9DF] bg-white p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#8C6830]/45 hover:shadow-md sm:p-5"
            >
              <span className="flex size-10 items-center justify-center rounded-lg bg-[#FAF7F2] text-[#8C6830] transition-colors group-hover:bg-[#161616] group-hover:text-white">
                <Icon className="size-4.5" strokeWidth={1.75} />
              </span>
              <h3 className="mt-3.5 text-sm font-semibold text-[#161616] sm:text-[15px]">
                {title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#6B655E] sm:text-[13px]">
                {text}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
