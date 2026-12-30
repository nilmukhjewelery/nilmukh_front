import {
  NilmukhGemIcon as Sparkles,
} from "@/components/shared/NilmukhIcons";
"use client";


/* const ANNOUNCEMENTS = [
  "18k Gold Plated Luxury",
  "Complimentary Shipping Above ₹1,000",
  "Anti-Tarnish & Waterproof Jewellery",
  "Hypoallergenic & Sensitive-Skin Safe",
  "Trusted By 10,000+ Jewellers & Retailers",
  "Wholesale & Custom Orders Welcome",
  "Crafted with Indian Heritage & Modern Finesse",
] as const; */

const ANNOUNCEMENTS = [
  "Anti-Tarnish Stainless Steel",
  "Free Insured Shipping Above ₹1,000",
  "Daily Wear & Korean Jewellery",
  "Hypoallergenic & Sensitive-Skin Safe",
  "100% Secure Prepaid Checkout",
  "Same-Day Damage Replacement (With Unboxing Video)",
] as const;

function DiamondSep() {
  return (
    <span
      className="mx-2 size-1.5 shrink-0 rotate-45 bg-[#8C6830]"
      aria-hidden="true"
    />
  );
}

export function AnnouncementBar() {
  return (
    <section
      aria-label="Promotional announcements"
      className="relative h-10 overflow-hidden border-y border-[#EFE9DF] bg-[#FAF7F2] sm:h-11"
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-[#FAF7F2] to-transparent sm:w-20" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-[#FAF7F2] to-transparent sm:w-20" />

      <div className="relative flex h-full items-center overflow-x-auto eyoliz-scrollbar-hide [-webkit-overflow-scrolling:touch]">
        <div className="flex w-max shrink-0 items-center">
          {ANNOUNCEMENTS.map((text) => (
            <span
              key={text}
              className="inline-flex shrink-0 items-center gap-3 px-6 sm:gap-4 sm:px-8"
            >
              <Sparkles
                className="size-3 shrink-0 text-[#8C6830]"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span className="text-[10px] font-medium tracking-[0.2em] text-[#161616] uppercase sm:text-[11px]">
                {text}
              </span>
              <DiamondSep />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
