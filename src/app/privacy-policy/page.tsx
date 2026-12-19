import type { Metadata } from "next";
import { PrivacyPolicyContent } from "@/components/policies/PrivacyPolicyContent";
import { SITE_NAME, SITE_URL } from "@/lib/seo/constants";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Learn how nilmukh collects, safeguards, and respects your personal and payment data when browsing or ordering jewellery.",
  alternates: {
    canonical: `${SITE_URL}/privacy-policy`,
  },
  openGraph: {
    title: `Privacy Policy | ${SITE_NAME}`,
    description:
      "Learn how nilmukh collects and protects your personal information.",
    url: `${SITE_URL}/privacy-policy`,
  },
};

export default function PrivacyPolicyPage() {
  return <PrivacyPolicyContent />;
}
