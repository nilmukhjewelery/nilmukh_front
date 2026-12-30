import type { Metadata } from "next";
import { RefundPolicyContent } from "@/components/policies/RefundPolicyContent";
import { SITE_NAME, SITE_URL } from "@/lib/seo/constants";

export const metadata: Metadata = {
  /* title: "Refund & Return Policy",
  description:
    "Review the return, exchange, and refund policy for nilmukh. Transparent procedures for eligible jewellery orders.", */
  title: "Damage Replacement & Return Policy",
  description:
    "Read Nilmukh's same-day damage replacement policy. Valid strictly for damaged items reported on delivery day with an uncut sealed-parcel unboxing video.",
  alternates: {
    canonical: `${SITE_URL}/refund-policy`,
  },
  openGraph: {
    /* title: `Refund & Return Policy | ${SITE_NAME}`,
    description:
      "Review the return, exchange, and refund policy for nilmukh.", */
    title: `Damage Replacement & Return Policy | ${SITE_NAME}`,
    description:
      "Read Nilmukh's same-day damage replacement policy with sealed-parcel unboxing video guidelines.",
    url: `${SITE_URL}/refund-policy`,
  },
};

export default function RefundPolicyPage() {
  return <RefundPolicyContent />;
}
