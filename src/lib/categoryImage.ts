import type { EcommerceProductCategory } from "@/types/ProductCategory";
import { getFallbackImageSrc, isMissingImage } from "@/lib/fallbackImage";
import { resolveFileUrl } from "@/lib/mapProduct";

export function getCategoryPrimaryImage(
  category: Pick<EcommerceProductCategory, "images">,
): string {
  const images = category.images ?? [];
  const primary =
    images.find((img) => img.is_primary && !isMissingImage(img.image))
    ?? images.find((img) => !isMissingImage(img.image));

  if (!primary) return getFallbackImageSrc();
  return resolveFileUrl(primary.image);
}
