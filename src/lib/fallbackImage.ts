import notFoundImage from "@/assets/notfound/not_found.webp";

export const FALLBACK_PRODUCT_IMAGE_SRC = notFoundImage.src;

export function isMissingImage(image: string | null | undefined): boolean {
  return image == null || String(image).trim() === "";
}

export function getFallbackImageSrc(): string {
  return FALLBACK_PRODUCT_IMAGE_SRC;
}
