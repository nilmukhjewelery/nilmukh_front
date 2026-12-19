"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const OCCASIONS = [
  { label: "Bridal", href: "/shop", tone: "from-[#0f766e] to-[#115e59]" },
  { label: "Festive", href: "/new-arrivals", tone: "from-[#14b8a6] to-[#0f766e]" },
  { label: "Everyday", href: "/shop", tone: "from-[#0d9488] to-[#134e4a]" },
  { label: "Gifting", href: "/shop", tone: "from-[#2dd4bf] to-[#0f766e]" },
] as const;

export function HomeOccasionStrip() {
  return (
    <section className="bg-white py-5 sm:py-6">
      <div className="mx-auto max-w-[1440px] px-3 sm:px-4 lg:px-8">
        <div className="mb-3 flex items-end justify-between gap-2 sm:mb-4">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.18em] text-eyoliz-gold-dark uppercase">
              Shop by mood
            </p>
            <h2 className="mt-0.5 font-serif text-xl text-eyoliz-black sm:text-2xl">
              Find your occasion
            </h2>
          </div>
          <Link
            prefetch={false}
            href="/shop"
            className="hidden text-[10px] font-semibold tracking-[0.12em] text-eyoliz-gold-dark uppercase sm:inline-flex sm:items-center sm:gap-1"
          >
            View all
            <ArrowUpRight className="size-3.5" strokeWidth={2} />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-3">
          {OCCASIONS.map((item) => (
            <Link
              prefetch={false}
              key={item.label}
              href={item.href}
              className={`group relative flex min-h-[88px] items-end overflow-hidden rounded-xl bg-linear-to-br ${item.tone} p-3 text-white transition-transform duration-300 hover:-translate-y-0.5 sm:min-h-[100px] sm:p-4`}
            >
              <div
                className="pointer-events-none absolute -top-4 -right-4 size-16 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-125"
                aria-hidden="true"
              />
              <div className="relative flex w-full items-center justify-between">
                <span className="text-base font-semibold tracking-wide sm:text-lg">
                  {item.label}
                </span>
                <span className="flex size-8 items-center justify-center rounded-full bg-white/15 transition-colors group-hover:bg-white group-hover:text-eyoliz-gold-dark">
                  <ArrowUpRight className="size-3.5" strokeWidth={2} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
