import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo/constants";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/account",
          "/account/*",
          "/cart",
          "/checkout",
          "/search",
          "/track/",
          "/track/*",
          "/api/",
          "/storage-access",
          "/order-success/",
          "/order-success/*",
          "/*/full-img-view",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
