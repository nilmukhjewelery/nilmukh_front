import type { ComponentType, ReactNode } from "react";
import Link from "next/link";
import {
  NilmukhChevronRightIcon as ChevronRight,
  NilmukhShieldIcon as Shield,
} from "@/components/shared/NilmukhIcons";

type PolicyPageLayoutProps = {
  title: string;
  lastUpdated?: string;
  eyebrow?: string;
  icon?: ComponentType<{ className?: string; strokeWidth?: number }>;
  children: ReactNode;
};

export function PolicyPageLayout({
  title,
  lastUpdated,
  eyebrow = "Legal Information",
  icon: Icon = Shield,
  children,
}: PolicyPageLayoutProps) {
  return (
    <div className="relative min-h-[70vh] overflow-hidden bg-[#FAF9F6] py-6 pb-12 sm:py-8 lg:py-10">
      <div className="site-container relative">
        <nav
          aria-label="Breadcrumb"
          className="mb-4 flex flex-wrap items-center gap-2 text-xs sm:text-sm"
        >
          <Link 
prefetch={false} 
            href="/"
            className="text-neutral-500 transition-colors hover:text-[#8C6830]"
          >
            Home
          </Link>
          <ChevronRight className="size-3.5 text-neutral-400" strokeWidth={1.5} />
          <span className="font-medium text-[#161616]">{title}</span>
        </nav>

        <header className="mb-6 rounded-2xl border border-[#EFE9DF] bg-white px-6 py-6 shadow-xs sm:px-8 sm:py-7">
          <div className="flex items-start gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-[#EFE9DF] bg-[#FAF7F2] sm:size-14">
                <Icon className="size-6 text-[#8C6830] sm:size-7" strokeWidth={1.5} />
            </div>
            <div>
              <p className="site-eyebrow">
                {eyebrow}
              </p>
              <h1 className="mt-1 font-serif text-2xl font-light text-[#161616] sm:text-3xl lg:text-4xl">
                {title}
              </h1>
              {lastUpdated ? (
                <p className="mt-1.5 text-xs text-[#6B655E] sm:text-sm">
                  Last Updated: {lastUpdated}
                </p>
              ) : null}
            </div>
          </div>
        </header>

        <div className="space-y-5">{children}</div>
      </div>
    </div>
  );
}

export function PolicyIntroCard({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-eyoliz-beige/80 bg-eyoliz-white p-6 shadow-[0_8px_30px_rgba(17,17,17,0.05)] sm:p-8">
      <div className="space-y-2 text-sm leading-relaxed text-eyoliz-black/75 sm:text-[15px] sm:leading-7">
        {children}
      </div>
    </div>
  );
}

export function PolicySubheading({ children }: { children: ReactNode }) {
  return (
    <h3 className="pt-1 text-sm font-semibold tracking-wide text-eyoliz-black">
      {children}
    </h3>
  );
}

export function PolicyList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <span
            className="mt-2 size-1.5 shrink-0 rounded-full bg-eyoliz-gold-dark"
            aria-hidden="true"
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
