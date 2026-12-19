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
        <div className="overflow-hidden rounded-3xl border border-eyoliz-beige/80 bg-eyoliz-white p-5 shadow-[0_16px_48px_rgba(17,17,17,0.08)] sm:p-8">
          <div className="mb-2 text-center">
            <p className="text-[10px] font-medium tracking-[0.22em] text-eyoliz-gold-dark uppercase">
              nilmukh Account
            </p>
            {/* <h1 className="mt-2 font-mono text-2xl text-eyoliz-black sm:text-3xl">
              {title}
            </h1> */}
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
