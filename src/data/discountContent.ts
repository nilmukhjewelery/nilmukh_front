import type { StaticImageData } from "next/image";
import discountBanner from "@/assets/banners/discount.webp";

export type DiscountBanner = {
  id: string;
  image: StaticImageData;
  alt: string;
  href: string;
};

export const discountBanners: DiscountBanner[] = [
  {
    id: "discover-elegance",
    image: discountBanner,
    alt: "Discover Elegance",
    href: "/shop",
  },
];

export const discountMarqueeItems = [
  "Discover Elegance With Nilmukh",
  "Free Shipping Above ₹5,000",
  "New Bridal Collection — Limited Time",
  "Limited Edition Pieces Available",
] as const;
