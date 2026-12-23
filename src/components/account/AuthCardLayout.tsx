"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type AuthCardLayoutProps = {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
  /** Wider card for multi-column forms (e.g. login). */
  wide?: boolean;
};

export function AuthCardLayout({
  title,
  subtitle,
  children,
  footer,
  className,
  wide = false,
}: AuthCardLayoutProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden bg-white py-6 pb-10 lg:py-8 lg:pb-14",
        className,
      )}
    >

      <div
        className={cn(
          "relative mx-auto flex w-full flex-col px-4",
          wide ? "max-w-[720px]" : "max-w-[480px]",
        )}
      >
        <div className="overflow-hidden rounded-2xl border border-[#EFE9DF] bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-5 text-center">
            <p className="site-eyebrow">
              nilmukh Account
            </p>
            <h1 className="mt-1.5 font-serif text-2xl font-light text-[#161616] sm:text-3xl">
              {title}
            </h1>
            {subtitle ? (
              <p className="mt-1.5 text-xs text-[#6B655E] sm:text-sm">
                {subtitle}
              </p>
            ) : null}
          </div>

          {children}

          {footer ? (
            <div className="mt-2 border-t border-eyoliz-beige/60 pt-6 text-center text-sm text-eyoliz-black/55">
              {footer}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
