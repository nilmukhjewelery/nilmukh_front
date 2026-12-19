import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CollectionProductsPage } from "@/views/CollectionProductsPage";
import {
  buildCategoryMetadata,
  buildSubcategoryMetadata,
} from "@/lib/categoryMetadata";
import { parseCollectionSlugPath } from "@/lib/collectionRoutes";
import { CATEGORY_PAGES, isValidCategory, type CategorySlug } from "@/data/categoryPages";
import { getCollectionJsonLd } from "@/lib/seo/jsonLd";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE_URL } from "@/lib/seo/constants";

type CollectionRouteParams = {
  type: string;
  slug?: string[];
};

type CollectionRouteProps = {
  params: Promise<CollectionRouteParams>;
};

function resolveCollectionType(type: string): CategorySlug {
  if (!isValidCategory(type)) {
    notFound();
  }

  return type;
}

export function generateCollectionStaticParams() {
  return Object.values(CATEGORY_PAGES).flatMap((category) => [
    { type: category.slug },
    ...category.subcategories.map((subcategory) => ({
      type: category.slug,
      slug: [subcategory.slug],
    })),
  ]);
}

export async function generateCollectionMetadata({
  params,
}: CollectionRouteProps): Promise<Metadata> {
  const { type, slug } = await params;
  const category = resolveCollectionType(type);
  const categoryPath = parseCollectionSlugPath(slug);

  if (categoryPath.length === 0) {
    return buildCategoryMetadata(category);
  }

  return buildSubcategoryMetadata(category, categoryPath.join("/"));
}

export async function CollectionRoutePage({ params }: CollectionRouteProps) {
  const { type, slug } = await params;
  const category = resolveCollectionType(type);
  const categoryPath = parseCollectionSlugPath(slug);

  const config = CATEGORY_PAGES[category];
  const isSub = categoryPath.length > 0;
  const subSlug = categoryPath.join("/");
  const subLabel = isSub
    ? config?.subcategories.find((item) => item.slug === subSlug)?.label ?? subSlug
    : undefined;

  const collectionSchema = getCollectionJsonLd({
    name: isSub && subLabel ? `${subLabel} — ${config.label} Jewellery` : `${config.label} Jewellery`,
    description: isSub && subLabel
      ? `Shop handcrafted ${subLabel.toLowerCase()} from our ${config.label.toLowerCase()} jewellery collection.`
      : config.description,
    url: `${SITE_URL}/${category}${isSub ? `/${subSlug}` : ""}`,
    parentName: isSub ? `${config.label} Jewellery` : undefined,
    parentUrl: isSub ? `${SITE_URL}/${category}` : undefined,
  });

  return (
    <>
      <JsonLd data={collectionSchema} />
      <CollectionProductsPage category={category} categoryPath={categoryPath} />
    </>
  );
}
