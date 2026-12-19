import type { Metadata } from "next";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { ShopPageContent } from "@/components/shop/ShopPageContent";
import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/seo/constants";

export const metadata: Metadata = {
  title: "Shop All Imitation Jewellery Collections",
  description:
    "Explore complete jewellery collections by nilmukh — Men, Women, and Kids. Browse rings, necklaces, bracelets, chains, and designer jewellery crafted for every moment.",
  alternates: {
    canonical: `${SITE_URL}/shop`,
  },
  openGraph: {
    title: `Shop All Imitation Jewellery Collections | ${SITE_NAME}`,
    description:
      "Explore complete jewellery collections by nilmukh — Men, Women, and Kids. Browse rings, necklaces, bracelets, and designer pieces.",
    url: `${SITE_URL}/shop`,
    siteName: SITE_NAME,
    type: "website",
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630 }],
  },
};

function ShopPageFallback() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center bg-eyoliz-ivory">
      <Loader2 className="size-6 animate-spin text-eyoliz-gold-dark" />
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
