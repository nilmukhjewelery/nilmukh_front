import type { Metadata } from "next";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { SearchPageContent } from "@/components/search/SearchPageContent";

export const metadata: Metadata = {
  title: "Search | nilmukh",
  description: "Search premium jewellery by product name, category, or keyword.",
  robots: {
    index: false,
    follow: true,
  },
};

function SearchPageFallback() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center bg-eyoliz-ivory">
      <Loader2 className="size-8 animate-spin text-eyoliz-gold-dark" />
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
