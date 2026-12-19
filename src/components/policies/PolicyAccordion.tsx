"use client";

import type { ReactNode } from "react";
import { AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { cn } from "@/lib/utils";

export function PolicyAccordionItem({
  value,
  number,
  title,
  children,
}: {
  value: string;
  number: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <AccordionItem
      value={value}
      className="border-b border-eyoliz-beige/70 last:border-b-0"
    >
      <AccordionTrigger
        className={cn(
          "gap-4 rounded-none px-6 py-4 hover:no-underline sm:px-8",
          "data-[state=open]:bg-eyoliz-champagne/30",
          "[&>svg]:size-5 [&>svg]:text-eyoliz-gold-dark",
        )}
      >
        <div className="flex items-center gap-4 text-left">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-eyoliz-gold/30 bg-eyoliz-champagne/60 font-serif text-base text-eyoliz-gold-dark">
            {number}
          </span>
          <span className="font-serif text-lg text-eyoliz-black sm:text-xl">
            {title}
          </span>
        </div>
      </AccordionTrigger>
      <AccordionContent className="px-6 pb-6 sm:px-8 sm:pb-8">
        <div className="space-y-3 border-t border-eyoliz-beige/60 pt-5 text-sm leading-relaxed text-eyoliz-black/75 sm:text-[15px] sm:leading-7">
          {children}
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}

export function PolicyContactCard({ children }: { children: ReactNode }) {
  return (
    <div className="space-y-2 rounded-xl border border-eyoliz-beige/80 bg-eyoliz-ivory/60 p-5">
      {children}
    </div>
  );
}

export const policyAccordionClassName =
  "w-full overflow-hidden rounded-2xl border border-eyoliz-beige/80 bg-eyoliz-white shadow-[0_8px_30px_rgba(17,17,17,0.05)]";
