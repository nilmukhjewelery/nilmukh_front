"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { NilmukhChevronUpIcon as ChevronUp } from "@/components/shared/NilmukhIcons";
import {
  isProductDetailPath,
  usePdpFixedCartBarVisible,
} from "@/hooks/useProductDetailScrollChrome";
import { cn } from "@/lib/utils";

const SCROLL_THRESHOLD = 160;

export function FloatingScrollButton() {
  const pathname = usePathname() ?? "/";
  const [isScrolled, setIsScrolled] = useState(false);
  const isProductDetail = isProductDetailPath(pathname);
  const showFixedCartBar = usePdpFixedCartBarVisible();

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > SCROLL_THRESHOLD);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  if (pathname.startsWith("/checkout") || !isScrolled) {
    return null;
  }

  const isCartPage = pathname.startsWith("/cart");

  return (
    <div
      className={cn(
        "fixed right-4 z-[90] transition-[bottom] duration-300 ease-in-out sm:right-5",
        isCartPage
          ? "bottom-[calc(5.75rem+env(safe-area-inset-bottom,0px))] lg:bottom-6"
          : isProductDetail
            ? showFixedCartBar
              ? "bottom-[calc(6.25rem+env(safe-area-inset-bottom,0px))] lg:bottom-6"
              : "bottom-[calc(5.75rem+env(safe-area-inset-bottom,0px))] lg:bottom-6"
            : "bottom-[calc(5.75rem+env(safe-area-inset-bottom,0px))] lg:bottom-6",
      )}
    >
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Scroll to top"
        className="flex size-11 cursor-pointer items-center justify-center rounded-full border border-[#EFE9DF] bg-white text-[#161616] shadow-[0_6px_20px_rgba(17,17,17,0.14)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#161616] hover:bg-[#161616] hover:text-white sm:size-12"
      >
        <ChevronUp className="size-5 sm:size-5.5" strokeWidth={2} />
      </button>
    </div>
  );
}
