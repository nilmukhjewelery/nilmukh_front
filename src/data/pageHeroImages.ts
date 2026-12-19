import type { StaticImageData } from "next/image";
import hero1 from "@/assets/Hero/Hero_1.webp";
import hero2 from "@/assets/Hero/Hero_2.webp";
import hero3 from "@/assets/Hero/Hero_3.webp";
import hero4 from "@/assets/Hero/Hero_4.webp";
import type { CategorySlug } from "@/data/categoryPages";
import { SUBCATEGORY_LABELS } from "@/data/categoryPages";

export type PageHeroConfig = {
  images: StaticImageData[];
  alt: string;
  ariaLabel: string;
};

const CATEGORY_HEROES: Record<CategorySlug, PageHeroConfig> = {
  men: {
    images: [hero4, hero3],
    alt: "Men's jewellery collection",
    ariaLabel: "Men's collection banner",
  },
  women: {
    images: [hero1, hero2],
    alt: "Women's jewellery collection",
    ariaLabel: "Women's collection banner",
  },
  kids: {
    images: [hero3, hero4],
    alt: "Kids jewellery collection",
    ariaLabel: "Kids collection banner",
  },
};

const SUBCATEGORY_HEROES: Partial<Record<string, PageHeroConfig>> = {
  "men/chains": {
    images: [hero4],
    alt: "Men's chains collection",
    ariaLabel: "Men's chains banner",
  },
  "men/bracelets": {
    images: [hero3],
    alt: "Men's bracelets collection",
    ariaLabel: "Men's bracelets banner",
  },
  "men/rings": {
    images: [hero4],
    alt: "Men's rings collection",
    ariaLabel: "Men's rings banner",
  },
  "women/necklaces": {
    images: [hero2],
    alt: "Women's necklaces collection",
    ariaLabel: "Women's necklaces banner",
  },
  "women/bangles": {
    images: [hero1],
    alt: "Women's bangles collection",
    ariaLabel: "Women's bangles banner",
  },
  "women/earrings": {
    images: [hero2, hero1],
    alt: "Women's earrings collection",
    ariaLabel: "Women's earrings banner",
  },
  "kids/bracelets": {
    images: [hero4],
    alt: "Kids bracelets collection",
    ariaLabel: "Kids bracelets banner",
  },
};

export const NEW_ARRIVALS_HERO: PageHeroConfig = {
  images: [hero2, hero4, hero1],
  alt: "New arrivals jewellery collection",
  ariaLabel: "New arrivals banner",
};

export function getCategoryPageHero(
  category: CategorySlug,
  subcategory?: string,
): PageHeroConfig {
  if (subcategory) {
    const key = `${category}/${subcategory}`;
    const subHero = SUBCATEGORY_HEROES[key];
    if (subHero) return subHero;

    const label = SUBCATEGORY_LABELS[subcategory] ?? subcategory;
    const base = CATEGORY_HEROES[category];
    return {
      images: base.images,
      alt: `${label} — ${category} jewellery`,
      ariaLabel: `${label} banner`,
    };
  }

  return CATEGORY_HEROES[category];
}

export function getNewArrivalsHero(): PageHeroConfig {
  return NEW_ARRIVALS_HERO;
}
