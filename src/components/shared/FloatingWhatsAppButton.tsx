"use client";

import { usePathname } from "next/navigation";
import { WhatsAppIcon } from "@/components/shared/SocialIcons";
import {
  isProductDetailPath,
  usePdpFixedCartBarVisible,
} from "@/hooks/useProductDetailScrollChrome";
import {
  STORE_PHONE_DISPLAY,
  buildWhatsAppSendUrl,
} from "@/lib/storeContact";
import { cn } from "@/lib/utils";

const WHATSAPP_HREF = buildWhatsAppSendUrl({
  text: "Hi nilmukh, I have a query.",
});

export function FloatingWhatsAppButton() {
  const pathname = usePathname();
  const isProductDetail = isProductDetailPath(pathname ?? "/");
  const showFixedCartBar = usePdpFixedCartBarVisible();

  if (pathname.startsWith("/checkout")) {
    return null;
  }

  const isCartPage = pathname.startsWith("/cart");

  return (
    <a
      href={WHATSAPP_HREF}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Chat on WhatsApp — ${STORE_PHONE_DISPLAY}`}
      title={`WhatsApp ${STORE_PHONE_DISPLAY}`}
      className={cn(
        "fixed right-4 z-90 transition-[bottom] duration-300 ease-in-out sm:right-5",
        "group flex size-14 items-center justify-center",
        isCartPage
          ? "bottom-[calc(9.25rem+env(safe-area-inset-bottom,0px))] lg:bottom-[4.75rem]"
          : isProductDetail
            ? showFixedCartBar
              ? "bottom-[calc(8.25rem+env(safe-area-inset-bottom,0px))] lg:bottom-[4.75rem]"
              : "bottom-[calc(5.25rem+env(safe-area-inset-bottom,0px))] lg:bottom-[4.75rem]"
            : "bottom-[calc(8.25rem+env(safe-area-inset-bottom,0px))] lg:bottom-[4.75rem]",
      )}
    >
      <span
        className={cn(
          "relative z-10 flex size-12 items-center justify-center rounded-full sm:size-14",
          "bg-[#25D366] text-white shadow-[0_6px_20px_rgba(37,211,102,0.45)]",
          "transition-transform duration-300 group-hover:scale-105 group-hover:bg-[#1ebe57]",
          "group-hover:shadow-[0_8px_28px_rgba(37,211,102,0.55)]",
        )}
      >
        <WhatsAppIcon className="size-6 sm:size-7" aria-hidden="true" />
      </span>
    </a>
  );
}
