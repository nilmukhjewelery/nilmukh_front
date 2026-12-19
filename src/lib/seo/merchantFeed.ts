import { SITE_NAME, SITE_URL } from "./constants";
import { STORE_ID } from "@/lib/storeConfig";
import { listEcommerceProductsAPI } from "@/services/api/productAPI";
import type { EcommerceProductListItem } from "@/types/EcommerceProduct";

const XML_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
};

function escapeXml(str: string): string {
  return str.replace(/[&<>"']/g, (char) => XML_MAP[char] || char);
}

function toImageUrl(raw?: string | null): string | null {
  if (!raw) return null;
  return raw.startsWith("http") ? raw : `${SITE_URL}/${raw.replace(/^\//, "")}`;
}

export async function generateGoogleMerchantXml(): Promise<string> {
  const products: EcommerceProductListItem[] = [];

  if (STORE_ID) {
    try {
      const limit = 100;
      let offset = 0;
      let hasMore = true;
      const seenSlugs = new Set<string>();

      while (hasMore && offset < 5000) {
        const batch = await listEcommerceProductsAPI({
          store_id: STORE_ID,
          offset,
          limit,
        });

        if (!Array.isArray(batch) || batch.length === 0) {
          break;
        }

        for (const item of batch) {
          if (item?.slug && !seenSlugs.has(item.slug)) {
            seenSlugs.add(item.slug);
            products.push(item);
          }
        }

        if (batch.length < limit) {
          hasMore = false;
        } else {
          offset += limit;
        }
      }
    } catch (err) {
      console.error("Error fetching products for Google Merchant Feed:", err);
    }
  }

  const itemsXml = products
    .map((product) => {
      const id = product.id || product.slug;
      const title = (product.name || "Fine Jewellery Piece").trim();
      const description = `Shop authentic ${title} at nilmukh. Handcrafted luxury jewellery with certified hallmark craftsmanship and insured doorstep delivery across India.`;
      const link = `${SITE_URL}/products/${encodeURIComponent(product.slug)}`;

      const imageUrls: string[] = Array.isArray(product.images)
        ? product.images
          .map((img) => toImageUrl(typeof img === "string" ? img : img?.image))
          .filter((url): url is string => Boolean(url))
        : [];

      const primaryImage = imageUrls[0] || `${SITE_URL}/logo.png`;
      const additionalImages = imageUrls.slice(1, 10);

      const price = Number(product.price) || 0;
      const priceFormatted = `${price.toFixed(2)} INR`;

      const additionalImageTags = additionalImages
        .map((img) => `      <g:additional_image_link>${escapeXml(img)}</g:additional_image_link>`)
        .join("\n");

      return `    <item>
      <g:id>${escapeXml(id)}</g:id>
      <g:title><![CDATA[${title}]]></g:title>
      <g:description><![CDATA[${description}]]></g:description>
      <g:link>${escapeXml(link)}</g:link>
      <g:image_link>${escapeXml(primaryImage)}</g:image_link>
${additionalImageTags ? `${additionalImageTags}\n` : ""}      <g:condition>new</g:condition>
      <g:availability>in_stock</g:availability>
      <g:price>${priceFormatted}</g:price>
      <g:brand>${escapeXml(SITE_NAME)}</g:brand>
      <g:google_product_category>188</g:google_product_category>
      <g:product_type><![CDATA[Jewelry > Fine Jewelry]]></g:product_type>
      <g:identifier_exists>no</g:identifier_exists>
      <g:return_policy_label>no_returns</g:return_policy_label>
    </item>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>${escapeXml(SITE_NAME)} - Google Merchant Product Feed</title>
    <link>${escapeXml(SITE_URL)}</link>
    <description>Luxury &amp; Fine Jewellery for Wholesale and Retail - Official Google Merchant Center Product Feed</description>
${itemsXml}
  </channel>
</rss>`;
}
