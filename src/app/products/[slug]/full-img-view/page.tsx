import type { Metadata } from "next";
import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
import { Suspense } from "react";
import { ProductFullImageViewPage } from "@/views/ProductFullImageViewPage";
import { SITE_URL } from "@/lib/seo/constants";

type FullImageViewPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: FullImageViewPageProps): Promise<Metadata> {
  const { slug } = await params;

  return {
    title: "Gallery View | nilmukh",
    robots: {
      index: false,
      follow: true,
    },
    alternates: {
      canonical: `${SITE_URL}/products/${encodeURIComponent(slug)}`,
    },
  };
}

export default async function FullImageViewPage({ params }: FullImageViewPageProps) {
  const { slug } = await params;

  return (
    <Suspense
      fallback={
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-eyoliz-white">
          <NilmukhLoader className="size-8 text-eyoliz-gold-dark"/>
        </div>
      }
    >
      <ProductFullImageViewPage slug={slug} />
    </Suspense>
  );
}
