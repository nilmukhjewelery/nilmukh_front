import type { Metadata } from "next";
import { AboutPageContent } from "@/components/about/AboutPageContent";
import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/seo/constants";

export const metadata: Metadata = {
  /* title: "About Us — Heritage, Craftsmanship & Elegance",
  description:
    "Discover the story behind nilmukh — premium imitation jewellery crafted with heritage, elegance, and trust for discerning retail customers and wholesale partners.", */
  title: "About Nilmukh — Anti-Tarnish Daily Wear & Korean Jewellery",
  description:
    "Meet Nilmukh — an Indian imitation jewellery label focused on skin-safe, anti-tarnish stainless steel pendants, earrings, necklaces, and everyday handwear.",
  alternates: {
    canonical: `${SITE_URL}/about`,
  },
  openGraph: {
    /* title: `About Us — Heritage, Craftsmanship & Elegance | ${SITE_NAME}`,
    description:
      "Discover the story behind nilmukh — premium imitation jewellery crafted with heritage, elegance, and trust.", */
    title: `About Nilmukh — Anti-Tarnish Daily Wear & Korean Jewellery | ${SITE_NAME}`,
    description:
      "Meet Nilmukh — skin-safe, anti-tarnish stainless steel pendants, earrings, necklaces, and everyday handwear.",
    url: `${SITE_URL}/about`,
    siteName: SITE_NAME,
    type: "website",
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630 }],
  },
};

export default function AboutPage() {
  return <AboutPageContent />;
}
