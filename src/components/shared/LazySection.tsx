"use client";

import type { ReactNode } from "react";
import { useInView } from "@/hooks/useInView";
import { SectionSkeleton } from "@/components/shared/SectionSkeleton";
import { cn } from "@/lib/utils";

type LazySectionProps = {
  children: ReactNode;
  fallback?: ReactNode;
  className?: string;
  minHeight?: string;
  rootMargin?: string;
};

/** Mounts children when near viewport — use below hero sections, not on heroes. */
export function LazySection({
  children,
  fallback,
  className,
  minHeight = "min-h-[200px]",
  rootMargin = "280px 0px",
}: LazySectionProps) {
  const { ref, inView } = useInView({ rootMargin, triggerOnce: true });

  return (
    <div ref={ref} className={cn(className)}>
      {inView
        ? children
        : (fallback ?? <SectionSkeleton minHeight={minHeight} />)}
    </div>
  );
}
