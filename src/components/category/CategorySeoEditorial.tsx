import Link from "next/link";
import {
  NilmukhGemIcon as Sparkles,
  NilmukhArrowRightIcon as ArrowRight,
  NilmukhShieldIcon as ShieldCheck,
  NilmukhGemIcon as Gem,
} from "@/components/shared/NilmukhIcons";
import { Award } from "lucide-react";
import type { CategoryPageConfig } from "@/data/categoryPages";

type CategorySeoEditorialProps = {
  config: CategoryPageConfig;
  subLabel?: string;
  categorySlug: string;
};

export function CategorySeoEditorial({
  config,
  subLabel,
  categorySlug,
}: CategorySeoEditorialProps) {
  const currentTitle = subLabel
    ? `${subLabel} — ${config.label} Jewellery`
    : `${config.label}'s Imitation Jewellery Collection`;

  const relatedLinks = config.subcategories
    .filter((sub) => sub.type === "subcategory" && sub.label !== subLabel)
    .slice(0, 6);

  return (
    <section
      aria-label={`About ${currentTitle}`}
      className="mt-12 rounded-2xl border border-eyoliz-gold/25 bg-linear-to-b from-eyoliz-champagne/30 via-eyoliz-ivory to-white p-6 sm:p-8 md:p-10 shadow-[0_4px_24px_rgba(22,22,22,0.08)]"
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-eyoliz-gold/30 bg-eyoliz-champagne/60 px-3 py-1 text-[11px] font-semibold tracking-wider text-eyoliz-gold-dark uppercase">
            <Sparkles className="size-3" />
            <span>Nilmukh Craftsmanship & Heritage</span>
          </div>

          <h2 className="font-serif text-2xl font-normal tracking-tight text-eyoliz-black sm:text-3xl">
            Discover Handcrafted {currentTitle}
          </h2>

          <p className="text-sm leading-relaxed text-eyoliz-black/75 sm:text-base">
            Every piece in our {config.label.toLowerCase()} jewellery collection is
            designed to merge timeless heritage with modern grace. From everyday
            minimalist elegance to bold celebration statements, our master artisans
            hand-finish every curve to guarantee superior brilliance, durability,
            and unparalleled sparkle.
          </p>

          <p className="text-sm leading-relaxed text-eyoliz-black/65">
            Whether exploring for personal luxury, bridal adornment, or wholesale
            supply, nilmukh offers genuine hallmarks, certified materials,
            and insured doorstep delivery across India.
          </p>

          <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-3">
            <div className="flex items-center gap-2.5 rounded-xl border border-eyoliz-gold/20 bg-white/60 p-3">
              <ShieldCheck className="size-5 shrink-0 text-eyoliz-gold-dark" />
              <div className="text-xs">
                <span className="font-semibold block text-eyoliz-black">Hallmark Quality</span>
                <span className="text-eyoliz-black/60">Certified craftsmanship</span>
              </div>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl border border-eyoliz-gold/20 bg-white/60 p-3">
              <Gem className="size-5 shrink-0 text-eyoliz-gold-dark" />
              <div className="text-xs">
                <span className="font-semibold block text-eyoliz-black">Artisan Cut</span>
                <span className="text-eyoliz-black/60">Flawless radiance</span>
              </div>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl border border-eyoliz-gold/20 bg-white/60 p-3">
              <Award className="size-5 shrink-0 text-eyoliz-gold-dark" />
              <div className="text-xs">
                <span className="font-semibold block text-eyoliz-black">Wholesale & Retail</span>
                <span className="text-eyoliz-black/60">Direct manufacturer trust</span>
              </div>
            </div>
          </div>
        </div>

        {relatedLinks.length > 0 ? (
          <aside className="w-full lg:max-w-xs shrink-0 rounded-xl border border-eyoliz-gold/20 bg-white/80 p-5">
            <h3 className="font-serif text-base font-semibold text-eyoliz-black">
              Explore More {config.label} Styles
            </h3>
            <p className="mt-1 text-xs text-eyoliz-black/55">
              Discover popular styles curated for every occasion.
            </p>
            <ul className="mt-3.5 space-y-1.5">
              {relatedLinks.map((item) => (
                <li key={item.slug}>
                  <Link
                    prefetch={false}
                    href={`/${categorySlug}/${item.slug}`}
                    className="group flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs text-eyoliz-black/75 transition-colors hover:bg-eyoliz-champagne/70 hover:text-eyoliz-gold-dark"
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="size-3 text-eyoliz-black/35 transition-transform group-hover:translate-x-0.5 group-hover:text-eyoliz-gold-dark" />
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        ) : null}
      </div>
    </section>
  );
}
