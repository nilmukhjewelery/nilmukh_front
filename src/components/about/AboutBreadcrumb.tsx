import Link from "next/link";
import {
  NilmukhChevronRightIcon as ChevronRight,
} from "@/components/shared/NilmukhIcons";

export function AboutBreadcrumb() {
  return (
    <nav
      aria-label="Breadcrumb"
      className="mb-6 flex flex-wrap items-center gap-1.5 border-b border-eyoliz-beige/60 pb-5 text-[11px] sm:mb-8 sm:text-xs"
    >
      <Link 
prefetch={false} 
        href="/"
        className="text-eyoliz-black/45 transition-colors hover:text-eyoliz-gold-dark"
      >
        Home
      </Link>
      <ChevronRight className="size-3 text-eyoliz-gold/40" strokeWidth={1.5} />
      <span className="font-medium tracking-wide text-eyoliz-black/75">About Us</span>
    </nav>
  );
}
