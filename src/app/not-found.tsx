import type { Metadata } from "next";
import Link from "next/link";
/* import { Sparkles, ArrowRight, Search, Home, Compass, ShoppingBag } from "lucide-react"; */
import {
  NilmukhGemIcon as Sparkles,
  NilmukhArrowRightIcon as ArrowRight,
  NilmukhSearchIcon as Search,
  NilmukhHomeIcon as Home,
  NilmukhGridIcon as Compass,
  NilmukhBagIcon as ShoppingBag,
} from "@/components/shared/NilmukhIcons";
import { PRODUCT_JEWEL_SHAPE_SM } from "@/components/products/productJewelShape";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  /* title: "Page Not Found | Nilmukh Fine Jewellery",
  description: "The imitation jewellery piece or collection you are seeking could not be found.", */
  title: "Page Not Found | Nilmukh",
  description: "The jewellery piece or page you are looking for could not be found.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function NotFound() {
  /* const popularDestinations = [
    {
      title: "Women's Collection",
      desc: "Necklaces, earrings, rings, and bangles",
      href: "/women",
      icon: Sparkles,
    },
    {
      title: "Men's Collection",
      desc: "Chains, kadas, bracelets, and rings",
      href: "/men",
      icon: Compass,
    },
    {
      title: "New Arrivals",
      desc: "Fresh handcrafted imitation jewellery designs",
      href: "/new-arrivals",
      icon: ShoppingBag,
    },
    {
      title: "Help & FAQ",
      desc: "Answers to orders, shipping, and authentic quality",
      href: "/faq",
      icon: Search,
    },
  ]; */

  const popularDestinations = [
    {
      title: "Shop All Jewellery",
      desc: "Pendants, necklaces, earrings, and handwear",
      href: "/shop",
      icon: Sparkles,
    },
    {
      title: "Best Sellers",
      desc: "Everyday anti-tarnish favourites",
      href: "/shop?sort_by=best_seller",
      icon: Compass,
    },
    {
      title: "New Arrivals",
      desc: "Latest Korean & daily-wear designs",
      href: "/new-arrivals",
      icon: ShoppingBag,
    },
    {
      title: "Help & FAQ",
      desc: "Shipping, prepaid orders, and return policy",
      href: "/faq",
      icon: Search,
    },
  ];

  return (
    <div className="relative min-h-[75vh] overflow-hidden bg-eyoliz-ivory px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      {/* Background radial gold aura */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,rgba(140,104,48,0.14)_0%,transparent_70%)]" />

      <div className="relative mx-auto max-w-2xl text-center">
        {/* Jewel Motif Badge */}
        <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-2xl border border-eyoliz-gold/40 bg-linear-to-br from-eyoliz-champagne to-white p-3 shadow-[0_6px_20px_rgba(22,22,22,0.1)]">
          <Sparkles className="size-8 text-eyoliz-gold-dark" strokeWidth={1.5} />
        </div>

        <p className="font-mono text-xs font-semibold tracking-[0.2em] text-eyoliz-gold-dark uppercase sm:text-sm">
          {/* Error 404 • Lost in the Stars */}
          404 • Page Not Found
        </p>

        <h1 className="mt-3 font-serif text-3xl font-normal tracking-tight text-eyoliz-black sm:text-4xl md:text-5xl">
          {/* A Piece That Cannot Be Found */}
          Page Not Found
        </h1>

        <p className="mt-4 text-sm leading-relaxed text-eyoliz-black/65 sm:text-base">
          {/* The jewellery creation or page you are seeking may have been renamed,
          moved, or is currently being curated in our atelier. Allow us to guide
          you back to our exquisite collections. */}
          The page or piece you are looking for may have moved or been sold out.
          Explore our latest collections below.
        </p>

        {/* Primary Interactive CTAs */}
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
          <Link
            prefetch={false}
            href="/shop"
            className={cn(
              "inline-flex h-12 w-full items-center justify-center gap-2 bg-eyoliz-black px-8 text-xs font-semibold tracking-[0.14em] text-eyoliz-white uppercase shadow-[0_8px_20px_rgba(22,22,22,0.14)] transition-all hover:bg-eyoliz-gold-dark hover:shadow-md sm:w-auto",
              PRODUCT_JEWEL_SHAPE_SM,
            )}
          >
            <span>Explore All Jewellery</span>
            <ArrowRight className="size-3.5" />
          </Link>

          <Link
            prefetch={false}
            href="/"
            className={cn(
              "inline-flex h-12 w-full items-center justify-center gap-2 border border-eyoliz-gold/50 bg-white/70 px-7 text-xs font-semibold tracking-[0.14em] text-eyoliz-black uppercase backdrop-blur-xs transition-all hover:border-eyoliz-gold hover:bg-eyoliz-champagne sm:w-auto",
              PRODUCT_JEWEL_SHAPE_SM,
            )}
          >
            <Home className="size-3.5 text-eyoliz-gold-dark" />
            <span>Return to Home</span>
          </Link>
        </div>

        {/* Interactive Curated Shortcuts */}
        <div className="mt-14 border-t border-eyoliz-gold/20 pt-8 text-left">
          <p className="text-center font-mono text-[11px] font-semibold tracking-[0.18em] text-eyoliz-black/50 uppercase sm:text-xs">
            {/* Or explore our distinguished categories */}
            Explore Collections
          </p>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {popularDestinations.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  prefetch={false}
                  href={item.href}
                  className="group flex items-start gap-3.5 rounded-xl border border-eyoliz-gold/20 bg-white/70 p-4 transition-all hover:border-eyoliz-gold/60 hover:bg-eyoliz-champagne/40 hover:shadow-sm"
                >
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-eyoliz-gold/30 bg-eyoliz-champagne/60 text-eyoliz-gold-dark transition-colors group-hover:bg-eyoliz-gold group-hover:text-white">
                    <Icon className="size-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-serif text-sm font-semibold text-eyoliz-black group-hover:text-eyoliz-gold-dark">
                        {item.title}
                      </span>
                      <ArrowRight className="size-3 text-eyoliz-black/25 transition-transform group-hover:translate-x-1 group-hover:text-eyoliz-gold-dark" />
                    </div>
                    <p className="mt-0.5 text-xs text-eyoliz-black/55">{item.desc}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
