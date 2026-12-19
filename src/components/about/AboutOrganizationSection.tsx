"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  MapPin,
  Navigation,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { InstagramIcon } from "@/components/shared/SocialIcons";
import { AboutFadeIn } from "@/components/about/AboutFadeIn";
import { HeadingHighlight } from "@/components/shared/HeadingHighlight";
import {
  PRODUCT_JEWEL_SHAPE,
  PRODUCT_JEWEL_SHAPE_SM,
} from "@/components/products/productJewelShape";
import {
  STORE_PHONE_DISPLAY,
  STORE_PHONE_2_DISPLAY,
  buildTelHref,
  buildTel2Href,
} from "@/lib/storeContact";
import { cn } from "@/lib/utils";

const GST_NUMBER = "24AFZPG3924K1Z0";
const PARENT_COMPANY = "Sadhana Sales";
const OPERATING_FIRM = "Viral Imitation";
const BRAND_NAME = "nilmukh";
const INSTAGRAM_URL = "https://www.instagram.com/sadhana_jewels?bqrl=MTF6cjgxY2M1cWV3eA==";
const INSTAGRAM_HANDLE = "@sadhana_jewels";
const STORE_ADDRESS =
  "Imitations Market, Panjrapol, Opposite Ganesh Hardware, Sant Kabir Road, Rajkot, Gujarat - 360003, India";

// Exact Google Maps place & directions for Sadhana Sales, Rajkot
const MAPS_DIRECTIONS_URL =
  "https://www.google.com/maps/dir/?api=1&destination=Sadhana+Sales,+Sant+Kabir+Main+Road,+Rajkot,+Gujarat";
const MAPS_PLACE_URL =
  "https://www.google.com/maps/place/Sadhana+Sales/@22.3001946,70.813892,17z/data=!3m1!4b1!4m6!3m5!1s0x13ff465871f9af4f:0xfaf85fe6e8850a28!8m2!3d22.3001946!4d70.813892";

