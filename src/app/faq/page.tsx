import type { Metadata } from "next";
import { FaqPageContent } from "@/components/policies/FaqPageContent";
import { JsonLd } from "@/components/seo/JsonLd";
import { getFaqJsonLd } from "@/lib/seo/jsonLd";
import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/seo/constants";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description:
    "Find answers to common questions about nilmukh orders, shipping, authentic jewellery, payments, returns, and wholesale queries.",
  alternates: {
    canonical: `${SITE_URL}/faq`,
  },
  openGraph: {
    title: `Frequently Asked Questions | ${SITE_NAME}`,
    description:
      "Find answers to common questions about nilmukh orders, shipping, authentic jewellery, payments, and support.",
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
