import { generateGoogleMerchantXml } from "@/lib/seo/merchantFeed";

export const dynamic = "force-dynamic";
export const revalidate = 3600; // Cache feed for 1 hour

export async function GET() {
  const xml = await generateGoogleMerchantXml();

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
