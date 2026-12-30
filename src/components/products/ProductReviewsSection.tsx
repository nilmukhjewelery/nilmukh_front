"use client";

import { useMemo, useState } from "react";
import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
import { BadgeCheck, Play } from "lucide-react";
import { HeadingHighlight } from "@/components/shared/HeadingHighlight";
import { ReviewStars } from "@/components/reviews/ReviewStars";
import { useGetProductReviews } from "@/hooks/useReview";
import { formatOrderDate } from "@/lib/formatCustomerOrder";
import { resolveFileUrl } from "@/lib/mapProduct";
import type { ProductReview, ProductReviewSummary, ReviewMedia } from "@/types/Review";
import {
  PRODUCT_JEWEL_SHAPE,
  PRODUCT_JEWEL_SHAPE_MD,
  PRODUCT_JEWEL_SHAPE_SM,
  PRODUCT_JEWEL_SHAPE_XS,
} from "@/components/products/productJewelShape";
import { cn } from "@/lib/utils";

type ProductReviewsSectionProps = {
  slug: string;
  className?: string;
};

const EMPTY_SUMMARY: ProductReviewSummary = {
  average: 0,
  count: 0,
  breakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
};

export function ProductReviewsSection({ slug, className }: ProductReviewsSectionProps) {
  const {
    data,
    isLoading,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useGetProductReviews(slug);
  const [activeMedia, setActiveMedia] = useState<ReviewMedia | null>(null);

  const summary = data?.pages[0]?.summary ?? EMPTY_SUMMARY;
  const reviews = useMemo(
    () => data?.pages.flatMap((page) => page.reviews) ?? [],
    [data],
  );
  const gallery = useMemo(
    () =>
      reviews.flatMap((review) => review.media).filter(Boolean).slice(0, 12),
    [reviews],
  );

  return (
    <section className={className}>
      <HeadingHighlight
        align="left"
        title="Ratings & Reviews"
        compactOnMobile
        className="mb-4 sm:mb-5"
      />

      {isLoading ? (
        <div className="flex items-center justify-center gap-2 py-10 text-sm text-eyoliz-black/45">
          <NilmukhLoader className="size-4 text-eyoliz-gold-dark"/>
          Loading reviews…
        </div>
      ) : summary.count === 0 ? (
        <div
          className={cn(
            "border border-eyoliz-beige/80 bg-eyoliz-white px-4 py-8 text-center",
            PRODUCT_JEWEL_SHAPE,
          )}
        >
          <p className="font-serif text-lg text-eyoliz-black">No reviews yet</p>
          <p className="mt-1 text-sm text-eyoliz-black/50">
            Customers who order this product can share photos, videos, and ratings from their order.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          <div
            className={cn(
              "border border-eyoliz-beige/80 bg-eyoliz-white p-4 sm:p-5",
              PRODUCT_JEWEL_SHAPE,
            )}
          >
            <div className="grid gap-5 sm:grid-cols-[160px_minmax(0,1fr)] sm:items-center">
              <div className="text-center sm:text-left">
                <p className="font-mono text-4xl text-eyoliz-black">
                  {summary.average.toFixed(1)}
                </p>
                <ReviewStars rating={summary.average} size="md" className="mt-1 justify-center sm:justify-start" />
                <p className="mt-1.5 text-xs text-eyoliz-black/50">
                  {summary.count} {summary.count === 1 ? "rating" : "ratings"}
                </p>
              </div>
              <div className="space-y-1.5">
                {([5, 4, 3, 2, 1] as const).map((star) => {
                  const count = summary.breakdown[star] || 0;
                  const percent = summary.count ? Math.round((count / summary.count) * 100) : 0;
                  return (
                    <div key={star} className="flex items-center gap-2 text-xs text-eyoliz-black/60">
                      <span className="w-6">{star}★</span>
                      <div className={cn("h-1.5 flex-1 overflow-hidden bg-eyoliz-beige/70", PRODUCT_JEWEL_SHAPE_XS)}>
                        <div
                          className="h-full bg-eyoliz-gold"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <span className="w-8 text-right">{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {gallery.length > 0 ? (
            <div>
              <h3 className="mb-3 font-serif text-base text-eyoliz-black">
                Customer photos & videos
              </h3>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {gallery.map((item, index) => (
                  <button
                    key={`${item.file}-${index}`}
                    type="button"
                    onClick={() => setActiveMedia(item)}
                    className={cn(
                      "relative size-20 shrink-0 overflow-hidden border border-eyoliz-beige/80 bg-eyoliz-cream",
                      PRODUCT_JEWEL_SHAPE_SM,
                    )}
                  >
                    {item.media_type === "video" ? (
                      <>
                        <video
                          src={resolveFileUrl(item.file)}
                          className="size-full object-cover"
                          muted
                        />
                        <Play className="absolute inset-0 m-auto size-5 text-white drop-shadow" />
                      </>
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={resolveFileUrl(item.file)}
                        alt=""
                        className="size-full object-cover"
                      />
                    )}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="space-y-3">
            {reviews.map((review) => (
              <ReviewCard
                key={review.id}
                review={review}
                onOpenMedia={setActiveMedia}
              />
            ))}
          </div>

          {hasNextPage ? (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => void fetchNextPage()}
                disabled={isFetchingNextPage}
                className={cn(
                  "inline-flex h-10 items-center gap-2 border border-eyoliz-beige bg-white px-4 text-[11px] font-semibold tracking-[0.12em] text-eyoliz-black uppercase hover:bg-eyoliz-champagne",
                  PRODUCT_JEWEL_SHAPE_MD,
                )}
              >
                {isFetchingNextPage ? (
                  <NilmukhLoader className="size-3.5"/>
                ) : null}
                Load more reviews
              </button>
            </div>
          ) : null}
        </div>
      )}

      {activeMedia ? (
        <button
          type="button"
          className="fixed inset-0 z-[220] flex items-center justify-center bg-black/80 p-4"
          onClick={() => setActiveMedia(null)}
        >
          {activeMedia.media_type === "video" ? (
            <video
              src={resolveFileUrl(activeMedia.file)}
              className="max-h-[85vh] max-w-full"
              controls
              autoPlay
              onClick={(event) => event.stopPropagation()}
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={resolveFileUrl(activeMedia.file)}
              alt=""
              className="max-h-[85vh] max-w-full object-contain"
            />
          )}
        </button>
      ) : null}
    </section>
  );
}

function ReviewCard({
  review,
  onOpenMedia,
}: {
  review: ProductReview;
  onOpenMedia: (media: ReviewMedia) => void;
}) {
  return (
    <article
      className={cn(
        "border border-eyoliz-beige/80 bg-eyoliz-white px-4 py-4",
        PRODUCT_JEWEL_SHAPE_MD,
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={cn(
            "inline-flex items-center gap-1 bg-emerald-600 px-1.5 py-0.5 text-[11px] font-semibold text-white",
            PRODUCT_JEWEL_SHAPE_XS,
          )}
        >
          {review.rating}★
        </span>
        {review.title ? (
          <h4 className="text-sm font-semibold text-eyoliz-black">{review.title}</h4>
        ) : null}
      </div>

      {review.comment ? (
        <p className="mt-2 text-sm leading-relaxed text-eyoliz-black/75">
          {review.comment}
        </p>
      ) : null}

      {review.media.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {review.media.map((item, index) => (
            <button
              key={`${item.file}-${index}`}
              type="button"
              onClick={() => onOpenMedia(item)}
              className={cn(
                "relative size-16 overflow-hidden border border-eyoliz-beige/80 bg-eyoliz-cream",
                PRODUCT_JEWEL_SHAPE_XS,
              )}
            >
              {item.media_type === "video" ? (
                <>
                  <video
                    src={resolveFileUrl(item.file)}
                    className="size-full object-cover"
                    muted
                  />
                  <Play className="absolute inset-0 m-auto size-4 text-white" />
                </>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={resolveFileUrl(item.file)}
                  alt=""
                  className="size-full object-cover"
                />
              )}
            </button>
          ))}
        </div>
      ) : null}

      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-eyoliz-black/45">
        <span className="font-medium text-eyoliz-black/70">{review.customer_name}</span>
        {review.certified_buyer ? (
          <span className="inline-flex items-center gap-1 text-emerald-700">
            <BadgeCheck className="size-3.5" />
            Certified Buyer
          </span>
        ) : null}
        <span>· {formatOrderDate(review.created_at)}</span>
      </div>
    </article>
  );
}
