import { cache } from "react";
import type { Metadata } from "next";
import { getEcommerceProductAPI } from "@/services/api/productAPI";
import { STORE_ID } from "@/lib/storeConfig";
import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from "./constants";
import type { EcommerceProductDetail } from "@/types/EcommerceProduct";

export const getCachedProductForSeo = cache(
  async (slug: string): Promise<EcommerceProductDetail | null> => {
    if (!STORE_ID || !slug) return null;
    try {
      return await getEcommerceProductAPI(slug, STORE_ID);
    } catch {
      return null;
    }
  },
);

export function buildProductDetailMetadata(
  slug: string,
  product: EcommerceProductDetail | null,
): Metadata {
  const canonicalUrl = `${SITE_URL}/products/${encodeURIComponent(slug)}`;

  if (!product) {
    const formatted = slug
      .replace(/[-_]/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
    const fallbackTitle = `${formatted} | ${SITE_NAME}`;
    /* const fallbackDesc = `Explore ${formatted} imitation jewellery at ${SITE_NAME}. Handcrafted luxury pieces.`; */
    const fallbackDesc = `Shop ${formatted} at ${SITE_NAME}. Skin-safe, anti-tarnish stainless steel imitation jewellery made for everyday wear.`;

    return {
      title: fallbackTitle,
      description: fallbackDesc,
      alternates: { canonical: canonicalUrl },
      openGraph: {
        title: fallbackTitle,
        description: fallbackDesc,
        url: canonicalUrl,
        siteName: SITE_NAME,
        type: "website",
        images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630 }],
      },
    };
  }

  const name = product.product_title || product.name || "Imitation Jewellery Piece";
  const title = product.seo_title || `${name} | ${SITE_NAME}`;
  const priceFormatted = product.price ? `₹${product.price.toLocaleString("en-IN")}` : "";
  const description =
    product.seo_description ||
    product.short_description ||
    /* `Shop ${name}${priceFormatted ? ` priced at ${priceFormatted}` : ""} at ${SITE_NAME}. Certified authentic craftsmanship and timeless imitation jewellery designs.`; */
    `Buy ${name}${priceFormatted ? ` for ${priceFormatted}` : ""} at ${SITE_NAME}. Skin-safe, anti-tarnish stainless steel jewellery with free India shipping above ₹1,000.`;

  const rawImage =
    Array.isArray(product.images) && product.images.length > 0
      ? (typeof product.images[0] === "string"
        ? product.images[0]
        : product.images[0]?.image) || DEFAULT_OG_IMAGE
      : DEFAULT_OG_IMAGE;

  const imageUrl = rawImage.startsWith("http")
    ? rawImage
    : `${SITE_URL}${rawImage.startsWith("/") ? "" : "/"}${rawImage}`;

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      type: "website",
      locale: "en_IN",
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}
