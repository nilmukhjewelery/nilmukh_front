"use client";

import Link from "next/link";
import {
  NilmukhChevronRightIcon as ChevronRight,
  NilmukhPinIcon as MapPin,
  NilmukhBagIcon as ShoppingBag,
  NilmukhUserIcon as User,
} from "@/components/shared/NilmukhIcons";
import { useRouter } from "next/navigation";
import type { ComponentType, ReactNode } from "react";
import { Building2, LogOut, Package, Pencil } from "lucide-react";
import { useAuth } from "@/provider/AuthProvider";
import { confirmLogout } from "@/lib/confirmLogout";
import { formatMobileDisplay } from "@/lib/phoneUtils";
import {
  PRODUCT_JEWEL_SHAPE_MD,
  PRODUCT_JEWEL_SHAPE_SM,
} from "@/components/products/productJewelShape";
import { cn } from "@/lib/utils";

function getUserInitial(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "U";
  return trimmed.slice(0, 1).toUpperCase();
}

type HubLink = {
  href: string;
  label: string;
  description?: string;
  icon: ComponentType<{ className?: string; strokeWidth?: number }>;
};

const ACTIVITY_LINKS: HubLink[] = [
  {
    href: "/account/orders",
    label: "My Orders & Tracking",
    icon: Package,
  },
  {
    href: "/account/addresses",
    label: "My Address",
    icon: MapPin,
  },
  {
    href: "/account/profile",
    label: "Profile Edit",
    icon: User,
  },
  {
    href: "/cart",
    label: "Shopping Bag",
    icon: ShoppingBag,
  },
];

function HubSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-2">
      <p className="px-1 text-[10px] font-semibold tracking-[0.16em] text-eyoliz-black/40 uppercase">
        {title}
      </p>
      <div
        className={cn(
          "overflow-hidden border border-eyoliz-beige/70 bg-white",
          PRODUCT_JEWEL_SHAPE_MD,
        )}
      >
        {children}
      </div>
    </section>
  );
}

function HubLinkRow({
  href,
  label,
  description,
  icon: Icon,
  divider,
}: HubLink & { divider?: boolean }) {
  return (
    <Link
      prefetch={false}
      href={href}
      className={cn(
        "flex items-center gap-3 px-3.5 py-3.5 transition-colors hover:bg-eyoliz-champagne/35 active:bg-eyoliz-champagne/50",
        divider && "border-t border-eyoliz-beige/60",
      )}
    >
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center bg-eyoliz-pink/35 text-eyoliz-gold-dark",
          PRODUCT_JEWEL_SHAPE_SM,
        )}
      >
        <Icon className="size-[18px]" strokeWidth={1.6} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[14px] font-medium text-eyoliz-black">
          {label}
        </span>
        {description ? (
          <span className="mt-0.5 block text-[11px] leading-snug text-eyoliz-black/45">
            {description}
          </span>
        ) : null}
      </span>
      <ChevronRight
        className="size-4 shrink-0 text-eyoliz-black/30"
        strokeWidth={1.75}
      />
    </Link>
  );
}

export function AccountHubContent() {
  const router = useRouter();
  const { user, logout } = useAuth();

  if (!user) return null;

  const handleLogout = async () => {
    const confirmed = await confirmLogout();
    if (!confirmed) return;
    await logout();
    router.push("/account");
  };

  return (
    <div className="bg-eyoliz-ivory pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-12">
      <div className="mx-auto max-w-lg px-3 pt-2 sm:px-4 sm:pt-2 lg:max-w-2xl">


        <div
          className={cn(
            "mb-2 flex items-center gap-3 border border-eyoliz-beige/70 bg-white p-3.5 sm:p-4",
            PRODUCT_JEWEL_SHAPE_MD,
          )}
        >
          <span
            className={cn(
              "flex size-14 shrink-0 items-center justify-center bg-eyoliz-pink-deep text-xl font-semibold text-white sm:size-16 sm:text-2xl",
              PRODUCT_JEWEL_SHAPE_SM,
            )}
            aria-hidden
          >
            {getUserInitial(user.name)}
          </span>

          <div className="min-w-0 flex-1">
            <p className="truncate text-base font-semibold text-eyoliz-black sm:text-lg">
              {user.name}
            </p>
            <p className="mt-0.5 truncate text-[12px] text-eyoliz-black/50 sm:text-[13px]">
              {formatMobileDisplay(user.mobile)}
            </p>
            {user.address?.trim() ? (
              <p className="mt-0.5 line-clamp-1 text-[11px] text-eyoliz-black/40">
                {user.address}
              </p>
            ) : null}
          </div>

          <Link
            prefetch={false}
            href="/account/profile"
            aria-label="Edit profile"
            className={cn(
              "group flex size-9 shrink-0 p-px transition-all",
              PRODUCT_JEWEL_SHAPE_SM,
              "bg-eyoliz-beige/90 hover:bg-eyoliz-gold/60",
            )}
          >
            <span
              className={cn(
                "flex size-full items-center justify-center bg-white text-eyoliz-black/60 transition-colors group-hover:bg-eyoliz-champagne group-hover:text-eyoliz-black",
                PRODUCT_JEWEL_SHAPE_SM,
              )}
            >
              <Pencil className="size-3.5" strokeWidth={1.75} />
            </span>
          </Link>
        </div>

        <div className="space-y-4">
          <HubSection title="My Activity">
            {ACTIVITY_LINKS.map((link, index) => (
              <HubLinkRow
                key={link.href}
                {...link}
                divider={index > 0}
              />
            ))}
          </HubSection>

          <HubSection title="Company & Heritage">
            <HubLinkRow
              href="/about"
              label="About nilmukh"
              description="Heritage, GST Verification & Store Location."
              icon={Building2}
            />
          </HubSection>

          <button
            type="button"
            onClick={handleLogout}
            className={cn(
              "flex w-full items-center gap-3 border border-eyoliz-beige/70 bg-white px-3.5 py-3.5 text-left transition-colors hover:bg-red-50",
              PRODUCT_JEWEL_SHAPE_MD,
            )}
          >
            <span
              className={cn(
                "flex size-10 shrink-0 items-center justify-center bg-red-50 text-red-600",
                PRODUCT_JEWEL_SHAPE_SM,
              )}
            >
              <LogOut className="size-[18px]" strokeWidth={1.6} />
            </span>
            <span className="flex-1 text-[14px] font-medium text-red-600">
              Logout
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
