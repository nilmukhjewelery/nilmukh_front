"use client";

import type { ReactNode } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";

export function FaqCategorySection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-eyoliz-beige/80 bg-eyoliz-white shadow-[0_8px_30px_rgba(17,17,17,0.05)]">
      <div className="border-b border-eyoliz-beige/70 bg-eyoliz-champagne/25 px-6 py-4 sm:px-8">
        <h2 className="font-serif text-xl text-eyoliz-black sm:text-2xl">{title}</h2>
      </div>
      <div className="px-2 py-1 sm:px-4">{children}</div>
    </section>
  );
}

export function FaqAccordionItem({
  value,
  question,
  children,
}: {
  value: string;
  question: string;
  children: ReactNode;
}) {
  return (
    <AccordionItem value={value} className="border-b border-eyoliz-beige/60 last:border-b-0">
      <AccordionTrigger
        className={cn(
          "gap-3 rounded-none px-4 py-4 text-left hover:no-underline sm:px-6",
          "data-[state=open]:text-eyoliz-gold-dark",
          "[&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-eyoliz-gold-dark",
        )}
      >
        <span className="font-medium text-eyoliz-black">{question}</span>
      </AccordionTrigger>
      <AccordionContent className="px-4 pb-5 sm:px-6 sm:pb-6">
        <div className="space-y-2 border-t border-eyoliz-beige/50 pt-4 text-sm leading-relaxed text-eyoliz-black/75 sm:text-[15px] sm:leading-7">
          {children}
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}
