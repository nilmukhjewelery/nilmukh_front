import type {
  EcommerceProductDetail,
  EcommerceProductListItem,
} from "@/types/EcommerceProduct";
import type { Product } from "@/types/Product";
import type { ProductDetail } from "@/types/ProductDetail";
import { getFallbackImageSrc, isMissingImage } from "@/lib/fallbackImage";
import { getDefaultBoxQty } from "@/lib/productBoxSelection";

export function resolveFileUrl(image: string | null | undefined): string {
  if (isMissingImage(image)) return getFallbackImageSrc();
  const trimmed = String(image).trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) return trimmed;

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL ?? "";
  const origin = backendUrl.replace(/\/api\/?$/, "");
  return `${origin}/files/${trimmed.replace(/^\//, "")}`;
}

function mapImages(images: EcommerceProductListItem["images"]): string[] {
  const urls = (images ?? [])
    .map((item) => (typeof item === "string" ? item : item?.image))
    .filter((image) => !isMissingImage(image))
    .map((image) => resolveFileUrl(image));

  return urls.length > 0 ? urls : [getFallbackImageSrc()];
}

function resolveProductName(item: {
  product_title?: string | null;
  name?: string | null;
  slug: string;
}): string {
  const title = item.product_title?.trim();
  if (title) return title;

  const name = item.name?.trim();
  if (name) return name;

  const fromSlug = item.slug
    .replace(/-/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
  return fromSlug || "Product";
}

export function mapEcommerceProductToProduct(item: EcommerceProductListItem): Product {
  const boxOptions = mapBoxOptions(item);
  const defaultBox = resolveSelectedBoxFromOptions(boxOptions);
  const price = defaultBox?.price ?? (Number(item.price) || 0);
  const hasStock = boxOptions.some((option) => option.inStock);
  const detail = item as EcommerceProductDetail;

  return {
    id: item.id,
    slug: item.slug,
    name: resolveProductName(item),
    category: detail.category?.name?.trim() || "",
    categoryId: detail.category_id ?? detail.category?.id ?? null,
    product_type: detail.product_type ?? null,
    subcategory: detail.sub_category?.name?.trim() || "",
    collections: [],
    price,
    originalPrice: price,
    rating: Number(item.rating) || 0,
    reviews: Number(item.review_count) || 0,
    badge: "",
    offer: "",
    images: mapImages(item.images),
    inStock: hasStock,
    defaultBoxQty: getDefaultBoxQty(boxOptions) || undefined,
    availableStock: defaultBox?.boxCount,
  };
}

function resolveSelectedBoxFromOptions(
  boxOptions: ProductDetail["boxOptions"],
): ProductDetail["boxOptions"][number] | undefined {
  const defaultQty = getDefaultBoxQty(boxOptions);
  if (!defaultQty) return boxOptions[0];
  return boxOptions.find((option) => option.qtyPerBox === defaultQty) ?? boxOptions[0];
}

function mapBoxOptions(item: EcommerceProductListItem): ProductDetail["boxOptions"] {
  const options = item.inventory_options ?? [];
  if (options.length === 0) {
    const detail = item as EcommerceProductDetail;
    const qty = Number(detail.box_quantity) || 1;
    const stock = Number(detail.total_stock) || 0;
    return [{
      qtyPerBox: qty,
      boxCount: stock > 0 ? stock : 0,
      unitPrice: Number(detail.unit_price ?? item.price) || 0,
      price: Number(item.price) || 0,
      inStock: stock > 0,
    }];
  }

  return options.map((option) => ({
    qtyPerBox: option.qty_per_box,
    boxCount: option.box_count,
    unitPrice: option.unit_price,
    price: option.price,
    inStock: option.box_count > 0,
  }));
}

export function mapEcommerceProductToDetail(item: EcommerceProductDetail): ProductDetail {
  const base = mapEcommerceProductToProduct(item);
  const highlights = Array.isArray(item.highlights) ? item.highlights : [];
  const boxOptions = mapBoxOptions(item);
  const hasStock = boxOptions.some((option) => option.inStock);

  return {
    ...base,
    price: Number(item.price) || base.price,
    shortDescription: item.short_description ?? "",
    longDescription: item.long_description ?? "",
    highlights,
    careInstructions: "",
    specifications: (item.specifications ?? []).map((spec) => ({
      label: spec.label,
      value: spec.value,
    })),
    colors: [],
    sizes: [],
    boxOptions,
    inStock: hasStock || Number(item.total_stock ?? 0) > 0,
    offers: [],
  };
}

export function mapEcommerceProductsToProducts(
  items: EcommerceProductListItem[],
): Product[] {
  return items.map(mapEcommerceProductToProduct);
}

export function mapProductToQuickViewDetail(product: Product): ProductDetail {
  return {
    ...product,
    shortDescription: "",
    longDescription: "",
    highlights: [],
    careInstructions: "",
    specifications: [],
    colors: [],
    sizes: [],
    boxOptions: [],
    inStock: product.inStock,
    offers: product.offer ? [product.offer] : [],
  };
}

export function cartItemToProduct(item: {
  productId: string;
  name: string;
  slug: string;
  price: number;
  originalPrice: number;
  image: string;
  category: string;
  offer: string;
  boxQuantity?: number;
  availableStock?: number;
}): Product {
  return {
    id: item.productId,
    slug: item.slug,
    name: item.name,
    category: item.category,
    categoryId: null,
    product_type: null,
    subcategory: "",
    collections: [],
    price: item.price,
    originalPrice: item.originalPrice,
    rating: 0,
    reviews: 0,
    badge: "",
    offer: item.offer,
    images: [item.image],
    inStock: true,
    availableStock: item.availableStock,
  };
}
