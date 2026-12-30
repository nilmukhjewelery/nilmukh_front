"use client";

import { NilmukhStarIcon as Star } from "@/components/shared/NilmukhIcons";
import { cn } from "@/lib/utils";

const SIZE_CLASS = {
  sm: "size-3.5",
  md: "size-4",
  lg: "size-7",
};

type ReviewStarsProps = {
  rating: number;
  size?: keyof typeof SIZE_CLASS;
  interactive?: boolean;
  onChange?: (rating: number) => void;
  className?: string;
};

export function ReviewStars({
  rating,
  size = "md",
  interactive = false,
  onChange,
  className,
}: ReviewStarsProps) {
  return (
    <div className={cn("flex items-center gap-0.5", className)}>
      {Array.from({ length: 5 }).map((_, index) => {
        const value = index + 1;
        const filled = value <= Math.round(rating);
        const star = (
          <Star
            className={cn(
              SIZE_CLASS[size],
              filled
                ? "fill-eyoliz-gold text-eyoliz-gold"
                : "fill-eyoliz-beige text-eyoliz-beige",
            )}
            strokeWidth={0}
          />
        );

        if (!interactive) {
          return <span key={value}>{star}</span>;
        }

        return (
          <button
            key={value}
            type="button"
            aria-label={`${value} star${value === 1 ? "" : "s"}`}
            onClick={() => onChange?.(value)}
            className="rounded-sm p-0.5 transition-transform hover:scale-110"
          >
            {star}
          </button>
        );
      })}
    </div>
  );
}

export const RATING_LABELS: Record<number, string> = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very good",
  5: "Excellent",
};
