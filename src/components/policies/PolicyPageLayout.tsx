import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronRight, Shield, type LucideIcon } from "lucide-react";

type PolicyPageLayoutProps = {
  title: string;
  lastUpdated?: string;
  eyebrow?: string;
  icon?: LucideIcon;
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
    <div className="relative min-h-[70vh] overflow-hidden bg-eyoliz-ivory py-4 lg:py-6">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,rgba(20,184,166,0.12)_0%,transparent_55%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_90%_90%,rgba(20,184,166,0.08)_0%,transparent_45%)]" />

      <div className="relative mx-auto w-full max-w-[1440px] px-4 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="mb-2 flex flex-wrap items-center gap-2 text-sm"
        >
          <Link 
prefetch={false} 
            href="/"
            className="text-eyoliz-black/45 transition-colors hover:text-eyoliz-gold-dark"
          >
            Home
          </Link>
          <ChevronRight className="size-3.5 text-eyoliz-black/25" strokeWidth={1.5} />
          <span className="text-eyoliz-black/70">{title}</span>
        </nav>

        <header className="mb-2 rounded-3xl border border-eyoliz-beige/80 bg-eyoliz-white px-6 py-6 shadow-[0_16px_48px_rgba(17,17,17,0.06)] sm:px-10 sm:py-4">
          <div className="flex items-start gap-4">
            <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl border border-eyoliz-gold/30 bg-eyoliz-champagne/50">
                <Icon className="size-7 text-eyoliz-gold-dark" strokeWidth={1.5} />
            </div>
            <div>
              <p className="text-[10px] font-medium tracking-[0.22em] text-eyoliz-gold-dark uppercase">
                {eyebrow}
              </p>
              <h1 className="mt-1 font-serif text-3xl text-eyoliz-black sm:text-4xl">
                {title}
              </h1>
              {lastUpdated ? (
                <p className="mt-2 text-sm text-eyoliz-black/50">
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
