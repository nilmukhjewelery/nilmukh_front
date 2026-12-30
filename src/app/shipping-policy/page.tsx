import type { Metadata } from "next";
import { ShippingPolicyContent } from "@/components/policies/ShippingPolicyContent";
import { SITE_NAME, SITE_URL } from "@/lib/seo/constants";

export const metadata: Metadata = {
  /* title: "Shipping Policy",
  description:
    "nilmukh ships across India with insured delivery in 5 to 10 days. Learn about order processing, tracking, secure packaging, and shipping charges.", */
  title: "Shipping & Prepaid Delivery Policy",
  description:
    "Nilmukh delivers across India in 5–10 days. Enjoy free insured shipping on prepaid orders ₹1,000 and above via UPI, cards, or net banking.",
  alternates: {
    canonical: `${SITE_URL}/shipping-policy`,
  },
  openGraph: {
    /* title: `Shipping Policy | ${SITE_NAME}`,
    description:
      "Learn about order processing, tracking, packaging, and shipping charges at nilmukh.", */
    title: `Shipping & Prepaid Delivery Policy | ${SITE_NAME}`,
    description:
      "Free insured shipping on prepaid orders ₹1,000+ across India in 5–10 days.",
    url: `${SITE_URL}/shipping-policy`,
  },
};

export default function ShippingPolicyPage() {
  return <ShippingPolicyContent />;
}
