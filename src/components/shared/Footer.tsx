"use client";

import Link from "next/link";
import {
  NilmukhPinIcon as MapPin,
  NilmukhPhoneIcon as Phone,
  NilmukhShieldIcon as ShieldCheck,
  NilmukhDeliveryIcon as Truck,
  NilmukhVideoIcon as RefreshCw,
  NilmukhCardIcon as CreditCard,
} from "@/components/shared/NilmukhIcons";
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from "@/components/shared/SocialIcons";
import { NilmukhLogo } from "@/components/shared/NilmukhLogo";
import { STORE_PHONE_2_DISPLAY, STORE_PHONE_2_E164, buildWhatsAppSendUrl } from "@/lib/storeContact";

/* const SHOP_LINKS = [
  { label: "New Arrivals", href: "/new-arrivals" },
  { label: "Best Sellers", href: "/shop?sort_by=best_seller" },
  { label: "Earrings", href: "/shop?category=earrings" },
  { label: "Necklaces", href: "/shop?category=necklaces" },
  { label: "Rings", href: "/shop?category=rings" },
  { label: "Bracelets", href: "/shop?category=bracelets" },
] as const; */

const SHOP_LINKS = [
  { label: "New Arrivals", href: "/new-arrivals" },
  { label: "Best Sellers", href: "/shop?sort_by=best_seller" },
  { label: "Earrings", href: "/shop?category=earrings" },
  { label: "Necklaces", href: "/shop?category=necklaces" },
  { label: "Pendants", href: "/shop?category=pendants" },
  { label: "Handwear / Bracelets", href: "/shop?category=bracelets" },
] as const;

const CUSTOMER_SUPPORT_LINKS = [
  { label: "Contact Us", href: "/about" },
  { label: "FAQs", href: "/faq" },
  { label: "Shipping Policy", href: "/shipping-policy" },
  { label: "Returns & Exchanges", href: "/refund-policy" },
  { label: "Track Order", href: "/account/orders" },
] as const;

/* const ABOUT_LINKS = [
  { label: "Our Story", href: "/about" },
  { label: "18k Craftsmanship", href: "/about" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Wholesale Inquiry", href: "/about" },
] as const; */

