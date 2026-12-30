"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ShieldAlert, CheckCircle2 } from "lucide-react";
import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
import nilmukhLogo from "@/assets/Logo/logo.webp";
import { Button } from "@/components/ui/button";
import {
  PRODUCT_JEWEL_SHAPE,
  PRODUCT_JEWEL_SHAPE_MD,
  PRODUCT_JEWEL_SHAPE_SM,
} from "@/components/products/productJewelShape";
import { cn } from "@/lib/utils";

/**
 * Checks whether both localStorage and sessionStorage are accessible.
 * When blocked by browser security (e.g. Chrome "Block all cookies/site data"),
 * reading or writing to either storage throws a DOMException: SecurityError.
 */
export function canUseSiteStorage(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const key = "__nilmukh_storage_test__";
    localStorage.setItem(key, "1");
    localStorage.removeItem(key);
    sessionStorage.setItem(key, "1");
    sessionStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

/**
 * Global Gate component rendered in RootLayout.
 * If the browser denies storage access, it immediately overlays the
 * permission guide without letting the app crash on storage access.
 */
export function StorageGate({ children }: { children: React.ReactNode }) {
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    // If not on the /storage-access page already, verify storage permission
    if (!canUseSiteStorage()) {
      setBlocked(true);
    }
  }, []);

  if (blocked) {
    return <StorageAccessRequired />;
  }

  return <>{children}</>;
}

