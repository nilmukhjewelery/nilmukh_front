"use client";

import { useEffect } from "react";
import {
  NilmukhHomeIcon as Home,
} from "@/components/shared/NilmukhIcons";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { PRODUCT_JEWEL_SHAPE_SM } from "@/components/products/productJewelShape";
import { cn } from "@/lib/utils";

type ErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorPage({ error, reset }: ErrorProps) {
  useEffect(() => {
    // Log the error to an error reporting service if configured
    console.error("Application error boundary triggered:", error);
  }, [error]);

  return (
    <div className="relative min-h-[70vh] overflow-hidden bg-eyoliz-ivory px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      {/* Background soft gold glow */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,rgba(140,104,48,0.12)_0%,transparent_65%)]" />

      <div className="relative mx-auto max-w-lg text-center">
        {/* Motif */}
        <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl border border-eyoliz-gold/40 bg-white p-3 shadow-[0_4px_16px_rgba(22,22,22,0.08)]">
          <AlertTriangle className="size-7 text-eyoliz-gold-dark" strokeWidth={1.5} />
        </div>

        <p className="font-mono text-xs font-semibold tracking-[0.2em] text-eyoliz-gold-dark uppercase sm:text-sm">
          Something Shone Off Course
        </p>

        <h1 className="mt-2 font-serif text-2xl font-normal tracking-tight text-eyoliz-black sm:text-3xl md:text-4xl">
          Temporarily Unavailable
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-eyoliz-black/65 sm:text-base">
          We encountered an unexpected moment while preparing this collection.
          Our artisans have been alerted. Please try refreshing or return to the salon.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
          <button
            type="button"
            onClick={() => reset()}
            className={cn(
              "inline-flex h-11 w-full items-center justify-center gap-2 bg-eyoliz-black px-7 text-xs font-semibold tracking-[0.14em] text-eyoliz-white uppercase shadow-[0_6px_18px_rgba(22,22,22,0.14)] transition-all hover:bg-eyoliz-gold-dark sm:w-auto",
              PRODUCT_JEWEL_SHAPE_SM,
            )}
          >
            <RotateCcw className="size-3.5" />
            <span>Try Again</span>
          </button>

          <Link
            prefetch={false}
            href="/"
            className={cn(
              "inline-flex h-11 w-full items-center justify-center gap-2 border border-eyoliz-gold/50 bg-white/70 px-6 text-xs font-semibold tracking-[0.14em] text-eyoliz-black uppercase transition-all hover:bg-eyoliz-champagne sm:w-auto",
              PRODUCT_JEWEL_SHAPE_SM,
            )}
          >
            <Home className="size-3.5 text-eyoliz-gold-dark" />
            <span>Return to Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
