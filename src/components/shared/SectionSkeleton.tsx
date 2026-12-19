import { cn } from "@/lib/utils";

type SectionSkeletonProps = {
  className?: string;
  minHeight?: string;
};

export function SectionSkeleton({
  className,
  minHeight = "min-h-[280px]",
}: SectionSkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "w-full animate-pulse rounded-2xl bg-eyoliz-beige/25",
        minHeight,
        className,
      )}
    />
  );
}
