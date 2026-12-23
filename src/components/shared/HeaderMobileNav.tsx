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
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6830]/40 focus-visible:ring-offset-1",
        active ? "text-[#161616]" : "text-neutral-500",
      )}
    >
      <span
        className={cn(
          "flex size-9 items-center justify-center rounded-full transition-all duration-200",
          active
            ? "bg-[#FAF7F2] text-[#8C6830]"
            : "group-active:scale-95 group-hover:bg-[#FAF7F2]",
        )}
      >
        <Icon
          className={cn(
            "size-[20px] transition-transform duration-200",
            !active && "group-hover:scale-105 group-hover:text-[#161616]",
          )}
          strokeWidth={active ? 2.25 : 1.6}
        />
      </span>
      <span
        className={cn(
          "text-[10px] leading-none tracking-wide transition-colors duration-200",
          active
            ? "font-semibold text-[#161616]"
            : "font-medium group-hover:text-[#161616]",
        )}
      >
        {label}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "absolute top-0 left-1/2 h-[2.5px] w-5 -translate-x-1/2 rounded-b-full bg-[#8C6830] transition-opacity duration-200",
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
        "pointer-events-none fixed inset-x-0 bottom-0 z-[100] px-3 pb-[max(0.65rem,env(safe-area-inset-bottom))] font-header transition-transform duration-300 ease-in-out lg:hidden",
        !showMobileBottomNav &&
          "translate-y-[calc(100%+env(safe-area-inset-bottom))]",
      )}
      aria-label="Mobile navigation"
      aria-hidden={!showMobileBottomNav}
    >
      <div className="pointer-events-auto mx-auto max-w-lg rounded-2xl border border-[#EFE9DF] bg-white/95 shadow-[0_8px_28px_rgba(22,22,22,0.12)] backdrop-blur-xl">
        <div className="flex items-end px-2 pt-1.5 pb-1.5">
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
                "group -mt-7 mb-1 flex size-[3.25rem] items-center justify-center rounded-full",
                "bg-[#161616] text-white ring-4 ring-white shadow-[0_8px_20px_rgba(22,22,22,0.28)]",
                "transition-transform duration-200 active:scale-95",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6830] focus-visible:ring-offset-2",
              )}
            >
              <Search className="size-5" strokeWidth={2.25} />
            </button>
            <span className="pb-0.5 text-[10px] font-semibold leading-none tracking-wide text-[#161616]">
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
