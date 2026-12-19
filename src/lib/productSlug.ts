import type { Product } from "@/types/Product";

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function normalizeSlug(slug: string): string {
  return decodeURIComponent(slug).trim().toLowerCase();
}

export function getProductSlug(product: Pick<Product, "slug">): string {
  return product.slug;
}

export function getProductHref(product: Pick<Product, "slug">): string {
  return `/products/${product.slug}`;
}
