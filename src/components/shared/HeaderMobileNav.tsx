"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType } from "react";
import {
  NilmukhHomeIcon as Home,
  NilmukhSearchIcon as Search,
  NilmukhBagIcon as ShoppingBag,
  NilmukhGemIcon as Sparkles,
  NilmukhUserIcon as User,
  type NilmukhIconProps,
} from "@/components/shared/NilmukhIcons";
import { useProductDetailScrollChrome } from "@/hooks/useProductDetailScrollChrome";
import { cn } from "@/lib/utils";

function isNavActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

type TabLinkProps = {
  href: string;
  label: string;
  icon: ComponentType<NilmukhIconProps>;
  active: boolean;
};

function TabLink({ href, label, icon: Icon, active }: TabLinkProps) {
  return (
    <Link
      prefetch={false}
      href={href}
      aria-label={label}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group relative flex min-w-0 flex-1 flex-col items-center justify-center py-2 transition-colors duration-200",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6830]/40 focus-visible:ring-offset-1",
        active ? "text-[#161616]" : "text-neutral-500",
      )}
    >
      <span
        className={cn(
          "flex size-10 items-center justify-center rounded-full transition-all duration-200",
          active
            ? "bg-gradient-to-b from-[#FAF7F2] to-[#F3ECE0] text-[#8C6830] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_2px_6px_rgba(140,104,48,0.12)] ring-1 ring-[#EFE9DF]"
            : "group-active:scale-95 group-hover:bg-[#FAF7F2]",
        )}
      >
        <Icon
          className={cn(
            "size-[21px] transition-transform duration-200",
            !active && "group-hover:scale-105 group-hover:text-[#161616]",
          )}
          strokeWidth={active ? 2.1 : 1.6}
        />
      </span>
      {/* <span
        className={cn(
          "text-[10px] leading-none tracking-wide transition-colors duration-200",
          active
            ? "font-semibold text-[#161616]"
            : "font-medium group-hover:text-[#161616]",
        )}
      >
        {label}
      </span> */}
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
      <div className="pointer-events-auto mx-auto max-w-lg rounded-[22px] border border-[#EFE9DF] bg-white/95 shadow-[0_12px_32px_rgba(22,22,22,0.10),0_2px_6px_rgba(140,104,48,0.08),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-xl">
        <div className="flex items-center px-2 py-1">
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

          {/* Center elevated 3D Search button */}
          <div className="relative flex min-w-0 flex-1 flex-col items-center justify-center">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search"
              className={cn(
                "group relative -mt-6 flex size-[3.5rem] items-center justify-center rounded-full",
                "bg-gradient-to-b from-[#2A2825] via-[#161616] to-[#0B0B0B] text-[#FAF7F2]",
                "ring-[5px] ring-[#FAF7F2] shadow-[0_12px_24px_rgba(22,22,22,0.32),0_4px_10px_rgba(140,104,48,0.22),inset_0_1.5px_1px_rgba(255,255,255,0.22)]",
                "transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0.5 active:scale-95",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6830] focus-visible:ring-offset-2",
              )}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-[2px] rounded-full border border-[#D4AF67]/25"
              />
              <Search className="relative size-[21px] text-[#FAF7F2] transition-transform duration-200 group-hover:scale-105" strokeWidth={1.9} />
            </button>
            {/* <span className="pb-0.5 text-[10px] font-semibold leading-none tracking-wide text-[#8C6830]">
              Search
            </span> */}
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
