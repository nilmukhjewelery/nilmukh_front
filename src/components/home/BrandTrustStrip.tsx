"use client";

import { Droplets } from "lucide-react";
import {
  NilmukhShieldIcon as ShieldCheck,
  NilmukhGemIcon as Sparkles,
  NilmukhDeliveryIcon as Truck,
} from "@/components/shared/NilmukhIcons";

const TRUST_ITEMS = [
  {
    icon: Droplets,
    title: "Waterproof & Anti-Tarnish",
    subtitle: "316L stainless steel shine",
  },
  {
    icon: Sparkles,
    title: "Free-Size & Lightweight",
    subtitle: "Effortless everyday comfort",
  },
  {
    icon: ShieldCheck,
    title: "Skin-Friendly",
    subtitle: "Hypoallergenic & nickel-free",
  },
  {
    icon: Truck,
    title: "Free Shipping ₹1,000+",
    subtitle: "Prepaid & insured across India",
  },
] as const;

export function BrandTrustStrip() {
  return (
    <section
      aria-label="Brand promises"
      className="border-b border-[#EFE9DF] bg-[#FAF7F2]"
    >
      <div className="site-container grid grid-cols-2 gap-3 py-4 sm:gap-4 sm:py-5 lg:grid-cols-4 lg:gap-6">
        {TRUST_ITEMS.map(({ icon: Icon, title, subtitle }) => (
          <div
            key={title}
            className="flex items-center gap-3 rounded-xl bg-white/80 px-3 py-2.5 sm:px-4 sm:py-3"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#FAF7F2] text-[#8C6830] sm:size-10">
              <Icon className="size-4 sm:size-4.5" strokeWidth={1.75} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[#161616] sm:text-[13px]">
                {title}
              </p>
              <p className="truncate text-[11px] text-[#6B655E]">{subtitle}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
