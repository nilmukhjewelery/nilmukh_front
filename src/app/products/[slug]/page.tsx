import type { Metadata } from "next";
import { ProductDetailPage } from "@/views/ProductDetailPage";
import {
  buildProductDetailMetadata,
  getCachedProductForSeo,
} from "@/lib/seo/productSeo";
import { getProductJsonLd } from "@/lib/seo/jsonLd";
import { JsonLd } from "@/components/seo/JsonLd";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getCachedProductForSeo(slug);
  return buildProductDetailMetadata(slug, product);
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getCachedProductForSeo(slug);

  return (
    <>
      {product ? <JsonLd data={getProductJsonLd(product)} /> : null}
      <ProductDetailPage slug={slug} />
    </>
  );
}
