export type ReviewMediaType = "image" | "video";

export type ReviewMedia = {
  id?: string;
  file: string;
  media_type: ReviewMediaType;
};

export type ProductReview = {
  id: string;
  order_id: string;
  product_id: string | null;
  order_item_id?: string | null;
  rating: number;
  title: string;
  comment: string;
  customer_name: string;
  certified_buyer: boolean;
  created_at: string;
  updated_at?: string;
  media: ReviewMedia[];
};

export type ReviewRatingBreakdown = {
  5: number;
  4: number;
  3: number;
  2: number;
  1: number;
};

export type ProductReviewSummary = {
  average: number;
  count: number;
  breakdown: ReviewRatingBreakdown;
};

export type ProductReviewsResponse = {
  product_id: string;
  summary: ProductReviewSummary;
  reviews: ProductReview[];
  offset: number;
  limit: number;
  has_more: boolean;
};

export type OrderReviewProduct = {
  id: string;
  product_id: string;
  product_name: string;
  product_slug?: string | null;
  product_image?: string | null;
};

export type OrderReviewsResponse = {
  can_review: boolean;
  has_review: boolean;
  order_review: ProductReview | null;
  product_reviews: ProductReview[];
  products?: OrderReviewProduct[];
  message?: string;
};

export type ReviewDraft = {
  rating: number;
  title: string;
  comment: string;
  media: ReviewMedia[];
};

export type UpsertOrderReviewsPayload = {
  order_review?: ReviewDraft;
  product_reviews: Array<
    ReviewDraft & {
      product_id: string;
      order_item_id?: string | null;
    }
  >;
};

export type ReviewMediaUploadResponse = {
  file: string;
  url?: string;
  media_type: ReviewMediaType;
  original_name?: string;
};
