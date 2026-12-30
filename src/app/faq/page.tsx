import type { Metadata } from "next";
import { FaqPageContent } from "@/components/policies/FaqPageContent";
import { JsonLd } from "@/components/seo/JsonLd";
import { getFaqJsonLd } from "@/lib/seo/jsonLd";
import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/seo/constants";

export const metadata: Metadata = {
  /* title: "Frequently Asked Questions",
  description:
    "Find answers to common questions about nilmukh orders, shipping, authentic jewellery, payments, returns, and wholesale queries.", */
  title: "FAQs — Shipping, Prepaid Orders & Returns",
  description:
    "Answers on Nilmukh anti-tarnish stainless steel care, prepaid UPI/card checkout, free shipping above ₹1,000, and same-day unboxing video replacements.",
  alternates: {
    canonical: `${SITE_URL}/faq`,
  },
  openGraph: {
    /* title: `Frequently Asked Questions | ${SITE_NAME}`,
    description:
      "Find answers to common questions about nilmukh orders, shipping, authentic jewellery, payments, and support.", */
    title: `FAQs — Shipping, Prepaid Orders & Returns | ${SITE_NAME}`,
    description:
      "Answers on Nilmukh anti-tarnish stainless steel care, prepaid checkout, free shipping above ₹1,000, and same-day unboxing video replacements.",
    url: `${SITE_URL}/faq`,
    siteName: SITE_NAME,
    type: "website",
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630 }],
  },
};

export default function FaqPage() {
  return (
    <>
      <JsonLd data={getFaqJsonLd()} />
      <FaqPageContent />
    </>
  );
}
