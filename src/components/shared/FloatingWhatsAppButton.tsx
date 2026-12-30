"use client";

import { useState } from "react";
import {
  NilmukhCloseIcon as X,
} from "@/components/shared/NilmukhIcons";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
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
  text: "Hi Nilmukh, I would like to know more about your jewellery collection.",
});

export function FloatingWhatsAppButton() {
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  const isProductDetail = isProductDetailPath(pathname);
  const showFixedCartBar = usePdpFixedCartBarVisible();

  if (pathname.startsWith("/checkout")) {
    return null;
  }

  const isCartPage = pathname.startsWith("/cart");

  const bottomClass = isCartPage
    ? "bottom-[calc(9.5rem+env(safe-area-inset-bottom,0px))] lg:bottom-[5.25rem]"
    : isProductDetail
      ? showFixedCartBar
        ? "bottom-[calc(9.75rem+env(safe-area-inset-bottom,0px))] lg:bottom-[5.25rem]"
        : "bottom-[calc(9.5rem+env(safe-area-inset-bottom,0px))] lg:bottom-[5.25rem]"
      : "bottom-[calc(9.5rem+env(safe-area-inset-bottom,0px))] lg:bottom-[5.25rem]";

  return (
    <div
      className={cn(
        "fixed right-4 z-[95] flex flex-col items-end gap-3 transition-[bottom] duration-300 ease-in-out sm:right-5",
        bottomClass,
      )}
    >
      {/* WhatsApp Chat Popup Card */}
      {open ? (
        <div
          role="dialog"
          aria-label="WhatsApp Support"
          className="w-[min(calc(100vw-2rem),320px)] overflow-hidden rounded-2xl border border-black/10 bg-white shadow-[0_16px_48px_rgba(0,0,0,0.18)] animate-in fade-in slide-in-from-bottom-3 duration-200"
        >
          {/* Dark Green Header */}
          <div className="flex items-center justify-between bg-[#075E54] px-4 py-3 text-white">
            <div className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-full bg-white/15">
                <MessageCircle className="size-4.5" strokeWidth={2} />
              </span>
              <div>
                <p className="text-sm font-semibold leading-tight">
                  Nilmukh Fine Jewellery
                </p>
                <p className="mt-0.5 text-[11px] text-white/80">
                  Typically replies instantly
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close WhatsApp chat"
              className="flex size-7 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/15 hover:text-white"
            >
              <X className="size-4" />
            </button>
          </div>

          {/* Chat Body */}
          <div className="bg-[#ECE5DD] px-4 py-5">
            <div className="max-w-[88%] rounded-xl rounded-tl-xs bg-white p-3.5 text-xs leading-relaxed text-[#161616] shadow-xs sm:text-[13px]">
              Hi there! 👋 Need help with 18k gold-plated jewellery or bulk orders? Chat with us on WhatsApp.
            </div>
          </div>

          {/* Start Chat CTA */}
          <div className="bg-white p-3">
            <a
              href={WHATSAPP_HREF}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-full bg-[#25D366] text-xs font-semibold tracking-wide text-white shadow-sm transition-colors hover:bg-[#1ebe57]"
            >
              <WhatsAppIcon className="size-4" aria-hidden="true" />
              <span>Start Chat</span>
            </a>
          </div>
        </div>
      ) : null}

      {/* Floating Circular WhatsApp Trigger */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close WhatsApp chat" : `Chat on WhatsApp — ${STORE_PHONE_DISPLAY}`}
        title={`WhatsApp ${STORE_PHONE_DISPLAY}`}
        className="group relative flex size-12 items-center justify-center sm:size-13"
      >
        <span
          aria-hidden="true"
          className="absolute -inset-1.5 rounded-full bg-[#25D366]/20 transition-transform duration-300 group-hover:scale-110"
        />
        <span
          className={cn(
            "relative z-10 flex size-12 items-center justify-center rounded-full sm:size-13",
            "bg-[#25D366] text-white shadow-[0_6px_20px_rgba(37,211,102,0.45)]",
            "transition-transform duration-200 group-hover:scale-105 group-hover:bg-[#1ebe57]",
          )}
        >
          {open ? (
            <X className="size-5.5 sm:size-6" strokeWidth={2.25} />
          ) : (
            <WhatsAppIcon className="size-6 sm:size-7" aria-hidden="true" />
          )}
        </span>
      </button>
    </div>
  );
}
