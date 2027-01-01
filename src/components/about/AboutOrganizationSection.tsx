"use client";

/* import Link from "next/link";
import {
  NilmukhGemIcon as Gem,
  NilmukhPinIcon as MapPin,
  NilmukhPhoneIcon as Phone,
  NilmukhShieldIcon as ShieldCheck,
  NilmukhGemIcon as Sparkles,
} from "@/components/shared/NilmukhIcons";
import { CheckCircle2, ExternalLink, Navigation } from "lucide-react";
import { InstagramIcon } from "@/components/shared/SocialIcons"; */
import { AboutFadeIn } from "@/components/about/AboutFadeIn";
import { ABOUT_PILLARS, ABOUT_STATS, ABOUT_VALUES } from "@/components/about/aboutData";
import { HeadingHighlight } from "@/components/shared/HeadingHighlight";
/* import {
  STORE_PHONE_2_DISPLAY,
  buildTel2Href,
} from "@/lib/storeContact"; */

// const GST_NUMBER = "24AFZPG3924K1Z0";
const BRAND_NAME = "Nilmukh Jewels";
/* const INSTAGRAM_URL = "https://www.instagram.com/nilmukh.jewellery?bqrl=MWNiNjJzdzd1cmE2eA==";
const INSTAGRAM_HANDLE = "@nilmukh.jewellery";
const STORE_ADDRESS =
  "Imitation Market, Sant Kabir Road, Rajkot, Gujarat - 360003, India";

const MAPS_DIRECTIONS_URL =
  "https://www.google.com/maps/dir/?api=1&destination=Sant+Kabir+Road,+Rajkot,+Gujarat+360003";
const MAPS_PLACE_URL =
  "https://www.google.com/maps/search/?api=1&query=Imitation+Market+Sant+Kabir+Road+Rajkot+Gujarat+360003"; */

export function AboutOrganizationSection() {
  return (
    <section className="space-y-8 sm:space-y-10">
      <AboutFadeIn>
        <div className="text-center">
          <p className="site-eyebrow">About Us</p>
          <HeadingHighlight
            title={BRAND_NAME}
            align="center"
            as="h1"
            className="mt-1.5"
          />
          {/* <p className="site-subheading mx-auto mt-2.5 max-w-2xl">
            Crafted in Rajkot, Gujarat — Nilmukh Fine Jewellery brings together signature 18k gold-plated craftsmanship, anti-tarnish durability, and timeless Indian design for everyday wear, celebrations, and retail partners across India.
          </p> */}
          <p className="site-subheading mx-auto mt-2.5 max-w-2xl">
            Curated in India — Nilmukh Jewels brings you lightweight, skin-safe imitation jewellery crafted in anti-tarnish stainless steel, from Korean-inspired earrings and pendants to everyday necklaces and handwear bracelets.
          </p>
        </div>
      </AboutFadeIn>

      {/* Brand Highlights & Stats */}
      <AboutFadeIn delay={0.05}>
        <div className="overflow-hidden rounded-2xl border border-[#EFE9DF] bg-white shadow-xs">
          <div className="grid lg:grid-cols-12">
            <div className="border-b border-[#EFE9DF] p-6 sm:p-8 lg:col-span-7 lg:border-r lg:border-b-0">
              <p className="site-eyebrow">The Nilmukh Standard</p>
              {/* <h2 className="mt-1.5 text-xl font-semibold text-[#161616] sm:text-2xl">
                Designed for Everyday Luxury &amp; Timeless Occasions
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#6B655E]">
                Every Nilmukh piece is carefully finished for lasting brilliance, skin-safe comfort, and dependable quality — from modern daily essentials to bridal and festive collections.
              </p> */}
              <h2 className="mt-1.5 text-xl font-semibold text-[#161616] sm:text-2xl">
                Premium Imitation Jewellery Made for Everyday Wear
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#6B655E]">
                Every Nilmukh imitation piece is checked for clasp strength, smooth skin-safe finishing, and lasting anti-tarnish shine — effortless designs made to layer, stack, and style every day.
              </p>

              <ul className="mt-6 space-y-4">
                {ABOUT_PILLARS.map((pillar) => (
                  <li key={pillar.title} className="flex items-start gap-3.5">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-[#EFE9DF] bg-[#FAF7F2] text-[#8C6830]">
                      <pillar.icon className="size-4" strokeWidth={1.75} />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#161616]">{pillar.title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#6B655E] sm:text-sm">
                        {pillar.text}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col justify-center bg-[#FAF7F2] p-6 sm:p-8 lg:col-span-5">
              <p className="site-eyebrow">Nilmukh By The Numbers</p>
              <div className="mt-4 grid grid-cols-2 gap-3.5 sm:gap-4">
                {ABOUT_STATS.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-[#EFE9DF] bg-white px-4 py-5 text-center shadow-2xs"
                  >
                    <p className="text-2xl font-semibold text-[#161616] sm:text-3xl">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-[11px] font-medium tracking-wider text-[#8C6830] uppercase">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </AboutFadeIn>

      {/* Core Values */}
      <AboutFadeIn delay={0.08}>
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
          {ABOUT_VALUES.map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-[#EFE9DF] bg-white p-5 shadow-2xs transition-shadow hover:shadow-sm"
            >
              <span className="flex size-10 items-center justify-center rounded-lg bg-[#FAF7F2] text-[#8C6830]">
                <item.icon className="size-4.5" strokeWidth={1.75} />
              </span>
              <h3 className="mt-3.5 text-sm font-semibold text-[#161616]">
                {item.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#6B655E]">
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </AboutFadeIn>

      {/* Business, Social & Store Info Cards */}
      <AboutFadeIn delay={0.1}>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2 lg:gap-5">
          {/* Card 1: GST Verification */}
          {/* <div className="rounded-2xl border border-[#EFE9DF] bg-white p-5 shadow-xs sm:p-6">
            <div className="flex items-center justify-between gap-3 border-b border-[#EFE9DF] pb-3.5">
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-lg border border-[#EFE9DF] bg-[#FAF7F2] text-[#8C6830]">
                  <ShieldCheck className="size-4" strokeWidth={1.75} />
                </span>
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.16em] text-[#8C6830] uppercase">
                    Tax Verification
                  </p>
                  <h2 className="text-base font-semibold text-[#161616]">
                    GST Details
                  </h2>
                </div>
              </div>

              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                <CheckCircle2 className="size-3" />
                Verified
              </span>
            </div>

            <div className="mt-4 space-y-3 text-xs sm:text-sm">
              <div>
                <p className="text-[11px] font-medium tracking-wider text-[#6B655E] uppercase">
                  GSTIN
                </p>
                <div className="mt-1.5 rounded-lg border border-[#EFE9DF] bg-[#FAF9F6] px-3.5 py-2.5">
                  <span className="text-base font-semibold tracking-wider text-[#161616]">
                    {GST_NUMBER}
                  </span>
                </div>
              </div>

              <div className="pt-1">
                <p className="text-[11px] text-[#6B655E]">Brand &amp; Store</p>
                <p className="font-semibold text-[#161616]">
                  {BRAND_NAME}
                </p>
              </div>
            </div>
          </div> */}

     
        </div>
      </AboutFadeIn>

      {/* Google Maps Section */}
    </section>
  );
}
