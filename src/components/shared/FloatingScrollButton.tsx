"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronUp } from "lucide-react";
import faviconLogo from "@/assets/Logo/Logo.png";
import { PRODUCT_JEWEL_SHAPE_SM } from "@/components/products/productJewelShape";
import {
  isProductDetailPath,
  usePdpFixedCartBarVisible,
} from "@/hooks/useProductDetailScrollChrome";
import { cn } from "@/lib/utils";

const SCROLL_THRESHOLD = 100;

const outerClassName = cn(
  "group flex size-11 p-px drop-shadow-[0_4px_20px_rgba(17,17,17,0.14)] transition-all duration-300 sm:size-12",
  "bg-eyoliz-gold/70 hover:bg-eyoliz-gold-dark hover:drop-shadow-[0_6px_24px_rgba(15,118,110,0.4)]",
  PRODUCT_JEWEL_SHAPE_SM,
);

const innerClassName = cn(
  "flex size-full items-center justify-center bg-eyoliz-white transition-colors duration-300 group-hover:bg-eyoliz-champagne/50",
  PRODUCT_JEWEL_SHAPE_SM,
);

export function FloatingScrollButton() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const isProductDetail = isProductDetailPath(pathname ?? "/");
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

  if (pathname.startsWith("/checkout")) {
    return null;
  }

  const isCartPage = pathname.startsWith("/cart");

  return (
    <div
      className={cn(
        "fixed right-4 z-90 transition-[bottom] duration-300 ease-in-out sm:right-5",
        isCartPage
          ? "bottom-[calc(5.75rem+env(safe-area-inset-bottom,0px))] lg:bottom-6"
          : isProductDetail
            ? showFixedCartBar
              ? "bottom-[calc(6.25rem+env(safe-area-inset-bottom,0px))] lg:bottom-6"
              : "bottom-[calc(1.25rem+env(safe-area-inset-bottom,0px))] lg:bottom-6"
            : "bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] lg:bottom-6",
      )}
    >
      {isScrolled ? (
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Scroll to top"
          className={cn(outerClassName, "cursor-pointer")}
        >
          <span className={innerClassName}>
            <ChevronUp
              className="size-5 text-eyoliz-black sm:size-6"
              strokeWidth={1.75}
            />
          </span>
        </button>
      ) : (
        <Link
          prefetch={false} href="/" aria-label="Go to home" className={outerClassName}>
          <span className={innerClassName}>
            <Image
              src={faviconLogo}
              alt="nilmukh"
              width={36}
              height={36}
              className="size-7 object-contain sm:size-8"
            />
          </span>
        </Link>
      )}
    </div>
  );
}
