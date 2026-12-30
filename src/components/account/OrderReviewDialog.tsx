"use client";

import Image from "next/image";
import {
  NilmukhVideoIcon as Video,
} from "@/components/shared/NilmukhIcons";
import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
import { useEffect, useMemo, useRef, useState } from "react";
import { ImagePlus, Play, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  PRODUCT_JEWEL_SHAPE_MD,
  PRODUCT_JEWEL_SHAPE_SM,
  PRODUCT_JEWEL_SHAPE_XS,
} from "@/components/products/productJewelShape";
import { RATING_LABELS, ReviewStars } from "@/components/reviews/ReviewStars";
import {
  getReviewErrorMessage,
  useGetOrderReviews,
  useUpsertOrderReviews,
} from "@/hooks/useReview";
import { getFallbackImageSrc } from "@/lib/fallbackImage";
import { resolveFileUrl } from "@/lib/mapProduct";
import { uploadReviewMediaAPI } from "@/services/api/reviewAPI";
import type { CustomerOrderItem } from "@/types/Order";
import type {
  OrderReviewProduct,
  ReviewDraft,
  ReviewMedia,
  ReviewMediaType,
} from "@/types/Review";
import { cn } from "@/lib/utils";

type OrderReviewDialogProps = {
  orderId: string;
  orderNumber?: string;
  items: CustomerOrderItem[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

type DraftMedia = ReviewMedia & {
  previewUrl: string;
  uploading?: boolean;
};

type ProductDraft = Omit<ReviewDraft, "media"> & {
  product_id: string;
  order_item_id?: string | null;
  media: DraftMedia[];
};

function emptyOrderDraft(): Omit<ReviewDraft, "media"> & { media: DraftMedia[] } {
  return {
    rating: 0,
    title: "",
    comment: "",
    media: [],
  };
}

const MAX_IMAGES = 6;
const MAX_VIDEOS = 2;

function uniqueProducts(items: CustomerOrderItem[]) {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (!item.product_id || seen.has(item.product_id)) return false;
    seen.add(item.product_id);
    return true;
  });
}

function emptyProductDraft(item: CustomerOrderItem | OrderReviewProduct): ProductDraft {
  return {
    product_id: item.product_id,
    order_item_id: item.id,
    rating: 0,
    title: "",
    comment: "",
    media: [],
  };
}

function mediaPreview(file: string) {
  return resolveFileUrl(file);
}

