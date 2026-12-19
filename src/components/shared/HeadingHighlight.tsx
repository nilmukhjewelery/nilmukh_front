import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type HeadingHighlightProps = {
  eyebrow?: string;
  /** First part — black serif with teal underline accent */
  title: string;
  /** Last part — teal serif, same line */
  accent?: string;
  /** @deprecated Use `accent` */
  highlight?: string;
  description?: string;
  align?: "center" | "left";
  className?: string;
  as?: "h1" | "h2" | "h3";
  /** Kept for API compat */
  animated?: boolean;
  /** Smaller title, hide description on mobile */
  compactOnMobile?: boolean;
};

function MarkerHighlight({ children }: { children: ReactNode }) {
  return (
    <span className="relative inline-block px-0.5 pb-[0.18em]">
      <span className="relative z-10 text-eyoliz-black">{children}</span>
      <span
        aria-hidden="true"
        className="absolute right-[-0.04em] bottom-[0.08em] left-[-0.04em] z-0 h-[0.42em] rounded-sm bg-eyoliz-champagne/90"
      />
      <span
        aria-hidden="true"
        className="absolute right-[-0.02em] bottom-0 left-[-0.02em] z-0 h-[2.5px] rounded-full bg-eyoliz-gold-dark"
      />
    </span>
  );
}

type InlineTitleProps = {
  line1: string;
  line2?: string;
  Tag: ElementType;
  isCenter: boolean;
  compactOnMobile?: boolean;
};

function InlineTitle({
  line1,
  line2,
  Tag,
  isCenter,
  compactOnMobile = false,
}: InlineTitleProps) {
  return (
    <Tag
      className={cn(
        "font-serif tracking-tight text-balance",
        compactOnMobile
          ? "text-[1.35rem] leading-[1.15] sm:text-3xl sm:leading-[1.2] lg:text-[2.75rem]"
          : "text-3xl leading-[1.15] sm:text-4xl lg:text-[2.75rem]",
        isCenter ? "text-center" : "text-left",
      )}
    >
      <span
        className={cn(
          "inline-flex flex-wrap items-baseline",
          compactOnMobile ? "gap-x-1.5" : "gap-x-2",
          isCenter && "justify-center",
        )}
      >
        <MarkerHighlight>{line1}</MarkerHighlight>
        {line2 ? (
          <span className="text-eyoliz-gold-dark">{line2}</span>
        ) : null}
      </span>
    </Tag>
  );
}

export function HeadingHighlight({
  eyebrow,
  title,
  accent,
  highlight,
  description,
  align = "center",
  className,
  as: Tag = "h2",
  compactOnMobile = false,
}: HeadingHighlightProps) {
  const accentLine = accent ?? highlight;
  const isCenter = align === "center";

  return (
    <div
      className={cn(
        isCenter ? "text-center" : "text-left",
        compactOnMobile ? "px-0" : "px-1",
        className,
      )}
    >
      {eyebrow ? (
        <p
          className={cn(
            "inline-flex items-center gap-2 font-semibold text-eyoliz-gold-dark uppercase",
            compactOnMobile
              ? "mb-1.5 text-[9px] tracking-[0.18em] sm:mb-2.5 sm:text-[11px] sm:tracking-[0.22em]"
              : "mb-2.5 text-[11px] tracking-[0.22em]",
            isCenter && "justify-center",
          )}
        >
          <span
            aria-hidden="true"
            className="h-px w-4 bg-eyoliz-gold-dark/70 sm:w-5"
          />
          {eyebrow}
          <span
            aria-hidden="true"
            className="h-px w-4 bg-eyoliz-gold-dark/70 sm:w-5"
          />
        </p>
      ) : null}

      <InlineTitle
        line1={title}
        line2={accentLine}
        Tag={Tag}
        isCenter={isCenter}
        compactOnMobile={compactOnMobile}
      />

      {description ? (
        <p
          className={cn(
            "text-eyoliz-black/55",
            compactOnMobile
              ? "mt-1.5 hidden max-w-lg text-xs leading-relaxed sm:mt-2.5 sm:block sm:text-sm sm:leading-[1.75] md:text-[15px]"
              : "mt-2.5 max-w-lg text-sm leading-relaxed sm:text-[15px]",
            isCenter && "mx-auto",
          )}
        >
          {description}
        </p>
      ) : null}

      <div
        className={cn(
          "flex items-center gap-1.5",
          compactOnMobile ? "mt-2.5 sm:mt-4" : "mt-4",
          isCenter ? "justify-center" : "justify-start",
        )}
        aria-hidden="true"
      >
        <span className="h-[2px] w-6 rounded-full bg-eyoliz-gold-dark sm:w-8" />
        <span className="size-1 rounded-full bg-eyoliz-gold" />
        <span className="h-px w-8 bg-eyoliz-gold/35 sm:w-12" />
      </div>
    </div>
  );
}