export function StorageAccessRequired() {
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    // If permission has already been granted, redirect to home
    if (canUseSiteStorage() && typeof window !== "undefined") {
      if (window.location.pathname === "/storage-access") {
        window.location.replace("/");
      }
    }

    const checkAndReload = () => {
      if (canUseSiteStorage()) {
        window.location.replace("/");
      }
    };

    window.addEventListener("focus", checkAndReload);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") checkAndReload();
    });

    return () => {
      window.removeEventListener("focus", checkAndReload);
    };
  }, []);

  const handleCheckAndContinue = () => {
    setChecking(true);
    if (canUseSiteStorage()) {
      window.location.replace("/");
      return;
    }
    setTimeout(() => {
      setChecking(false);
      window.location.reload();
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-[100000] flex min-h-[100dvh] items-center justify-center overflow-y-auto overscroll-contain bg-eyoliz-ivory p-3 sm:p-4 md:p-6 antialiased">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,rgba(140,104,48,0.2)_0%,transparent_60%)]" />
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_bottom,rgba(22,22,22,0.12)_0%,transparent_60%)]" />

      <div
        className={cn(
          "relative my-auto w-full max-w-[480px] bg-eyoliz-gold/40 p-px drop-shadow-[0_12px_40px_rgba(22,22,22,0.16)]",
          PRODUCT_JEWEL_SHAPE,
        )}
      >
        <div
          className={cn(
            "overflow-hidden bg-eyoliz-white p-4 xs:p-5 sm:p-7 md:p-8",
            PRODUCT_JEWEL_SHAPE,
          )}
        >
          {/* Header & Brand */}
          <div className="flex flex-col items-center text-center">
            <Image
              src={nilmukhLogo}
              alt="nilmukh"
              width={180}
              height={70}
              priority
              className="h-10 w-auto object-contain sm:h-12 md:h-14"
            />

            <div className="mt-4 flex size-11 items-center justify-center rounded-full border border-eyoliz-gold/30 bg-eyoliz-champagne/40 text-eyoliz-gold-dark sm:size-12 md:size-14">
              <ShieldAlert className="size-5 sm:size-6 md:size-7" strokeWidth={1.5} />
            </div>

            <h1 className="mt-3 font-mono text-base font-bold tracking-tight text-eyoliz-black xs:text-lg sm:text-xl md:text-2xl">
              Site Data Permission Required
            </h1>
            <p className="mt-2 text-[11px] leading-relaxed text-eyoliz-black/65 xs:text-xs sm:text-sm">
              Your browser is currently blocking cookies and on-device site storage. nilmukh needs this permission to save your shopping cart, login session, and checkout details.
            </p>
          </div>

          <div className="my-4 eyoliz-gold-line h-px w-full opacity-40 sm:my-5" />

          {/* Step-by-Step Instructions */}
          <div className="space-y-2.5 sm:space-y-3">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-eyoliz-gold-dark sm:text-xs">
              How to allow permission:
            </p>

            <div className="space-y-2 text-[11px] text-eyoliz-black/80 xs:text-xs sm:space-y-2.5 sm:text-[13px]">
              <div
                className={cn(
                  "flex items-start gap-2.5 border border-eyoliz-beige/80 bg-eyoliz-ivory/50 p-2.5 sm:gap-3 sm:p-3",
                  PRODUCT_JEWEL_SHAPE_SM,
                )}
              >
                <div className="flex size-5 shrink-0 items-center justify-center rounded-full bg-eyoliz-champagne font-mono text-[10px] font-bold text-eyoliz-gold-dark sm:size-6 sm:text-[11px]">
                  1
                </div>
                <div className="min-w-0 flex-1 pt-0.5 leading-snug">
                  Click the <span className="font-semibold text-eyoliz-black">lock / tune icon</span> in your browser address bar next to the URL.
                </div>
              </div>

              <div
                className={cn(
                  "flex items-start gap-2.5 border border-eyoliz-beige/80 bg-eyoliz-ivory/50 p-2.5 sm:gap-3 sm:p-3",
                  PRODUCT_JEWEL_SHAPE_SM,
                )}
              >
                <div className="flex size-5 shrink-0 items-center justify-center rounded-full bg-eyoliz-champagne font-mono text-[10px] font-bold text-eyoliz-gold-dark sm:size-6 sm:text-[11px]">
                  2
                </div>
                <div className="min-w-0 flex-1 pt-0.5 leading-snug">
                  Click <span className="font-semibold text-eyoliz-black">Cookies and site data</span> or <span className="font-semibold text-eyoliz-black">Site settings</span>.
                </div>
              </div>

              <div
                className={cn(
                  "flex items-start gap-2.5 border border-eyoliz-beige/80 bg-eyoliz-ivory/50 p-2.5 sm:gap-3 sm:p-3",
                  PRODUCT_JEWEL_SHAPE_SM,
                )}
              >
                <div className="flex size-5 shrink-0 items-center justify-center rounded-full bg-eyoliz-champagne font-mono text-[10px] font-bold text-eyoliz-gold-dark sm:size-6 sm:text-[11px]">
                  3
                </div>
                <div className="min-w-0 flex-1 pt-0.5 leading-snug">
                  Select <span className="font-semibold text-eyoliz-black">Manage on-device site data</span> and choose <span className="font-semibold text-eyoliz-black">&ldquo;Allow to save data&rdquo;</span>.
                </div>
              </div>

              <div
                className={cn(
                  "flex items-start gap-2.5 border border-eyoliz-beige/80 bg-eyoliz-ivory/50 p-2.5 sm:gap-3 sm:p-3",
                  PRODUCT_JEWEL_SHAPE_SM,
                )}
              >
                <div className="flex size-5 shrink-0 items-center justify-center rounded-full bg-eyoliz-champagne font-mono text-[10px] font-bold text-eyoliz-gold-dark sm:size-6 sm:text-[11px]">
                  4
                </div>
                <div className="min-w-0 flex-1 pt-0.5 leading-snug">
                  Return to this page and click the button below to reload and continue shopping.
                </div>
              </div>
            </div>
          </div>

          {/* Action button */}
          <div className="mt-5 flex flex-col gap-2.5 sm:mt-6 sm:gap-3">
            <Button
              type="button"
              disabled={checking}
              onClick={handleCheckAndContinue}
              className={cn(
                "h-10 w-full text-[11px] font-semibold tracking-wider text-eyoliz-white uppercase bg-eyoliz-black hover:bg-eyoliz-charcoal shadow-sm transition-all xs:text-xs sm:h-11 sm:text-[12px] md:h-12 md:text-[13px]",
                PRODUCT_JEWEL_SHAPE_MD,
              )}
            >
              {checking ? (
                <>
                  <NilmukhLoader size="xs" className="mr-2 text-white sm:size-4" />
                  Checking Permission…
                </>
              ) : (
                <>
                  <CheckCircle2 className="mr-2 size-3.5 sm:size-4" />
                  Check Permission &amp; Go Home
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
