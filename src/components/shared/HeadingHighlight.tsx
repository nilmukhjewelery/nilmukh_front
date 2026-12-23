import type { ElementType } from "react";
import { cn } from "@/lib/utils";

export type HeadingHighlightProps = {
  eyebrow?: string;
  title: string;
  accent?: string;
  /** @deprecated Use `accent` */
  highlight?: string;
  description?: string;
  align?: "center" | "left";
  className?: string;
  as?: "h1" | "h2" | "h3";
  /** Kept for API compat */
  animated?: boolean;
  /** Smaller title on mobile */
  compactOnMobile?: boolean;
};

export function HeadingHighlight({
  title,
  accent,
  highlight,
  align = "center",
  className,
  as: Tag = "h2",
  compactOnMobile = false,
}: HeadingHighlightProps) {
  const accentLine = accent ?? highlight;
  const isCenter = align === "center";
  const HeadingTag = Tag as ElementType;

  return (
    <div
      className={cn(
        isCenter ? "text-center" : "text-left",
        className,
      )}
    >
      <HeadingTag
        className={cn(
          "font-sans font-semibold tracking-tight text-balance text-[#161616]",
          compactOnMobile
            ? "text-xl leading-tight sm:text-2xl lg:text-3xl"
            : "text-2xl leading-tight sm:text-3xl lg:text-[32px]",
        )}
      >
        {title}
        {accentLine ? ` ${accentLine}` : ""}
      </HeadingTag>
    </div>
  );
}
