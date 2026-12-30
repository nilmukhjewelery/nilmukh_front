import type { EcommerceProductDetail } from "@/types/EcommerceProduct";
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_OG_IMAGE,
  ORGANIZATION_ID,
  SITE_NAME,
  SITE_URL,
  SOCIAL_PROFILES,
  WEBSITE_ID,
} from "./constants";

export function getOrganizationJsonLd() {
  return {
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: SITE_NAME,
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      url: DEFAULT_OG_IMAGE,
      width: 512,
      height: 512,
    },
    description: DEFAULT_DESCRIPTION,
    sameAs: SOCIAL_PROFILES,
  };
}

export function getWebsiteJsonLd() {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: SITE_URL,
    name: SITE_NAME,
    publisher: { "@id": ORGANIZATION_ID },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
    inLanguage: "en-IN",
  };
}

export function getRootJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [getOrganizationJsonLd(), getWebsiteJsonLd()],
  };
}

function resolveAbsoluteImageUrl(rawUrl?: string | null): string {
  if (!rawUrl) return DEFAULT_OG_IMAGE;
  if (/^https?:\/\//i.test(rawUrl)) return rawUrl;
  return `${SITE_URL}${rawUrl.startsWith("/") ? "" : "/"}${rawUrl}`;
}

export function getProductJsonLd(product: EcommerceProductDetail) {
  const url = `${SITE_URL}/products/${product.slug}`;
  const name = product.product_title || product.name || "Imitation Jewellery Piece";
  const description =
    product.seo_description ||
    product.short_description ||
    product.long_description ||
    /* `${name} handcrafted by nilmukh. Premium quality jewellery designed for timeless elegance.`; */
    `${name} by Nilmukh — anti-tarnish, skin-safe imitation jewellery made for comfortable everyday wear.`;

  const images: string[] = Array.isArray(product.images) && product.images.length > 0
    ? product.images
      .map((img) => (typeof img === "string" ? img : img.image))
      .filter(Boolean)
      .map(resolveAbsoluteImageUrl)
    : [DEFAULT_OG_IMAGE];

  const categoryName =
    product.category?.name ||
    (product.product_type
      ? product.product_type.charAt(0).toUpperCase() + product.product_type.slice(1)
      : undefined);

  const breadcrumbs = [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: SITE_URL,
    },
  ];

  if (product.product_type) {
    breadcrumbs.push({
      "@type": "ListItem",
      position: breadcrumbs.length + 1,
      name:
        product.product_type.charAt(0).toUpperCase() +
        product.product_type.slice(1),
      item: `${SITE_URL}/${product.product_type}`,
    });
  }

  if (product.category?.name && product.category?.slug) {
    const parent = product.product_type || "shop";
    breadcrumbs.push({
      "@type": "ListItem",
      position: breadcrumbs.length + 1,
      name: product.category.name,
      item: `${SITE_URL}/${parent}/${product.category.slug}`,
    });
  }

  breadcrumbs.push({
    "@type": "ListItem",
    position: breadcrumbs.length + 1,
    name,
    item: url,
  });

  const isOutOfStock =
    product.total_stock !== undefined && product.total_stock <= 0;

  const productSchema: Record<string, unknown> = {
    "@type": "Product",
    "@id": `${url}#product`,
    name,
    description,
    image: images,
    sku: product.id || product.slug,
    url,
    brand: {
      "@type": "Brand",
      name: SITE_NAME,
    },
    category: categoryName,
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "INR",
      price: product.price ?? product.unit_price ?? 0,
      priceValidUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0],
      itemCondition: "https://schema.org/NewCondition",
      availability: isOutOfStock
        ? "https://schema.org/OutOfStock"
        : "https://schema.org/InStock",
      seller: {
        "@type": "Organization",
        name: SITE_NAME,
        url: SITE_URL,
      },
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "IN",
        returnPolicyCategory:
          "https://schema.org/MerchantReturnNotPermitted",
        merchantReturnDays: 0,
        returnMethod: "https://schema.org/ReturnNotPermitted",
        returnFees: "https://schema.org/ReturnNotPermitted",
        url: `${SITE_URL}/refund-policy`,
      },
    },
  };

  // Additional specifications if available
  if (Array.isArray(product.specifications) && product.specifications.length > 0) {
    productSchema.additionalProperty = product.specifications.map((spec) => ({
      "@type": "PropertyValue",
      name: spec.label,
      value: spec.value,
    }));
  }

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: breadcrumbs,
      },
      productSchema,
    ],
  };
}

export function getCollectionJsonLd(options: {
  name: string;
  description?: string;
  url: string;
  parentName?: string;
  parentUrl?: string;
}) {
  const { name, description, url, parentName, parentUrl } = options;
  const breadcrumbs = [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: SITE_URL,
    },
  ];

  if (parentName && parentUrl) {
    breadcrumbs.push({
      "@type": "ListItem",
      position: 2,
      name: parentName,
      item: parentUrl,
    });
    breadcrumbs.push({
      "@type": "ListItem",
      position: 3,
      name,
      item: url,
    });
  } else {
    breadcrumbs.push({
      "@type": "ListItem",
      position: 2,
      name,
      item: url,
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: breadcrumbs,
      },
      {
        "@type": "CollectionPage",
        "@id": `${url}#webpage`,
        url,
        name: `${name} | ${SITE_NAME}`,
        description: description || `Shop the latest ${name} from ${SITE_NAME}.`,
        isPartOf: { "@id": WEBSITE_ID },
        breadcrumb: { "@id": `${url}#breadcrumb` },
      },
    ],
  };
}

export function getFaqJsonLd() {
  const faqList = [
    {
      q: "How do I place an order?",
      a: "Browse our collection, select your favorite jewelry, add it to your cart, and proceed to checkout. Follow the payment steps, and your order will be confirmed once payment is successfully completed.",
    },
    {
      q: "Can I modify or cancel my order after placing it?",
      a: "If your order has not yet been processed or shipped, we may be able to assist with modifications or cancellations. Please contact our support team as soon as possible after placing your order.",
    },
    {
      q: "How can I check the status of my order?",
      a: "Once your order is shipped, you will receive tracking details via email, SMS, or WhatsApp (where applicable). You can use these details to track your shipment.",
    },
    {
      q: "How long does delivery take across India?",
      a: "Delivery times vary depending on your location: Metro Cities take 2–5 business days, other cities take 4–8 business days, and remote areas take 5–10 business days.",
    },
    {
      q: "Do you offer free shipping?",
      a: "We may offer free shipping on selected orders or promotional campaigns. Any applicable free shipping offer will be displayed during checkout.",
    },
    {
      q: "Do you deliver across India?",
      a: "Yes, we currently deliver across India.",
    },
    {
      q: "Are the product photos real?",
      a: "Yes, our product photos accurately reflect our jewelry. Minor variations in shade or finish may occur due to photography lighting and screen settings.",
    },
    {
      q: "What payment methods do you accept?",
      a: "We accept major credit/debit cards, UPI, net banking, and supported digital wallets through our secure payment gateway.",
    },
    {
      q: "Can I return a product?",
      a: "Returns are handled according to our Refund and Return Policy. Please review our policy page for eligibility criteria, timelines, and instructions.",
    },
    {
      q: "How can I contact nilmukh?",
      a: "You can reach our support team through phone or visit www.nilmukhjewels.in.",
    },
  ];

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqList.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
    url: `${SITE_URL}/faq`,
  };
}
