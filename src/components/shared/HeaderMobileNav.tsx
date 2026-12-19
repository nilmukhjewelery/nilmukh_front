"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import { Home, Search, ShoppingBag, Sparkles, User } from "lucide-react";
import { useProductDetailScrollChrome } from "@/hooks/useProductDetailScrollChrome";
import { cn } from "@/lib/utils";

function isNavActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

type TabLinkProps = {
  href: string;
  label: string;
  icon: LucideIcon;
  active: boolean;
};

function TabLink({ href, label, icon: Icon, active }: TabLinkProps) {
  return (
    <Link
      prefetch={false}
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group relative flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 py-1.5 transition-colors duration-200",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eyoliz-gold/40 focus-visible:ring-offset-1",
        active ? "text-eyoliz-gold-dark" : "text-eyoliz-black/45",
      )}
    >
      <span
        className={cn(
          "flex size-9 items-center justify-center rounded-full transition-all duration-200",
          active
            ? "bg-eyoliz-champagne"
            : "group-active:scale-95 group-hover:bg-[#f0fdfa]",
        )}
      >
        <Icon
          className={cn(
            "size-[20px] transition-transform duration-200",
            !active && "group-hover:scale-105 group-hover:text-eyoliz-gold-dark",
          )}
          strokeWidth={active ? 2.25 : 1.6}
        />
      </span>
      <span
        className={cn(
          "text-[10px] leading-none tracking-wide transition-colors duration-200",
          active
            ? "font-semibold text-eyoliz-gold-dark"
            : "font-medium group-hover:text-eyoliz-gold-dark",
        )}
      >
        {label}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "absolute top-0 left-1/2 h-[2.5px] w-5 -translate-x-1/2 rounded-b-full bg-eyoliz-gold-dark transition-opacity duration-200",
          active ? "opacity-100" : "opacity-0",
        )}
      />
    </Link>
  );
}

type HeaderMobileBottomNavProps = {
  onOpenSearch: () => void;
};

export function HeaderMobileBottomNav({ onOpenSearch }: HeaderMobileBottomNavProps) {
  const pathname = usePathname() ?? "/";
  const { showMobileBottomNav } = useProductDetailScrollChrome();

  if (
    pathname.startsWith("/checkout")
    || pathname.startsWith("/cart")
    || !showMobileBottomNav
  ) {
    return null;
  }

  const accountHref = "/account";
  const accountActive =
    pathname === "/account"
    || pathname.startsWith("/account/profile")
    || pathname.startsWith("/account/orders")
    || pathname.startsWith("/account/addresses");

  return (
    <nav
      className={cn(
        "pointer-events-none fixed inset-x-0 bottom-0 z-[100] font-header transition-transform duration-300 ease-in-out lg:hidden",
        !showMobileBottomNav &&
          "translate-y-[calc(100%+env(safe-area-inset-bottom))]",
      )}
      aria-label="Mobile navigation"
      aria-hidden={!showMobileBottomNav}
    >
      <div className="pointer-events-auto border-t border-eyoliz-gold/15 bg-white/95 shadow-[0_-8px_28px_rgba(15,118,110,0.1)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-lg items-end px-1 pt-1 pb-[max(0.35rem,env(safe-area-inset-bottom))]">
          <TabLink
            href="/"
            label="Home"
            icon={Home}
            active={isNavActive(pathname, "/")}
          />
          <TabLink
            href="/shop"
            label="Shop"
            icon={ShoppingBag}
            active={isNavActive(pathname, "/shop")}
          />

          {/* Center elevated search */}
          <div className="relative flex min-w-0 flex-1 flex-col items-center justify-end">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search"
              className={cn(
                "group -mt-5 mb-0.5 flex size-12 items-center justify-center rounded-full",
                "bg-eyoliz-gold-dark text-white shadow-[0_8px_20px_rgba(15,118,110,0.35)]",
                "transition-transform duration-200 active:scale-95",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eyoliz-gold focus-visible:ring-offset-2",
              )}
            >
              <Search className="size-5" strokeWidth={2.25} />
            </button>
            <span className="pb-0.5 text-[10px] font-semibold leading-none tracking-wide text-eyoliz-gold-dark">
              Search
            </span>
          </div>

          <TabLink
            href="/new-arrivals"
            label="New"
            icon={Sparkles}
            active={isNavActive(pathname, "/new-arrivals")}
          />
          <TabLink
            href={accountHref}
            label="Account"
            icon={User}
            active={accountActive}
          />
        </div>
      </div>
    </nav>
  );
}
