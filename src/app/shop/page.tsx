import type { Metadata } from "next";
import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
import { Suspense } from "react";
import { ShopPageContent } from "@/components/shop/ShopPageContent";
import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/seo/constants";

export const metadata: Metadata = {
  /* title: "Shop All Imitation Jewellery Collections",
  description:
    "Explore complete jewellery collections by nilmukh — Men, Women, and Kids. Browse rings, necklaces, bracelets, chains, and designer jewellery crafted for every moment.", */
  title: "Shop Pendants, Earrings, Necklaces & Handwear",
  description:
    "Browse Nilmukh's full collection of Korean earrings, minimalist pendants, layered necklaces, and handwear bracelets. Anti-tarnish stainless steel jewellery for daily wear.",
  alternates: {
    canonical: `${SITE_URL}/shop`,
  },
  openGraph: {
    /* title: `Shop All Imitation Jewellery Collections | ${SITE_NAME}`,
    description:
      "Explore complete jewellery collections by nilmukh — Men, Women, and Kids. Browse rings, necklaces, bracelets, and designer pieces.", */
    title: `Shop Pendants, Earrings, Necklaces & Handwear | ${SITE_NAME}`,
    description:
      "Browse Nilmukh's full collection of Korean earrings, minimalist pendants, layered necklaces, and handwear bracelets.",
    url: `${SITE_URL}/shop`,
    siteName: SITE_NAME,
    type: "website",
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630 }],
  },
};

function ShopPageFallback() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center bg-eyoliz-ivory">
      <NilmukhLoader className="size-6 text-eyoliz-gold-dark"/>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<ShopPageFallback />}>
      <ShopPageContent />
    </Suspense>
  );
}
