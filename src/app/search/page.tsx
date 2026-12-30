import type { Metadata } from "next";
import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
import { Suspense } from "react";
import { SearchPageContent } from "@/components/search/SearchPageContent";

export const metadata: Metadata = {
  /* title: "Search | nilmukh",
  description: "Search premium jewellery by product name, category, or keyword.", */
  title: "Search Jewellery | Nilmukh",
  description: "Search Nilmukh for pendants, necklaces, Korean earrings, and handwear bracelets.",
  robots: {
    index: false,
    follow: true,
  },
};

function SearchPageFallback() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center bg-eyoliz-ivory">
      <NilmukhLoader className="size-8 text-eyoliz-gold-dark"/>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<SearchPageFallback />}>
      <SearchPageContent />
    </Suspense>
  );
}
