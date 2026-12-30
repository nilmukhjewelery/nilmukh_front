"use client";

import Link from "next/link";
import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useHeaderScroll } from "@/hooks/useHeaderScroll";
import {
  NilmukhChevronDownIcon as ChevronDown,
  NilmukhChevronRightIcon as ChevronRight,
  NilmukhMenuIcon as Menu,
  NilmukhCloseIcon as X,
} from "@/components/shared/NilmukhIcons";
import {
  FacebookIcon,
  InstagramIcon,
  WhatsAppIcon,
} from "@/components/shared/SocialIcons";
import { NilmukhLogo } from "@/components/shared/NilmukhLogo";
import { MobileSearchPanel } from "@/components/shared/MobileSearchPanel";
import { AccountNavLink } from "@/components/shared/AccountNavLink";
import { CartNavLink } from "@/components/shared/CartNavLink";
import { WishlistNavLink } from "@/components/shared/WishlistNavLink";
import { HeaderSearchBar } from "@/components/shared/HeaderSearchBar";
import { HeaderMobileBottomNav } from "@/components/shared/HeaderMobileNav";
import { CollectionNavItem } from "@/components/category/CollectionNavItem";
import { CollectionNavMegaMenu } from "@/components/category/CollectionNavMegaMenu";
import { useGetCollectionNavFiltered } from "@/hooks/useProductCategory";
import { buildWhatsAppSendUrl } from "@/lib/storeContact";
import { cn } from "@/lib/utils";

const WHATSAPP_HREF = buildWhatsAppSendUrl();

type NavItem = {
  label: string;
  href: string;
  /** shows a small chevron next to the label (like "Fine Silver ⌄") */
  hasChevron?: boolean;
};

/* const PRIMARY_NAV_ITEMS: readonly NavItem[] = [
  { label: "New Arrivals", href: "/new-arrivals" },
  { label: "Best Sellers", href: "/shop?sort_by=best_seller" },
  { label: "Earrings", href: "/shop?category=earrings" },
  { label: "Necklaces", href: "/shop?category=necklaces" },
  { label: "Rings", href: "/shop?category=rings" },
  { label: "Bracelets", href: "/shop?category=bracelets" },
  { label: "Gifting", href: "/shop?collection=gifting" },
  { label: "About Us", href: "/about" },
]; */

const PRIMARY_NAV_ITEMS: readonly NavItem[] = [
  { label: "New Arrivals", href: "/new-arrivals" },
  { label: "Best Sellers", href: "/shop?sort_by=best_seller" },
  { label: "Earrings", href: "/shop?category=earrings" },
  { label: "Necklaces", href: "/shop?category=necklaces" },
  { label: "Pendants", href: "/shop?category=pendants" },
  { label: "Handwear / Bracelets", href: "/shop?category=bracelets" },
  { label: "Gifting", href: "/shop?collection=gifting" },
  { label: "About Us", href: "/about" },
];

const SOCIAL_LINKS = [
  { href: "https://www.instagram.com/nilmukh.jewellery?bqrl=MWNiNjJzdzd1cmE2eA==", label: "Instagram", icon: InstagramIcon },
  { href: "https://www.facebook.com/share/1VRMDfhWPv/?mibextid=wwXIfr", label: "Facebook", icon: FacebookIcon },
] as const;

function normalizePathname(pathname: string | null): string {
  return pathname ?? "/";
}

function isNavItemActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  const [baseHref] = href.split("?");
  return pathname === baseHref || pathname.startsWith(`${baseHref}/`);
}

function SocialIcons({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center justify-center gap-4", className)}>
      {SOCIAL_LINKS.map(({ href, label, icon: Icon }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          className="text-neutral-500 transition-colors hover:text-neutral-900"
        >
          <Icon className="size-4" strokeWidth={1.5} />
        </a>
      ))}
    </div>
  );
}

/* ─────────────────────────── Desktop nav ─────────────────────────── */

type DesktopNavProps = {
  openType: string | null;
  onOpenType: (slug: string) => void;
  onCloseType: () => void;
};

