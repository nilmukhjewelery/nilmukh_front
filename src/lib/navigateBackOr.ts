"use client";

/**
 * Prefer in-app history back when available; otherwise go to `fallbackHref`.
 * Uses Next.js history `idx` (reliable after client navigations) before referrer.
 */
export function navigateBackOr(
  router: { push: (href: string) => void; back: () => void },
  fallbackHref: string,
) {
  if (typeof window === "undefined") {
    router.push(fallbackHref);
    return;
  }

  const idx = (window.history.state as { idx?: number } | null)?.idx;
  if (typeof idx === "number" && idx > 0) {
    router.back();
    return;
  }

  const referrer = document.referrer;
  try {
    if (referrer && new URL(referrer).origin === window.location.origin) {
      router.back();
      return;
    }
  } catch {
  }

  router.push(fallbackHref);
}