const ABOUT_LINKS = [
  { label: "Our Story", href: "/about" },
  { label: "Anti-Tarnish Stainless Steel", href: "/about" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms" },
] as const;

const SOCIAL_LINKS = [
  { href: "https://www.instagram.com/nilmukh.jewellery?bqrl=MWNiNjJzdzd1cmE2eA==", label: "Instagram", icon: InstagramIcon },
  { href: "https://www.facebook.com/share/1VRMDfhWPv/?mibextid=wwXIfr", label: "Facebook", icon: FacebookIcon },
  { href: buildWhatsAppSendUrl(), label: "WhatsApp", icon: WhatsAppIcon },
] as const;

export function Footer() {
  return (
    <footer className="relative border-t border-[#EFE9DF] bg-[#FAF7F2] text-[#161616] pb-[calc(5rem+env(safe-area-inset-bottom))] lg:pb-0">
      {/* Trust Strip */}
      <div className="border-b border-[#EFE9DF] bg-white">
        <div className="site-container grid grid-cols-2 gap-4 py-6 sm:grid-cols-4 sm:gap-6">
          <div className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#FAF7F2] text-[#8C6830]">
              <ShieldCheck className="size-4.5" strokeWidth={1.75} />
            </span>
            <div>
              {/* <p className="text-xs font-semibold text-[#161616]">18k Gold Plated</p>
              <p className="text-[11px] text-[#6B655E]">Anti-tarnish &amp; skin safe</p> */}
              <p className="text-xs font-semibold text-[#161616]">Anti-Tarnish</p>
              <p className="text-[11px] text-[#6B655E]">Stainless steel &amp; skin safe</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#FAF7F2] text-[#8C6830]">
              <Truck className="size-4.5" strokeWidth={1.75} />
            </span>
            <div>
              <p className="text-xs font-semibold text-[#161616]">Insured Shipping</p>
              <p className="text-[11px] text-[#6B655E]">Free above ₹1,000 across India</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#FAF7F2] text-[#8C6830]">
              <RefreshCw className="size-4.5" strokeWidth={1.75} />
            </span>
            <div>
              {/* <p className="text-xs font-semibold text-[#161616]">Easy Support</p>
              <p className="text-[11px] text-[#6B655E]">Dedicated order assistance</p> */}
              <p className="text-xs font-semibold text-[#161616]">Same-Day Damage Support</p>
              <p className="text-[11px] text-[#6B655E]">With sealed-parcel unboxing video</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#FAF7F2] text-[#8C6830]">
              <CreditCard className="size-4.5" strokeWidth={1.75} />
            </span>
            <div>
              {/* <p className="text-xs font-semibold text-[#161616]">Secure Checkout</p>
              <p className="text-[11px] text-[#6B655E]">UPI, Cards &amp; Net Banking</p> */}
              <p className="text-xs font-semibold text-[#161616]">Prepaid Checkout Only</p>
              <p className="text-[11px] text-[#6B655E]">Secure UPI, Cards &amp; Net Banking</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main 4-Column Footer */}
      <div className="site-container pt-12 pb-10 sm:pt-14 sm:pb-12">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5 lg:gap-12">
          {/* Brand & Contact Information */}
          <div className="space-y-4 lg:col-span-2">
            <Link href="/" className="inline-block transition-opacity hover:opacity-85">
              <NilmukhLogo className="h-10 w-auto lg:h-11" />
            </Link>

            {/* <p className="max-w-sm text-xs leading-relaxed text-neutral-600">
              Elevating everyday jewellery with signature 18k gold plating and timeless craftsmanship.
              Proudly crafted for wholesale partners and jewellery lovers across India.
            </p> */}
            <p className="max-w-sm text-xs leading-relaxed text-neutral-600">
              Minimalist daily wear and Korean jewellery crafted in anti-tarnish stainless steel
              — effortless shine for every day.
            </p>

            <ul className="space-y-2.5 pt-1 text-xs text-neutral-700">
              <li>
                <a
                  href={`tel:+${STORE_PHONE_2_E164}`}
                  className="inline-flex items-center gap-2 hover:text-black transition-colors"
                >
                  <Phone className="size-3.5 text-[#8C6830]" />
                  <span>{STORE_PHONE_2_DISPLAY}</span>
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-3.5 shrink-0 text-[#8C6830]" />
                <span className="leading-relaxed">
                  Imitation Market, Sant Kabir Road, Rajkot - 360003, Gujarat, India
                </span>
              </li>
            </ul>

            <div className="flex gap-2.5 pt-2">
              {SOCIAL_LINKS.map(({ href, label, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex size-9 items-center justify-center rounded-full border border-neutral-300 bg-white text-neutral-700 transition-all hover:border-[#161616] hover:bg-[#161616] hover:text-white"
                >
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Column 1: Shop */}
          <div>
            <h3 className="text-xs font-semibold tracking-[0.14em] uppercase text-[#161616]">
              Shop Collections
            </h3>
            <ul className="mt-4 space-y-2.5 text-[13px] text-[#6B655E]">
              {SHOP_LINKS.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="eyoliz-footer-link">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 2: Customer Support */}
          <div>
            <h3 className="text-xs font-semibold tracking-[0.14em] uppercase text-[#161616]">
              Customer Support
            </h3>
            <ul className="mt-4 space-y-2.5 text-[13px] text-[#6B655E]">
              {CUSTOMER_SUPPORT_LINKS.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="eyoliz-footer-link">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: About Nilmukh */}
          <div>
            <h3 className="text-xs font-semibold tracking-[0.14em] uppercase text-[#161616]">
              About Nilmukh
            </h3>
            <ul className="mt-4 space-y-2.5 text-[13px] text-[#6B655E]">
              {ABOUT_LINKS.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="eyoliz-footer-link">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar: Copyright & Developer credit */}
      <div className="border-t border-[#EFE9DF] bg-white">
        <div className="site-container flex flex-col items-center justify-between gap-3 py-4 text-center text-xs text-[#6B655E] sm:flex-row sm:text-left">
          {/* <p>© {new Date().getFullYear()} Nilmukh Fine Jewellery. All rights reserved.</p> */}
          <p>© {new Date().getFullYear()} Nilmukh Jewels. All rights reserved.</p>
          <div className="flex items-center gap-4 text-[11px] text-neutral-500">
            <span>UPI • RuPay • Visa • Mastercard • Net Banking</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
