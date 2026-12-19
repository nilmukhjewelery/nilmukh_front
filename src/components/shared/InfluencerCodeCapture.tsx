"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/provider/AuthProvider";
import { useCart } from "@/provider/CartProvider";
import { captureInfluencerCode } from "@/lib/influencerCode";

/**
 * Captures ?code= into localStorage (first-wins).
 * Code is sent on login/register/quick-continue and again on create-order.
 * If already logged in and landed with a code, go to checkout.
 */
export function InfluencerCodeCapture() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { hydrated, isAuthenticated } = useAuth();
  const { openCheckoutModal } = useCart();
  const handledUrlCodeRef = useRef<string | null>(null);

  useEffect(() => {
    if (!hydrated) return;

    const urlCode = searchParams?.get("code")?.trim() || null;
    if (!urlCode) return;
    if (handledUrlCodeRef.current === urlCode) return;
    handledUrlCodeRef.current = urlCode;

    // First-wins localStorage — never overwrite an existing code.
    captureInfluencerCode(urlCode);

    if (isAuthenticated) {
      openCheckoutModal();
    }

    // Guest: strip ?code= from URL after capture.
    const params = new URLSearchParams(searchParams?.toString() ?? "");
    params.delete("code");
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [hydrated, isAuthenticated, openCheckoutModal, pathname, router, searchParams]);

  return null;
}
