import type { Metadata } from "next";
import { TermsAndConditionsContent } from "@/components/policies/TermsAndConditionsContent";
import { SITE_NAME, SITE_URL } from "@/lib/seo/constants";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description:
    "Read the terms of service and conditions for using the nilmukh website and purchasing imitation jewellery.",
  alternates: {
    canonical: `${SITE_URL}/terms`,
  },
  openGraph: {
    title: `Terms and Conditions | ${SITE_NAME}`,
    description:
      "Read the terms of service and conditions for using the nilmukh platform.",
    url: `${SITE_URL}/terms`,
  },
};

export default function TermsPage() {
  return <TermsAndConditionsContent />;
}
