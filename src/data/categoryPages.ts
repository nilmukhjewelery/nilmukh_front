import type { ProductType } from "@/types/EcommerceProduct";

export type CategorySlug = ProductType;

export type SubcategoryLink = {
  slug: string;
  label: string;
  type: "subcategory" | "collection" | "filter";
};

export type CategoryPageConfig = {
  slug: CategorySlug;
  label: string;
  eyebrow: string;
  title: string;
  accent: string;
  description: string;
  subcategories: SubcategoryLink[];
};

export const CATEGORY_PAGES: Record<CategorySlug, CategoryPageConfig> = {
  men: {
    slug: "men",
    label: "Men",
    eyebrow: "Men's Collection",
    title: "Bold Jewellery",
    accent: "For Modern Men",
    description:
      "Discover premium gold kada, chains, bracelets, and rings crafted for strength, style, and everyday elegance.",
    subcategories: [
      { slug: "chains", label: "Chains", type: "subcategory" },
      { slug: "rings", label: "Rings", type: "subcategory" },
      { slug: "bracelets", label: "Bracelets", type: "subcategory" },
      { slug: "cufflinks", label: "Cufflinks", type: "subcategory" },
      { slug: "classic-gold", label: "Classic Gold", type: "collection" },
      { slug: "contemporary", label: "Contemporary", type: "collection" },
      { slug: "wedding", label: "Wedding Edit", type: "collection" },
    ],
  },
  women: {
    slug: "women",
    label: "Women",
    eyebrow: "Women's Collection",
    title: "Timeless Elegance",
    accent: "For Every Occasion",
    description:
      "From delicate necklaces to statement bangles — explore jewellery designed to elevate every moment.",
    subcategories: [
      { slug: "necklaces", label: "Necklaces", type: "subcategory" },
      { slug: "earrings", label: "Earrings", type: "subcategory" },
      { slug: "rings", label: "Rings", type: "subcategory" },
      { slug: "bracelets", label: "Bracelets", type: "subcategory" },
      { slug: "bangles", label: "Bangles", type: "subcategory" },
      { slug: "everyday", label: "Everyday Elegance", type: "collection" },
      { slug: "statement", label: "Statement Pieces", type: "collection" },
      { slug: "temple", label: "Temple Jewellery", type: "collection" },
      { slug: "antique", label: "Antique Finish", type: "collection" },
      { slug: "best-sellers", label: "Best Sellers", type: "filter" },
      { slug: "new", label: "New This Week", type: "filter" },
      { slug: "under-5000", label: "Under ₹5,000", type: "filter" },
    ],
  },
  kids: {
    slug: "kids",
    label: "Kids",
    eyebrow: "Kids Collection",
    title: "Joyful Sparkle",
    accent: "For Little Stars",
    description:
      "Safe, lightweight, and adorable jewellery pieces crafted specially for kids — perfect for gifting.",
    subcategories: [
      { slug: "bracelets", label: "Bracelets", type: "subcategory" },
      { slug: "rings", label: "Rings", type: "subcategory" },
      { slug: "necklaces", label: "Necklaces", type: "subcategory" },
    ],
  },
};

export const SUBCATEGORY_LABELS: Record<string, string> = {
  chains: "Chains",
  rings: "Rings",
  bracelets: "Bracelets",
  cufflinks: "Cufflinks",
  necklaces: "Necklaces",
  earrings: "Earrings",
  bangles: "Bangles",
  "classic-gold": "Classic Gold",
  contemporary: "Contemporary",
  wedding: "Wedding Edit",
  everyday: "Everyday Elegance",
  statement: "Statement Pieces",
  temple: "Temple Jewellery",
  antique: "Antique Finish",
  "best-sellers": "Best Sellers",
  new: "New This Week",
  "under-5000": "Under ₹5,000",
};

export function getCategoryConfig(slug: string): CategoryPageConfig | undefined {
  return CATEGORY_PAGES[slug as CategorySlug];
}

export function isValidCategory(slug: string): slug is CategorySlug {
  return slug in CATEGORY_PAGES;
}
