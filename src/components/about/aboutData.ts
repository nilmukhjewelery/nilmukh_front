import {
  Award,
  Gem,
  Heart,
  ShieldCheck,
  Sparkles,
  Truck,
  Users,
  type LucideIcon,
} from "lucide-react";

export type AboutValueItem = {
  icon: LucideIcon;
  title: string;
  text: string;
};

export type AboutPillarItem = {
  icon: LucideIcon;
  title: string;
  text: string;
};

export type AboutStatItem = {
  value: string;
  label: string;
};

/* export const ABOUT_VALUES: AboutValueItem[] = [
  {
    icon: Gem,
    title: "Craftsmanship",
    text: "Every piece is designed with precision, finished by skilled artisans, and certified for authenticity.",
  },
  {
    icon: Heart,
    title: "Customer First",
    text: "From browsing to unboxing, we focus on a premium experience that feels personal and trustworthy.",
  },
  {
    icon: ShieldCheck,
    title: "Transparency",
    text: "Clear pricing, honest policies, and certified quality — so you shop with complete confidence.",
  },
  {
    icon: Users,
    title: "Partnership",
    text: "We support retailers and wholesale partners with curated collections and reliable fulfilment.",
  },
];

export const ABOUT_PILLARS: AboutPillarItem[] = [
  {
    icon: Award,
    title: "Certified Quality",
    text: "Hallmarked and carefully finished jewellery you can trust for everyday wear and special occasions.",
  },
  {
    icon: Sparkles,
    title: "Curated Collections",
    text: "Women, men, and occasion-led edits — from everyday elegance to bridal grandeur.",
  },
  {
    icon: Truck,
    title: "Pan India Delivery",
    text: "Secure packaging and dependable shipping to your doorstep nationwide.",
  },
]; */

export const ABOUT_VALUES: AboutValueItem[] = [
  {
    icon: Gem,
    title: "Anti-Tarnish Finish",
    text: "Crafted in durable stainless steel with refined plating designed to keep its shine through everyday wear.",
  },
  {
    icon: Heart,
    title: "Skin-Safe Comfort",
    text: "Lightweight, nickel-free, and gentle on sensitive skin so you can wear your favourites from morning to night.",
  },
  {
    icon: ShieldCheck,
    title: "Honest Pricing",
    text: "Clean, transparent retail pricing and secure prepaid checkout with zero hidden surprises.",
  },
  {
    icon: Users,
    title: "Thoughtful Curation",
    text: "From Korean minimalist silhouettes to effortless layering essentials, every design is chosen for modern wardrobes.",
  },
];

export const ABOUT_PILLARS: AboutPillarItem[] = [
  {
    icon: Award,
    title: "Quality Checked",
    text: "Every pendant, necklace, earring, and bracelet is inspected before dispatch for clasp strength and finish.",
  },
  {
    icon: Sparkles,
    title: "Daily & Korean Edits",
    text: "Minimalist, stackable pieces made for workdays, coffee runs, and effortless evening styling.",
  },
  {
    icon: Truck,
    title: "Insured Pan-India Delivery",
    text: "Complimentary insured shipping on orders ₹1,000+ with careful protective packaging.",
  },
];

export const ABOUT_STATS: AboutStatItem[] = [
  { value: "10K+", label: "Happy Customers" },
  { value: "500+", label: "Designs Curated" },
  { value: "50+", label: "Cities Served" },
  { value: "100%", label: "Certified Quality" },
];