export function AboutOrganizationSection() {
  return (
    <section className="mt-2 sm:mt-4 lg:mt-5">
      <AboutFadeIn>
        <HeadingHighlight
          eyebrow="Corporate Heritage & Structure"
          title="nilmukh"
          highlight="of Viral Imitation"
          description="Proudly powered by SADHANA SALES — trusted manufacturers and wholesale purveyors of fine imitation jewellery based in Rajkot, Gujarat."
          align="center"
          as="h1"
          animated={false}
        />
      </AboutFadeIn>


      <AboutFadeIn className="mx-auto mt-4 max-w-7xl sm:mt-6" delay={0.1}>
        <div
          className={cn(
            "overflow-hidden rounded-xl border border-eyoliz-gold/30 bg-eyoliz-white p-3 shadow-[0_12px_36px_rgba(20,184,166,0.1)] sm:p-5",
            PRODUCT_JEWEL_SHAPE,
          )}
        >

          <div className="mt-4 flex flex-col items-center justify-between gap-2.5 lg:flex-row lg:gap-3">

            <div className="flex w-full flex-1 flex-col items-center justify-center rounded-2xl border border-eyoliz-gold/30 bg-eyoliz-ivory/60 px-4 py-3 text-center shadow-xs transition-all hover:border-eyoliz-gold/60 hover:bg-eyoliz-champagne/20 sm:py-3.5">
              <h4 className="font-serif text-base font-bold text-eyoliz-black sm:text-lg">
                nilmukh
              </h4>
              <p className="mt-0.5 text-[11px] font-medium text-eyoliz-gold-dark uppercase tracking-wider">
                Brand
              </p>
            </div>

            <div className="flex shrink-0 items-center justify-center">
              <div className="flex size-7 items-center justify-center rounded-full border border-eyoliz-gold/40 bg-eyoliz-champagne/60 text-eyoliz-gold-dark shadow-xs lg:rotate-0 rotate-90 sm:size-8">
                <ArrowRight className="size-3.5" strokeWidth={2} />
              </div>
            </div>

            <div className="flex w-full flex-1 flex-col items-center justify-center rounded-2xl border border-eyoliz-gold/30 bg-eyoliz-ivory/60 px-4 py-3 text-center shadow-xs transition-all hover:border-eyoliz-gold/60 hover:bg-eyoliz-champagne/20 sm:py-3.5">
              <h4 className="font-serif text-base font-bold text-eyoliz-black sm:text-lg">
                Viral Imitation
              </h4>
              <p className="mt-0.5 text-[11px] font-medium text-eyoliz-gold-dark uppercase tracking-wider">
                Operating Firm
              </p>
            </div>

            <div className="flex shrink-0 items-center justify-center">
              <div className="flex size-7 items-center justify-center rounded-full border border-eyoliz-gold/40 bg-eyoliz-champagne/60 text-eyoliz-gold-dark shadow-xs lg:rotate-0 rotate-90 sm:size-8">
                <ArrowRight className="size-3.5" strokeWidth={2} />
              </div>
            </div>

            {/* Point 3: Sadhana Sales */}
            <div className="flex w-full flex-1 flex-col items-center justify-center rounded-2xl border border-eyoliz-gold/50 bg-eyoliz-champagne/30 px-4 py-3 text-center shadow-xs transition-all hover:border-eyoliz-gold/80 hover:bg-eyoliz-champagne/45 sm:py-3.5">
              <h4 className="font-serif text-base font-bold text-eyoliz-black sm:text-lg">
                Sadhana Sales
              </h4>
              <p className="mt-0.5 text-[11px] font-bold text-eyoliz-gold-dark uppercase tracking-wider">
                Parent Company
              </p>
            </div>
          </div>
        </div>
      </AboutFadeIn>

      {/* 1. FIRST: Top Cards Grid (GST, Corporate Hierarchy, Headquarters) */}
      <AboutFadeIn className="mx-auto mt-6 max-w-7xl sm:mt-8" delay={0.08}>
        <div className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Card 1: GST Details (FIRST) */}
          <div
            className={cn(
              "relative overflow-hidden rounded-2xl border border-eyoliz-gold/40 bg-eyoliz-white p-5 shadow-[0_8px_32px_rgba(20,184,166,0.12)] sm:p-6",
              PRODUCT_JEWEL_SHAPE,
            )}
          >
            <div className="flex items-center justify-between gap-3 border-b border-eyoliz-beige/70 pb-3">
              <div className="flex items-center gap-2.5">
                <span
                  className={cn(
                    "flex size-9 items-center justify-center border border-eyoliz-gold/30 bg-eyoliz-champagne/60 text-eyoliz-gold-dark",
                    PRODUCT_JEWEL_SHAPE_SM,
                  )}
                >
                  <ShieldCheck className="size-4" strokeWidth={1.75} />
                </span>
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.16em] text-eyoliz-gold-dark uppercase">
                    Tax Verification
                  </p>
                  <h2 className="font-serif text-base text-eyoliz-black sm:text-lg">
                    GST Number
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
                <p className="text-[11px] font-medium text-eyoliz-black/55 uppercase tracking-wider">
                  Goods &amp; Services Tax Identification Number (GSTIN)
                </p>
                <div className="mt-1.5 flex items-center rounded-xl border border-eyoliz-gold/30 bg-eyoliz-ivory/80 px-3.5 py-2.5">
                  <span className="font-mono text-base font-bold tracking-wider text-eyoliz-black sm:text-lg">
                    {GST_NUMBER}
                  </span>
                </div>
              </div>

              <div className="pt-1 text-eyoliz-black/75">
                <p className="text-[11px] text-eyoliz-black/55">Registered Taxpayer</p>
                <p className="font-medium text-eyoliz-black">
                  Viral Imitation
                </p>
              </div>
            </div>
          </div>

          {/* Card 2: Official Instagram */}
          <div
            className={cn(
              "relative overflow-hidden rounded-2xl border border-eyoliz-gold/30 bg-eyoliz-white p-5 shadow-[0_8px_32px_rgba(20,184,166,0.12)] sm:p-6",
              PRODUCT_JEWEL_SHAPE,
            )}
          >
            <div className="flex items-center justify-between gap-3 border-b border-eyoliz-beige/70 pb-3">
              <div className="flex items-center gap-2.5">
                <span
                  className={cn(
                    "flex size-9 items-center justify-center border border-eyoliz-gold/30 bg-eyoliz-champagne/60 text-eyoliz-gold-dark",
                    PRODUCT_JEWEL_SHAPE_SM,
                  )}
                >
                  <InstagramIcon className="size-4" />
                </span>
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.16em] text-eyoliz-gold-dark uppercase">
                    Social Channel
                  </p>
                  <h2 className="font-serif text-base text-eyoliz-black sm:text-lg">
                    Instagram
                  </h2>
                </div>
              </div>

              <span className="inline-flex items-center gap-1 rounded-full bg-pink-50 px-2.5 py-0.5 text-[11px] font-medium text-pink-700">
                Official
              </span>
            </div>

            <div className="mt-4 space-y-3 text-xs sm:text-sm">
              <div>
                <p className="text-[11px] font-medium text-eyoliz-black/55 uppercase tracking-wider">
                  Instagram Handle
                </p>
                <div className="mt-1.5 flex items-center justify-between rounded-xl border border-eyoliz-gold/30 bg-eyoliz-ivory/80 px-3.5 py-2.5">
                  <span className="font-mono text-base font-bold tracking-wider text-eyoliz-black sm:text-lg">
                    {INSTAGRAM_HANDLE}
                  </span>
                </div>
              </div>

              <div className="pt-1 text-eyoliz-black/75">
                <p className="text-[11px] text-eyoliz-black/55">Follow Our Latest Creations</p>
                <p className="font-medium text-eyoliz-black">
                  Daily drops, styling reels &amp; new arrivals
                </p>
              </div>

              <div className="pt-1">
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    "inline-flex h-9 w-full items-center justify-center gap-2 rounded-xl bg-eyoliz-gold/20 px-4 text-xs font-semibold tracking-wider text-eyoliz-gold-dark transition-all hover:bg-eyoliz-gold/30 uppercase",
                  )}
                >
                  <InstagramIcon className="size-3.5" />
                  Follow on Instagram
                  <ExternalLink className="size-3" />
                </a>
              </div>
            </div>
          </div>

          {/* Card 3: Address & Quick Connect */}
          <div
            className={cn(
              "relative overflow-hidden rounded-2xl border border-eyoliz-gold/30 bg-eyoliz-white p-5 shadow-[0_8px_32px_rgba(20,184,166,0.12)] sm:p-6 md:col-span-2 lg:col-span-1",
              PRODUCT_JEWEL_SHAPE,
            )}
          >
            <div className="flex items-center gap-2.5 border-b border-eyoliz-beige/70 pb-3">
              <span
                className={cn(
                  "flex size-9 items-center justify-center border border-eyoliz-gold/30 bg-eyoliz-champagne/60 text-eyoliz-gold-dark",
                  PRODUCT_JEWEL_SHAPE_SM,
                )}
              >
                <MapPin className="size-4" strokeWidth={1.75} />
              </span>
              <div>
                <p className="text-[10px] font-semibold tracking-[0.16em] text-eyoliz-gold-dark uppercase">
                  Headquarters &amp; Store
                </p>
                <h2 className="font-serif text-base text-eyoliz-black sm:text-lg">
                  Rajkot, Gujarat
                </h2>
              </div>
            </div>

            <div className="mt-4 space-y-3 text-xs sm:text-sm">
              <p className="leading-relaxed text-eyoliz-black/75">{STORE_ADDRESS}</p>

              <div className="space-y-1.5 border-t border-eyoliz-beige/70 pt-2 text-xs">
                <div className="flex items-center gap-2">
                  <Phone className="size-3.5 text-eyoliz-gold-dark shrink-0" />
                  <Link
                    href={buildTel2Href()}
                    className="font-medium text-eyoliz-black hover:text-eyoliz-gold-dark transition-colors"
                  >
                    {STORE_PHONE_2_DISPLAY}
                  </Link>
                </div>
                <div className="flex items-center gap-2">
                  <InstagramIcon className="size-3.5 text-eyoliz-gold-dark shrink-0" />
                  <a
                    href={INSTAGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-eyoliz-black hover:text-eyoliz-gold-dark transition-colors"
                  >
                    {INSTAGRAM_HANDLE}
                  </a>
                </div>
              </div>

              <div className="pt-1">
                <a
                  href={MAPS_DIRECTIONS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    "inline-flex h-9 w-full items-center justify-center gap-2 rounded-xl bg-eyoliz-gold/20 px-4 text-xs font-semibold tracking-wider text-eyoliz-gold-dark transition-all hover:bg-eyoliz-gold/30 uppercase",
                  )}
                >
                  <Navigation className="size-3.5" />
                  Get Directions
                </a>
              </div>
            </div>
          </div>
        </div>
      </AboutFadeIn>

      {/* 2. PROPER POINT DESIGN: Company Names Connected with Arrows */}


      {/* 3. THEN: Google Maps Embed Section */}
      <AboutFadeIn className="mx-auto mt-6 max-w-7xl sm:mt-8" delay={0.14}>
        <div
          className={cn(
            "overflow-hidden rounded-3xl border border-eyoliz-gold/30 bg-eyoliz-white p-2 shadow-[0_16px_48px_rgba(20,184,166,0.14)] sm:p-3",
            PRODUCT_JEWEL_SHAPE,
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-eyoliz-beige/70 px-4 py-3 sm:px-5">
            <div className="flex items-center gap-2.5">
              <div className="flex size-7 items-center justify-center rounded-full bg-eyoliz-champagne/80 text-eyoliz-gold-dark">
                <MapPin className="size-3.5" strokeWidth={2} />
              </div>
              <div>
                <h3 className="font-serif text-sm font-medium text-eyoliz-black sm:text-base">
                  Sadhana Sales Store &amp; Office Location
                </h3>
                <p className="text-[11px] text-eyoliz-black/55">
                  Sant Kabir Road, Rajkot, Gujarat
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <a
                href={MAPS_DIRECTIONS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-eyoliz-gold-dark transition-colors hover:text-eyoliz-black"
              >
                <Navigation className="size-3" />
                Directions
              </a>
              <span className="text-eyoliz-black/20" aria-hidden="true">|</span>
              <a
                href={MAPS_PLACE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-eyoliz-gold-dark transition-colors hover:text-eyoliz-black"
              >
                View on Google Maps
                <ExternalLink className="size-3" />
              </a>
            </div>
          </div>

          <div className="relative mt-2 w-full overflow-hidden rounded-2xl bg-eyoliz-ivory">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3691.413541388603!2d70.81389200958093!3d22.30019464281676!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x13ff465871f9af4f%3A0xfaf85fe6e8850a28!2sSadhana%20Sales!5e0!3m2!1sen!2sin!4v1795177639249!5m2!1sen!2sin"
              width="100%"
              height="450"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              title="Sadhana Sales Rajkot Location Map"
              className="h-[360px] w-full border-0 sm:h-[450px]"
            />
          </div>
        </div>
      </AboutFadeIn>
    </section>
  );
}