function DesktopNav({ openType, onOpenType, onCloseType }: DesktopNavProps) {
  const pathname = normalizePathname(usePathname());
  const searchParams = useSearchParams();
  const sortParam = searchParams.get("sort_by") ?? "";
  const categoryParam = searchParams.get("category") ?? "";
  const collectionParam = searchParams.get("collection") ?? "";

  const { data: typeNav = [], isLoading: typesLoading } = useGetCollectionNavFiltered();

  const collectionsItem = useMemo(
    () => typeNav.find((t) => t.slug.toLowerCase() === "women") || typeNav[0],
    [typeNav],
  );

  return (
    <nav
      className="flex min-w-0 flex-1 items-center justify-center gap-x-1 overflow-x-auto eyoliz-scrollbar-hide"
      aria-label="Main navigation"
    >
      {PRIMARY_NAV_ITEMS.map((item) => {
        let isActive = false;
        if (item.href === "/new-arrivals") {
          isActive = pathname === "/new-arrivals";
        } else if (item.href.includes("sort_by=best_seller")) {
          isActive = pathname === "/shop" && sortParam === "best_seller";
        } else if (item.href.includes("category=")) {
          const cat = item.href.split("category=")[1];
          isActive = pathname === "/shop" && categoryParam === cat;
        } else if (item.href.includes("collection=gifting")) {
          isActive = pathname === "/shop" && collectionParam === "gifting";
        } else {
          isActive = isNavItemActive(pathname, item.href);
        }

        return (
          <Link
            prefetch={false}
            key={item.label}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap px-3.5 py-3 text-[14px] transition-colors duration-200 xl:px-4.5",
              isActive
                ? "font-semibold text-[#161616]"
                : "font-medium text-neutral-700 hover:text-[#161616]",
            )}
          >
            <span>{item.label}</span>
            {item.hasChevron && <ChevronDown className="size-3.5 text-neutral-600" strokeWidth={2} />}
            <span
              aria-hidden="true"
              className={cn(
                "absolute inset-x-3.5 bottom-0 h-[2px] rounded-full bg-[#8C6830] transition-opacity duration-200 xl:inset-x-4.5",
                isActive ? "opacity-100" : "opacity-0",
              )}
            />
          </Link>
        );
      })}

      {collectionsItem ? (
        <CollectionNavItem
          key={collectionsItem.id}
          item={collectionsItem}
          isActive={isNavItemActive(pathname, collectionsItem.href)}
          open={openType === collectionsItem.slug}
          onOpen={() => onOpenType(collectionsItem.slug)}
          onClose={onCloseType}
        />
      ) : typesLoading ? (
        <NilmukhLoader className="mx-2 size-4 text-neutral-400"/>
      ) : null}
    </nav>
  );
}

function DesktopTypeMegaMenu({
  openType,
  onClose,
}: {
  openType: string | null;
  onClose: () => void;
}) {
  const pathname = normalizePathname(usePathname());
  const { data: typeNav = [] } = useGetCollectionNavFiltered();
  const active = typeNav.find((item) => item.slug === openType);
  if (!active) return null;

  return (
    <CollectionNavMegaMenu
      item={active}
      open={!!openType}
      pathname={pathname}
      onClose={onClose}
    />
  );
}

/* ─────────────────────────── Header ─────────────────────────── */