export function OrderReviewDialog({
  orderId,
  orderNumber,
  items,
  open,
  onOpenChange,
}: OrderReviewDialogProps) {
  const fallbackProducts = useMemo(() => uniqueProducts(items), [items]);
  const { data, isLoading } = useGetOrderReviews(orderId, open);
  const saveReviews = useUpsertOrderReviews(orderId);
  const products = data?.products?.length ? data.products : fallbackProducts;
  const [orderDraft, setOrderDraft] = useState(emptyOrderDraft);
  const [productDrafts, setProductDrafts] = useState<ProductDraft[]>([]);
  const hydratedRef = useRef(false);

  useEffect(() => {
    if (!open) {
      hydratedRef.current = false;
      setOrderDraft(emptyOrderDraft());
      setProductDrafts([]);
      return;
    }
    if (!data || hydratedRef.current) return;
    hydratedRef.current = true;

    const sourceProducts = data.products?.length ? data.products : fallbackProducts;
    setProductDrafts(
      sourceProducts.map((item) => {
        const existing = data.product_reviews?.find(
          (review) => review.product_id === item.product_id,
        );
        if (!existing) return emptyProductDraft(item);
        return {
          product_id: item.product_id,
          order_item_id: existing.order_item_id || item.id,
          rating: existing.rating,
          title: existing.title || "",
          comment: existing.comment || "",
          media: (existing.media || []).map((media) => ({
            ...media,
            previewUrl: mediaPreview(media.file),
          })),
        };
      }),
    );

    if (data.order_review) {
      setOrderDraft({
        rating: data.order_review.rating,
        title: data.order_review.title || "",
        comment: data.order_review.comment || "",
        media: (data.order_review.media || []).map((media) => ({
          ...media,
          previewUrl: mediaPreview(media.file),
        })),
      });
    } else {
      setOrderDraft(emptyOrderDraft());
    }
  }, [open, data, fallbackProducts]);

  const isUploading =
    orderDraft.media.some((item) => item.uploading) ||
    productDrafts.some((draft) => draft.media.some((item) => item.uploading));

  const canSubmit =
    !isUploading &&
    (orderDraft.rating > 0 || productDrafts.some((draft) => draft.rating > 0));

  const handleSave = async () => {
    if (!canSubmit || saveReviews.isPending) return;

    try {
      await saveReviews.mutateAsync({
        order_review:
          orderDraft.rating > 0
            ? {
                rating: orderDraft.rating,
                title: orderDraft.title.trim(),
                comment: orderDraft.comment.trim(),
                media: orderDraft.media
                  .filter((media) => media.file)
                  .map(({ file, media_type }) => ({ file, media_type })),
              }
            : undefined,
        product_reviews: productDrafts
          .filter((draft) => draft.rating > 0)
          .map((draft) => ({
            product_id: draft.product_id,
            order_item_id: draft.order_item_id,
            rating: draft.rating,
            title: draft.title.trim(),
            comment: draft.comment.trim(),
            media: draft.media
              .filter((media) => media.file)
              .map(({ file, media_type }) => ({ file, media_type })),
          })),
      });
      toast.message("Thank you for your review");
      onOpenChange(false);
    } catch (error) {
      toast.error(getReviewErrorMessage(error, "Unable to save your review."));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "flex max-h-[min(92vh,820px)] w-[calc(100%-1.25rem)] flex-col gap-0 overflow-hidden border-eyoliz-beige/80 bg-eyoliz-ivory p-0 sm:max-w-2xl",
          PRODUCT_JEWEL_SHAPE_MD,
        )}
      >
        <DialogHeader className="border-b border-eyoliz-beige/70 bg-eyoliz-cream/60 px-4 py-3 sm:px-5">
          <DialogTitle className="font-serif text-lg text-eyoliz-black">
            Rate & Review
          </DialogTitle>
          <DialogDescription className="text-[13px] text-eyoliz-black/55">
            {orderNumber ? `Order #${orderNumber}` : "Share how your order was."}
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5">
          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-16 text-sm text-eyoliz-black/45">
              <NilmukhLoader className="size-4 text-eyoliz-gold-dark"/>
              Loading review…
            </div>
          ) : (
            <div className="space-y-5">
              <ReviewBlock
                heading="Overall order experience"
                draft={orderDraft}
                onChange={(patch) =>
                  setOrderDraft((current) => ({ ...current, ...patch }))
                }
              />

              <div>
                <h3 className="mb-3 font-serif text-base text-eyoliz-black">
                  Rate products
                </h3>
                <div className="space-y-3">
                  {products.map((item) => {
                    const draft =
                      productDrafts.find(
                        (entry) => entry.product_id === item.product_id,
                      ) ?? emptyProductDraft(item);
                    return (
                      <div
                        key={item.product_id}
                        className={cn(
                          "border border-eyoliz-beige/80 bg-white p-3 sm:p-4",
                          PRODUCT_JEWEL_SHAPE_MD,
                        )}
                      >
                        <div className="mb-3 flex gap-3">
                          <div
                            className={cn(
                              "relative size-14 shrink-0 overflow-hidden border border-eyoliz-beige/80 bg-eyoliz-cream",
                              PRODUCT_JEWEL_SHAPE_SM,
                            )}
                          >
                            <Image
                              src={
                                item.product_image
                                  ? resolveFileUrl(item.product_image)
                                  : getFallbackImageSrc()
                              }
                              alt={item.product_name}
                              fill
                              sizes="56px"
                              className="object-cover"
                            />
                          </div>
                          <p className="line-clamp-2 pt-1 text-sm font-medium text-eyoliz-black">
                            {item.product_name}
                          </p>
                        </div>
                        <ReviewBlock
                          draft={draft}
                          compact
                          onChange={(patch) => {
                            setProductDrafts((current) => {
                              const exists = current.some(
                                (entry) => entry.product_id === item.product_id,
                              );
                              if (!exists) {
                                return [
                                  ...current,
                                  { ...emptyProductDraft(item), ...patch },
                                ];
                              }
                              return current.map((entry) =>
                                entry.product_id === item.product_id
                                  ? { ...entry, ...patch }
                                  : entry,
                              );
                            });
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="mx-0 mb-0 rounded-none border-eyoliz-beige/70 bg-eyoliz-cream/40 px-4 py-3 sm:px-5">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className={cn(
              "h-10 border-eyoliz-beige bg-white text-eyoliz-black hover:bg-eyoliz-champagne",
              PRODUCT_JEWEL_SHAPE_SM,
            )}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={() => void handleSave()}
            disabled={!canSubmit || saveReviews.isPending || isLoading || isUploading}
            className={cn(
              "h-10 bg-eyoliz-black text-white uppercase tracking-[0.12em] hover:bg-eyoliz-gold-dark",
              PRODUCT_JEWEL_SHAPE_SM,
            )}
          >
            {saveReviews.isPending ? (
              <NilmukhLoader className="size-4"/>
            ) : data?.has_review ? (
              "Update review"
            ) : (
              "Submit review"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ReviewBlock({
  heading,
  draft,
  compact = false,
  onChange,
}: {
  heading?: string;
  draft: ReviewDraft & { media: DraftMedia[] };
  compact?: boolean;
  onChange: (patch: Partial<ReviewDraft & { media: DraftMedia[] }>) => void;
}) {
  return (
    <div className="space-y-3">
      {heading ? (
        <div>
          <h3 className="font-serif text-base text-eyoliz-black">{heading}</h3>
          <p className="mt-0.5 text-xs text-eyoliz-black/45">
            Tap a star to rate
          </p>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <ReviewStars
          rating={draft.rating}
          size="lg"
          interactive
          onChange={(rating) => onChange({ rating })}
        />
        {draft.rating > 0 ? (
          <span className="text-sm font-medium text-eyoliz-gold-dark">
            {RATING_LABELS[draft.rating]}
          </span>
        ) : null}
      </div>

      {draft.rating > 0 ? (
        <>
          <Input
            value={draft.title}
            onChange={(event) => onChange({ title: event.target.value })}
            placeholder="Title (optional)"
            maxLength={200}
            className="bg-white"
          />
          <textarea
            value={draft.comment}
            onChange={(event) => onChange({ comment: event.target.value })}
            placeholder={
              compact
                ? "Write a review for this product"
                : "How was delivery, packing, and overall experience?"
            }
            maxLength={2000}
            rows={compact ? 3 : 4}
            className={cn(
              "w-full resize-y border border-[#E5E0D8] bg-white px-3.5 py-2.5 text-sm text-eyoliz-black outline-none placeholder:text-neutral-400 focus-visible:border-[#161616] focus-visible:ring-2 focus-visible:ring-[#8C6830]/20",
              PRODUCT_JEWEL_SHAPE_SM,
            )}
          />
          <MediaPicker
            media={draft.media}
            onChange={(media) => onChange({ media })}
          />
        </>
      ) : null}
    </div>
  );
}

function MediaPicker({
  media,
  onChange,
}: {
  media: DraftMedia[];
  onChange: (media: DraftMedia[]) => void;
}) {
  const mediaRef = useRef(media);
  mediaRef.current = media;

  const patchMedia = (updater: (current: DraftMedia[]) => DraftMedia[]) => {
    const next = updater(mediaRef.current);
    mediaRef.current = next;
    onChange(next);
  };

  const imageCount = media.filter((item) => item.media_type === "image").length;
  const videoCount = media.filter((item) => item.media_type === "video").length;

  const addFiles = async (files: FileList | null) => {
    if (!files?.length) return;

    for (const file of Array.from(files)) {
      const isVideo = file.type.startsWith("video/");
      const mediaType: ReviewMediaType = isVideo ? "video" : "image";
      const current = mediaRef.current;
      const currentImages = current.filter((item) => item.media_type === "image").length;
      const currentVideos = current.filter((item) => item.media_type === "video").length;

      if (mediaType === "image" && currentImages >= MAX_IMAGES) {
        toast.error(`You can add up to ${MAX_IMAGES} photos.`);
        return;
      }
      if (mediaType === "video" && currentVideos >= MAX_VIDEOS) {
        toast.error(`You can add up to ${MAX_VIDEOS} videos.`);
        return;
      }
      if (mediaType === "image" && file.size > 8 * 1024 * 1024) {
        toast.error("Each photo must be under 8 MB.");
        return;
      }
      if (mediaType === "video" && file.size > 50 * 1024 * 1024) {
        toast.error("Each video must be under 50 MB.");
        return;
      }

      const localId =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${file.name}-${file.size}-${Date.now()}`;
      const previewUrl = URL.createObjectURL(file);
      patchMedia((currentMedia) => [
        ...currentMedia,
        {
          id: localId,
          file: "",
          media_type: mediaType,
          previewUrl,
          uploading: true,
        },
      ]);

      try {
        const uploaded = await uploadReviewMediaAPI(file);
        patchMedia((currentMedia) =>
          currentMedia.map((item) =>
            item.id === localId
              ? {
                  ...item,
                  file: uploaded.file,
                  media_type: uploaded.media_type || mediaType,
                  uploading: false,
                }
              : item,
          ),
        );
      } catch (error) {
        patchMedia((currentMedia) =>
          currentMedia.filter((item) => item.id !== localId),
        );
        URL.revokeObjectURL(previewUrl);
        toast.error(getReviewErrorMessage(error, "Unable to upload file."));
      }
    }
  };

  return (
    <div>
      <p className="mb-2 text-[11px] font-medium tracking-[0.12em] text-eyoliz-mauve uppercase">
        Photos & videos
      </p>
      <div className="flex flex-wrap gap-2">
        {media.map((item, index) => (
          <div
            key={`${item.file || item.previewUrl}-${index}`}
            className={cn(
              "relative size-16 overflow-hidden border border-eyoliz-beige/80 bg-eyoliz-cream",
              PRODUCT_JEWEL_SHAPE_XS,
            )}
          >
            {item.media_type === "video" ? (
              <video
                src={item.previewUrl}
                className="size-full object-cover"
                muted
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={item.previewUrl}
                alt=""
                className="size-full object-cover"
              />
            )}
            {item.uploading ? (
              <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                <NilmukhLoader className="size-4 text-white"/>
              </div>
            ) : null}
            {item.media_type === "video" && !item.uploading ? (
              <Play className="absolute bottom-1 left-1 size-3 text-white" />
            ) : null}
            <button
              type="button"
              aria-label="Remove"
              onClick={() => onChange(media.filter((_, i) => i !== index))}
              className="absolute top-1 right-1 flex size-5 items-center justify-center rounded-full bg-black/70 text-white"
            >
              <Trash2 className="size-3" />
            </button>
          </div>
        ))}

        {imageCount < MAX_IMAGES || videoCount < MAX_VIDEOS ? (
          <label
            className={cn(
              "flex size-16 cursor-pointer flex-col items-center justify-center gap-0.5 border border-dashed border-eyoliz-gold/50 bg-white text-eyoliz-gold-dark",
              PRODUCT_JEWEL_SHAPE_XS,
            )}
          >
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime"
              multiple
              className="hidden"
              onChange={(event) => {
                void addFiles(event.target.files);
                event.currentTarget.value = "";
              }}
            />
            <ImagePlus className="size-4" />
            <Video className="size-3.5" />
          </label>
        ) : null}
      </div>
    </div>
  );
}
