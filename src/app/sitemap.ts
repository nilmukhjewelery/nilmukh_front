import type { MetadataRoute } from "next";
import { CATEGORY_PAGES } from "@/data/categoryPages";
import { SITE_URL } from "@/lib/seo/constants";
import { STORE_ID } from "@/lib/storeConfig";
import { listEcommerceProductsAPI } from "@/services/api/productAPI";
import type { EcommerceProductListItem } from "@/types/EcommerceProduct";

export const revalidate = 86400; // Cache sitemap for 24 hours

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  // Core static e-commerce pages
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/shop`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/new-arrivals`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/faq`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/shipping-policy`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${SITE_URL}/refund-policy`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${SITE_URL}/privacy-policy`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  // Category and subcategory routes
  const categoryRoutes: MetadataRoute.Sitemap = [];
  for (const category of Object.values(CATEGORY_PAGES)) {
    categoryRoutes.push({
      url: `${SITE_URL}/${category.slug}`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.85,
    });

    for (const subcategory of category.subcategories) {
      categoryRoutes.push({
        url: `${SITE_URL}/${category.slug}/${subcategory.slug}`,
        lastModified: now,
        changeFrequency: "daily",
        priority: 0.8,
      });
    }
  }

  // Dynamic product routes with image sitemap extensions
  const productRoutes: MetadataRoute.Sitemap = [];
  if (STORE_ID) {
    try {
      const limit = 100;
      let offset = 0;
      let hasMore = true;
      const seenSlugs = new Set<string>();

      while (hasMore && offset < 2000) {
        const products: EcommerceProductListItem[] =
          await listEcommerceProductsAPI({
            store_id: STORE_ID,
            offset,
            limit,
          });

        if (!Array.isArray(products) || products.length === 0) {
          break;
        }

        for (const item of products) {
          if (item?.slug && !seenSlugs.has(item.slug)) {
            seenSlugs.add(item.slug);

            const imageUrls: string[] = [];
            if (Array.isArray(item.images)) {
              for (const imgRef of item.images) {
                const raw =
                  typeof imgRef === "string" ? imgRef : imgRef?.image;
                if (!raw) continue;
                const fullUrl = raw.startsWith("http")
                  ? raw
                  : `${SITE_URL}${raw.startsWith("/") ? "" : "/"}${raw}`;
                imageUrls.push(fullUrl);
                if (imageUrls.length >= 3) break;
              }
            }

            productRoutes.push({
              url: `${SITE_URL}/products/${encodeURIComponent(item.slug)}`,
              lastModified: now,
              changeFrequency: "weekly",
              priority: 0.75,
              images: imageUrls.length > 0 ? imageUrls : undefined,
            });
          }
        }

        if (products.length < limit) {
          hasMore = false;
        } else {
          offset += limit;
        }
      }
    } catch (err) {
      console.warn("Unable to fetch dynamic product sitemap entries:", err);
    }
  }

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