export function Header() {
  const pathname = normalizePathname(usePathname());
  const headerRef = useRef<HTMLElement>(null);
  const { headerVisible } = useHeaderScroll();
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openType, setOpenType] = useState<string | null>(null);

  const closeMobileSearch = useCallback(() => setMobileSearchOpen(false), []);
  const closeTypeMenu = () => setOpenType(null);

  useEffect(() => {
    if (!headerVisible) setOpenType(null);
  }, [headerVisible]);

  useEffect(() => {
    if (!openType) return;
    const onOutside = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        closeTypeMenu();
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, [openType]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  return (
    <>
      <header
        ref={headerRef}
        className={cn(
          "font-header sticky top-0 z-[100] w-full bg-white transition-transform duration-300 ease-in-out",
          !headerVisible && "-translate-y-full",
        )}
        onMouseLeave={(event) => {
          const related = event.relatedTarget;
          if (!(related instanceof Node) || !headerRef.current?.contains(related)) {
            closeTypeMenu();
          }
        }}
      >
        {/* Top announcement strip */}
        <div className="bg-[#161616] px-4 py-1.5 text-center text-[11px] font-medium tracking-[0.08em] text-[#FAF7F2]">
          {/* <span>18k Gold Plated &amp; Anti-Tarnish Jewellery</span>
          <span className="mx-2 hidden text-[#D4AF67] sm:inline">•</span>
          <span className="hidden sm:inline">Complimentary Insured Shipping Above ₹1,000</span> */}
          <span>Anti-Tarnish Stainless Steel</span>
          <span className="mx-2 hidden text-[#D4AF67] sm:inline">•</span>
          <span className="hidden sm:inline">Free Shipping Above ₹1,000</span>
          <span className="mx-2 hidden text-[#D4AF67] md:inline">•</span>
          <span className="hidden md:inline">Prepaid Orders Only</span>
        </div>

        <div className="border-b border-[#EFE9DF] bg-white">
          {/* ───────── Row 1: logo · search · actions ───────── */}
          <div className="site-container">
            {/* Desktop */}
            <div className="hidden items-center gap-6 py-3.5 lg:flex">
              <Link
                prefetch={false}
                href="/"
                aria-label="nilmukh home"
                className="flex shrink-0 items-center transition-opacity hover:opacity-90"
              >
                <NilmukhLogo
                  priority
                  className="h-11 w-auto max-w-[200px] object-contain object-left xl:h-13 xl:max-w-[230px]"
                />
              </Link>

              {/* Wide search, left-aligned beside the logo */}
              <div className="w-full max-w-[640px] flex-1">
                <HeaderSearchBar inputClassName="h-10.5 text-[13.5px]" />
              </div>

              <div className="ml-auto flex shrink-0 items-center gap-2 xl:gap-2.5">
                <WishlistNavLink />
                <AccountNavLink layout="icon" />
                <CartNavLink />
              </div>
            </div>

            {/* Mobile / Tablet */}
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 py-2 lg:hidden">
              <div className="flex items-center justify-start">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  className="flex size-10 items-center justify-center rounded-full text-[#161616] transition-colors hover:bg-[#FAF7F2]"
                  aria-label="Open navigation menu"
                >
                  <Menu className="size-5" strokeWidth={1.75} />
                </button>
              </div>

              <Link
                prefetch={false}
                href="/"
                aria-label="nilmukh home"
                className="flex items-center justify-center transition-opacity hover:opacity-90"
              >
                <NilmukhLogo
                  variant="mark"
                  priority
                  className="h-11 w-auto object-contain sm:h-12"
                />
              </Link>

              <div className="flex items-center justify-end gap-0.5">
                <WishlistNavLink />
                <CartNavLink />
              </div>
            </div>
          </div>

          {/* ───────── Row 2: centered nav on white ───────── */}
          <div className="relative hidden border-t border-[#F4EFE6] bg-white lg:block">
            <div className="site-container relative">
              <Suspense
                fallback={
                  <div className="flex w-full items-center justify-center py-3">
                    <NilmukhLoader className="size-4 text-neutral-400"/>
                  </div>
                }
              >
                <DesktopNav
                  openType={openType}
                  onOpenType={setOpenType}
                  onCloseType={closeTypeMenu}
                />
              </Suspense>

              <DesktopTypeMegaMenu openType={openType} onClose={closeTypeMenu} />
            </div>
          </div>
        </div>
      </header>

      {/* ───────── Mobile drawer ───────── */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-[110] flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />

          <div className="relative z-10 flex h-full w-[82vw] max-w-sm flex-col bg-white">
            <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
              <NilmukhLogo className="h-8 w-auto max-w-[130px] object-contain" />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="flex size-8 items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
                aria-label="Close menu"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4 eyoliz-scrollbar-hide">
              <div className="divide-y divide-neutral-100">
                {PRIMARY_NAV_ITEMS.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between py-3.5 text-[15px] font-medium text-neutral-900"
                  >
                    <span>{item.label}</span>
                    <ChevronRight className="size-4 text-neutral-400" />
                  </Link>
                ))}
              </div>

              <div className="mt-6 border-t border-neutral-100 pt-4">
                <p className="text-xs font-semibold text-neutral-500">Customer care</p>
                <div className="mt-2 space-y-2.5 text-sm text-neutral-700">
                  <Link href="/faq" onClick={() => setMobileMenuOpen(false)} className="block py-1 hover:text-black">
                    Frequently Asked Questions
                  </Link>
                  <Link href="/shipping-policy" onClick={() => setMobileMenuOpen(false)} className="block py-1 hover:text-black">
                    Shipping & Delivery
                  </Link>
                  <Link href="/refund-policy" onClick={() => setMobileMenuOpen(false)} className="block py-1 hover:text-black">
                    Returns & Exchanges
                  </Link>
                  <a
                    href={WHATSAPP_HREF}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 py-1 font-medium text-neutral-900"
                  >
                    <WhatsAppIcon className="size-4" />
                    Chat with us on WhatsApp
                  </a>
                </div>
              </div>
            </div>

            <div className="space-y-3 border-t border-neutral-100 p-4 text-center">
              <SocialIcons />
              {/* <p className="text-[11px] text-neutral-500">
                Min Order Amount ₹1,000 | All India Shipping
              </p> */}
              <p className="text-[11px] text-neutral-500">
                Free Shipping Above ₹1,000 | Prepaid Orders Across India
              </p>
            </div>
          </div>
        </div>
      )}

      <MobileSearchPanel open={mobileSearchOpen} onClose={closeMobileSearch} />
      <HeaderMobileBottomNav onOpenSearch={() => setMobileSearchOpen(true)} />
    </>
  );
}