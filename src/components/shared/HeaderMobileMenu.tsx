"use client";

import Link from "next/link";
import {
  NilmukhMenuIcon as Menu,
  NilmukhCloseIcon as X,
} from "@/components/shared/NilmukhIcons";
import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { CollectionMobileNav } from "@/components/shared/CollectionMobileNav";
import { useGetCollectionNavFiltered } from "@/hooks/useProductCategory";
import { PRODUCT_JEWEL_SHAPE_SM } from "@/components/products/productJewelShape";
import { cn } from "@/lib/utils";

type HeaderMobileMenuProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function HeaderMobileMenu({ open, onOpenChange }: HeaderMobileMenuProps) {
  const pathname = usePathname() ?? "/";
  const { data: collectionNav = [], isLoading } = useGetCollectionNavFiltered();

  return (
    <Drawer open={open} onOpenChange={onOpenChange} direction="left">
      <DrawerTrigger asChild>
        <button
          type="button"
          aria-label="Open collections menu"
          className={cn(
            "group flex size-9 shrink-0 p-px transition-all duration-300 lg:hidden",
            PRODUCT_JEWEL_SHAPE_SM,
            open
              ? "bg-eyoliz-gold-dark"
              : "bg-eyoliz-beige/90 hover:bg-eyoliz-gold/60",
          )}
        >
          <span
            className={cn(
              "flex size-full items-center justify-center transition-colors",
              PRODUCT_JEWEL_SHAPE_SM,
              open
                ? "bg-eyoliz-champagne text-eyoliz-gold-dark"
                : "bg-eyoliz-white text-eyoliz-black/70 group-hover:bg-eyoliz-champagne group-hover:text-eyoliz-black",
            )}
          >
            <Menu className="size-[18px]" strokeWidth={1.5} />
          </span>
        </button>
      </DrawerTrigger>

      <DrawerContent>
        <DrawerHeader className="flex flex-row items-center justify-between gap-3 border-b border-eyoliz-beige/80 bg-eyoliz-champagne/25 px-4 py-3.5">
          <div className="min-w-0">
            <p className="text-[10px] font-medium tracking-[0.16em] text-eyoliz-gold-dark uppercase">
              Browse
            </p>
            <DrawerTitle className="mt-0.5 font-mono text-lg tracking-wide text-eyoliz-black">
              Collections
            </DrawerTitle>
          </div>
          <DrawerClose asChild>
            <button
              type="button"
              aria-label="Close menu"
              className={cn(
                "group flex size-8 shrink-0 p-px transition-colors",
                PRODUCT_JEWEL_SHAPE_SM,
                "bg-eyoliz-beige/90 hover:bg-eyoliz-gold/60",
              )}
            >
              <span
                className={cn(
                  "flex size-full items-center justify-center bg-eyoliz-white text-eyoliz-black/60 transition-colors group-hover:bg-eyoliz-champagne group-hover:text-eyoliz-black",
                  PRODUCT_JEWEL_SHAPE_SM,
                )}
              >
                <X className="size-4" strokeWidth={1.75} />
              </span>
            </button>
          </DrawerClose>
        </DrawerHeader>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain px-3 py-3 [-webkit-overflow-scrolling:touch]">
          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-sm text-eyoliz-black/45">
              <NilmukhLoader className="size-4 text-eyoliz-gold-dark"/>
              Loading collections…
            </div>
          ) : collectionNav.length === 0 ? (
            <p className="px-2 py-10 text-center text-sm text-eyoliz-black/45">
              Collections will appear here soon.
            </p>
          ) : (
            <CollectionMobileNav
              items={collectionNav}
              pathname={pathname}
              onNavigate={() => onOpenChange(false)}
            />
          )}

          <div className="mt-3 space-y-1 border-t border-eyoliz-beige/70 pt-3">
            <Link
              prefetch={false}
              href="/about"
              onClick={() => onOpenChange(false)}
              className={cn(
                "flex items-center justify-between rounded-xl border border-eyoliz-beige/80 bg-eyoliz-white px-3.5 py-2.5 text-xs font-medium tracking-wide text-eyoliz-black transition-colors hover:bg-eyoliz-champagne/40",
                pathname === "/about" && "border-eyoliz-gold/60 bg-eyoliz-champagne/40 text-eyoliz-gold-dark font-semibold",
              )}
            >
              <span>About Us</span>
              <ChevronRight className="size-3.5 text-eyoliz-gold-dark" />
            </Link>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
