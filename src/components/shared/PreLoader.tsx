"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import celestiaLogo from "@/assets/Logo/Logo.png";
import { cn } from "@/lib/utils";

const HIDE_DELAY_MS = 1100;

/** Dark-teal splash — logo mark + soft pulse ring, then fade out. */
export default function Preloader() {
  const [visible, setVisible] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setFadeOut(true), HIDE_DELAY_MS - 320);
    const hideTimer = setTimeout(() => setVisible(false), HIDE_DELAY_MS);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className={cn(
        "fixed inset-0 z-9999 flex items-center justify-center transition-opacity duration-300 ease-out",
        "bg-linear-to-b from-[#e6fffa] via-white to-white",
        fadeOut ? "pointer-events-none opacity-0" : "opacity-100",
      )}
      aria-busy="true"
      aria-live="polite"
      aria-label="Loading nilmukh"
    >
      <div className="relative flex flex-col items-center px-8">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 size-36 -translate-x-1/2 -translate-y-[58%] rounded-full border border-eyoliz-gold/25 sm:size-44"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 size-44 -translate-x-1/2 -translate-y-[58%] animate-pulse rounded-full border border-eyoliz-gold-dark/15 sm:size-52"
        />

        <div className="relative z-10 flex size-[5.5rem] items-center justify-center rounded-full bg-white shadow-[0_10px_36px_rgba(15,118,110,0.14)] ring-1 ring-eyoliz-gold/20 sm:size-[6.5rem]">
          <Image
            src={celestiaLogo}
            alt="nilmukh"
            width={180}
            height={120}
            sizes="(max-width: 640px) 96px, 112px"
            className="h-12 w-auto object-contain sm:h-14"
            priority
          />
        </div>

        <p className="relative z-10 mt-5 font-serif text-lg tracking-tight text-eyoliz-gold-dark sm:text-xl">
          Celestia
        </p>
        <p className="relative z-10 mt-1 text-[9px] font-semibold tracking-[0.38em] text-eyoliz-black/45 uppercase sm:text-[10px]">
          Jewels
        </p>

        <div
          aria-hidden="true"
          className="relative z-10 mt-5 h-[2px] w-16 overflow-hidden rounded-full bg-eyoliz-champagne sm:w-20"
        >
          <span className="absolute inset-y-0 left-0 w-1/2 animate-[celestia-loader_1.05s_ease-in-out_infinite] bg-linear-to-r from-transparent via-eyoliz-gold-dark to-transparent" />
        </div>
      </div>
    </div>
  );
}
