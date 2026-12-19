import type { Metadata } from "next";
import { RefundPolicyContent } from "@/components/policies/RefundPolicyContent";
import { SITE_NAME, SITE_URL } from "@/lib/seo/constants";

export const metadata: Metadata = {
  title: "Refund & Return Policy",
  description:
    "Review the return, exchange, and refund policy for nilmukh. Transparent procedures for eligible jewellery orders.",
  alternates: {
    canonical: `${SITE_URL}/refund-policy`,
  },
  openGraph: {
    title: `Refund & Return Policy | ${SITE_NAME}`,
    description:
      "Review the return, exchange, and refund policy for nilmukh.",
    url: `${SITE_URL}/refund-policy`,
  },
};

export default function RefundPolicyPage() {
  return <RefundPolicyContent />;
}
