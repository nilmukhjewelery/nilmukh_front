import { cn } from "@/lib/utils";

type NilmukhLoaderSize = "xs" | "sm" | "md" | "lg";

const SIZE_CLASSES: Record<NilmukhLoaderSize, string> = {
  xs: "size-3.5",
  sm: "size-4",
  md: "size-6",
  lg: "size-8",
};

type NilmukhLoaderProps = {
  size?: NilmukhLoaderSize;
  className?: string;
  label?: string;
};

/**
 * Custom Nilmukh jewelry-inspired loader:
 * delicate rotating champagne-gold arc cradling a faceted diamond center.
 */
export function NilmukhLoader({
  size = "md",
  className,
  label = "Loading",
}: NilmukhLoaderProps) {
  return (
    <span
      role="status"
      aria-label={label}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center text-[#8C6830]",
        SIZE_CLASSES[size],
        className,
      )}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="size-full animate-spin"
        style={{ animationDuration: "1.05s" }}
        aria-hidden="true"
      >
        <circle
          cx="12"
          cy="12"
          r="9.25"
          stroke="currentColor"
          strokeOpacity="0.18"
          strokeWidth="1.75"
        />
        <path
          d="M12 2.75a9.25 9.25 0 0 1 8.85 6.55"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="pointer-events-none absolute size-[38%] animate-pulse"
        aria-hidden="true"
      >
        <path d="M12 4.5 18.5 12 12 19.5 5.5 12 12 4.5Z" />
      </svg>
    </span>
  );
}
