import type { Metadata } from "next";
import { ShippingPolicyContent } from "@/components/policies/ShippingPolicyContent";
import { SITE_NAME, SITE_URL } from "@/lib/seo/constants";

export const metadata: Metadata = {
  title: "Shipping Policy",
  description:
    "nilmukh ships across India with insured delivery in 5 to 10 days. Learn about order processing, tracking, secure packaging, and shipping charges.",
  alternates: {
    canonical: `${SITE_URL}/shipping-policy`,
  },
  openGraph: {
    title: `Shipping Policy | ${SITE_NAME}`,
    description:
      "Learn about order processing, tracking, packaging, and shipping charges at nilmukh.",
    url: `${SITE_URL}/shipping-policy`,
  },
};

export default function ShippingPolicyPage() {
  return <ShippingPolicyContent />;
}
