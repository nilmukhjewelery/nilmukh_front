import type { StaticImageData } from "next/image";
import { getFallbackImageSrc, isMissingImage } from "@/lib/fallbackImage";

export type ProductImageSource = string | StaticImageData;

/**
 * Resolves a product image into a valid URL string.
 * All product images are hosted on Amazon AWS S3.
 */
export function resolveProductImageSrc(
  image?: ProductImageSource | null,
): string {
  if (!image) return getFallbackImageSrc();
  if (typeof image === "string") {
    return isMissingImage(image) ? getFallbackImageSrc() : image;
  }
  return image.src || getFallbackImageSrc();
}

/**
 * Returns the primary image from an array of product images.
 */
export function getProductPrimaryImage(
  images?: ProductImageSource[] | null,
  fallback = getFallbackImageSrc(),
): string {
  if (!Array.isArray(images) || images.length === 0) return fallback;
  for (const image of images) {
    const src = resolveProductImageSrc(image);
    if (!isMissingImage(src)) return src;
  }
  return fallback;
}
