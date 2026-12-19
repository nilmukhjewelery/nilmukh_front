import type { Metadata } from "next";
import { getCategoryConfig } from "@/data/categoryPages";
import type { ProductType } from "@/types/EcommerceProduct";
import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from "./seo/constants";

export function buildCategoryMetadata(productType: ProductType): Metadata {
  const config = getCategoryConfig(productType);
  if (!config) return { title: `Collection Not Found | ${SITE_NAME}` };

  const title = `${config.label} Jewellery Collection | ${SITE_NAME}`;
  const description =
    config.description ||
    `Explore premium handcrafted ${config.label.toLowerCase()} jewellery at ${SITE_NAME}. Timeless designs for wholesale and retail.`;
  const canonicalUrl = `${SITE_URL}/${productType}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      type: "website",
      locale: "en_IN",
      images: [
        {
          url: DEFAULT_OG_IMAGE,
          width: 1200,
          height: 630,
          alt: `${config.label} Jewellery - ${SITE_NAME}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [DEFAULT_OG_IMAGE],
    },
  };
}

export function buildSubcategoryMetadata(
  productType: ProductType,
  subcategory: string,
): Metadata {
  const config = getCategoryConfig(productType);
  if (!config) return { title: `Collection Not Found | ${SITE_NAME}` };

  const label =
    config.subcategories.find((item) => item.slug === subcategory)?.label ??
    subcategory;

  const title = `${label} — ${config.label} Jewellery | ${SITE_NAME}`;
  const description = `Shop exquisite ${label.toLowerCase()} from our ${config.label.toLowerCase()} jewellery collection. Handcrafted luxury by ${SITE_NAME}.`;
  const canonicalUrl = `${SITE_URL}/${productType}/${subcategory}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      type: "website",
      locale: "en_IN",
      images: [
        {
          url: DEFAULT_OG_IMAGE,
          width: 1200,
          height: 630,
          alt: `${label} - ${config.label} Jewellery - ${SITE_NAME}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [DEFAULT_OG_IMAGE],
    },
  };
}
