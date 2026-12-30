"use client";

import { useState } from "react";
import {
  NilmukhCheckIcon as Check,
} from "@/components/shared/NilmukhIcons";
import { Share2 } from "lucide-react";
import { cn } from "@/lib/utils";

type ShareProductButtonProps = {
  title: string;
  description?: string;
  className?: string;
};

export function ShareProductButton({
  title,
  description,
  className,
}: ShareProductButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const url = window.location.href;

    try {
      if (typeof navigator.share === "function") {
        await navigator.share({
          title,
          text: description || `Check out ${title}!`,
          url,
        });
        return;
      }

      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        return;
      }

      try {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      } catch {
        // Clipboard unavailable
      }
    }
  };

  return (
    <div className={cn("shrink-0", className)}>
      {/* Mobile share icon */}
      <button
        type="button"
        onClick={handleShare}
        aria-label={copied ? "Link copied" : "Share product"}
        className="flex size-10 items-center justify-center rounded-full border border-eyoliz-beige bg-eyoliz-white text-eyoliz-black transition hover:bg-eyoliz-champagne sm:hidden"
      >
        {copied ? (
          <Check className="size-5" strokeWidth={1.75} />
        ) : (
          <Share2 className="size-5" strokeWidth={1.5} />
        )}
      </button>

      {/* Tablet / desktop share button */}
      <button
        type="button"
        onClick={handleShare}
        aria-label={copied ? "Link copied" : "Share product"}
        className="hidden items-center justify-center gap-2 border border-eyoliz-beige bg-eyoliz-white px-4 py-3 text-sm font-medium text-eyoliz-black transition hover:bg-eyoliz-champagne sm:inline-flex"
      >
        {copied ? (
          <Check className="size-4" strokeWidth={1.75} />
        ) : (
          <Share2 className="size-4" strokeWidth={1.5} />
        )}
        {copied ? "Link Copied" : "Share"}
      </button>
    </div>
  );
}
