"use client";

import { Footer } from "@/components/shared/Footer";

/** Always mount footer so back-navigation scroll near the bottom stays accurate. */
export function LazyFooter() {
  return <Footer />;
}
