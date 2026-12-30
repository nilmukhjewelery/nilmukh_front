"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Package } from "lucide-react";
import {
  NilmukhChevronDownIcon as ChevronDown,
  NilmukhPinIcon as MapPin,
  NilmukhUserIcon as User,
} from "@/components/shared/NilmukhIcons";
import { useAuth } from "@/provider/AuthProvider";
import { buildLoginUrl } from "@/lib/authRedirect";
import { confirmLogout } from "@/lib/confirmLogout";
import { formatMobileDisplay } from "@/lib/phoneUtils";
import { AuthLoginModal } from "@/components/account/AuthLoginModal";
import { HeaderDropdownPanel } from "@/components/shared/HeaderDropdownPanel";
import { PRODUCT_JEWEL_SHAPE_SM } from "@/components/products/productJewelShape";
import { useHeaderDropdown } from "@/hooks/useHeaderDropdown";
import { cn } from "@/lib/utils";

const ACCOUNT_LINKS = [
  { href: "/account/profile", label: "Profile", icon: User },
  { href: "/account/orders", label: "My Orders", icon: Package },
  { href: "/account/addresses", label: "My Addresses", icon: MapPin },
] as const;

type AccountNavLinkProps = {
  className?: string;
  layout?: "icon" | "header" | "drawer";
  onClick?: () => void;
};

function getUserInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return `${parts[0].slice(0, 1)}${parts[parts.length - 1].slice(0, 1)}`.toUpperCase();
}

function getUserFirstName(name: string): string {
  return name.trim().split(/\s+/)[0] || "Account";
}

function AccountMenuContent({
  pathname,
  onNavigate,
  onLogout,
  userName,
  userMobile,
}: {
  pathname: string;
  onNavigate?: () => void;
  onLogout: () => void;
  userName: string;
  userMobile: string;
}) {
  return (
    <>
      <div className="border-b border-eyoliz-beige/60 bg-eyoliz-champagne/30 px-4 py-3">
        <p className="truncate text-sm font-medium text-eyoliz-black">{userName}</p>
        <p className="mt-0.5 truncate text-xs text-eyoliz-black/45">
          {formatMobileDisplay(userMobile)}
        </p>
      </div>

      <div className="py-2" role="menu">
        {ACCOUNT_LINKS.map(({ href, label, icon: Icon }) => {
          const isActive =
            pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link 
prefetch={false} 
              key={href}
              href={href}
              role="menuitem"
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 px-4 py-2.5 text-sm transition-colors duration-300",
                isActive
                  ? "bg-eyoliz-champagne/60 font-medium text-eyoliz-gold-dark"
                  : "text-eyoliz-black/75 hover:bg-eyoliz-ivory hover:text-eyoliz-gold-dark",
              )}
            >
              <Icon className="size-4" strokeWidth={1.5} />
              {label}
            </Link>
          );
        })}

        <button
          type="button"
          role="menuitem"
          onClick={onLogout}
          className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-eyoliz-black/75 transition-colors duration-300 hover:bg-red-50 hover:text-red-600"
        >
          <LogOut className="size-4" strokeWidth={1.5} />
          Logout
        </button>
      </div>
    </>
  );
}

function MobileAccountLinks({
  pathname,
  onNavigate,
  onLogout,
}: {
  pathname: string;
  onNavigate?: () => void;
  onLogout: () => void;
}) {
  return (
    <div className="space-y-1">
      {ACCOUNT_LINKS.map(({ href, label, icon: Icon }) => {
        const isActive =
          pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link 
prefetch={false} 
            key={href}
            href={href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
              isActive
                ? "bg-eyoliz-champagne text-eyoliz-gold-dark"
                : "text-eyoliz-black/75 hover:bg-eyoliz-white hover:text-eyoliz-black",
            )}
          >
            <Icon className="size-4" strokeWidth={1.5} />
            {label}
          </Link>
        );
      })}
      <button
        type="button"
        onClick={onLogout}
        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-eyoliz-black/75 transition-colors hover:bg-red-50 hover:text-red-600"
      >
        <LogOut className="size-4" strokeWidth={1.5} />
        Logout
      </button>
    </div>
  );
}

export function AccountNavLink({
  className,
  layout = "icon",
  onClick,
}: AccountNavLinkProps) {
  const router = useRouter();
  const pathname = usePathname() ?? "/";
  const { user, hydrated, isAuthenticated, logout } = useAuth();
  const { containerRef, panelRef, open, panelTop, panelRight, overlayTop, toggle, close } =
    useHeaderDropdown();
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  const isAccountActive =
    pathname.startsWith("/account/profile") ||
    pathname.startsWith("/account/orders") ||
    pathname.startsWith("/account/addresses");

  const loginHref = buildLoginUrl(pathname);

  const handleNavigate = () => {
    close();
    onClick?.();
  };

  const handleLogout = async () => {
    const confirmed = await confirmLogout();
    if (!confirmed) return;

    await logout();
    close();
    onClick?.();
    router.push("/");
  };

  if (!hydrated) {
    return (
      <span
        className={cn(
          "flex items-center justify-center rounded-full text-eyoliz-black/70",
          layout === "drawer" ? "h-9 px-4" : layout === "header" ? "h-9 px-2.5" : "size-9",
          className,
        )}
        aria-hidden="true"
      />
    );
  }

  if (!isAuthenticated || !user) {
    if (layout === "icon") {
      const isActive = pathname.startsWith("/account");
      return (
        <>
          <button
            type="button"
            onClick={() => {
              onClick?.();
              setLoginModalOpen(true);
            }}
            aria-label="Login"
            className={cn(
              "group flex size-9 shrink-0 p-px transition-all duration-300",
              PRODUCT_JEWEL_SHAPE_SM,
              isActive
                ? "bg-eyoliz-gold-dark"
                : "bg-eyoliz-beige/90 hover:bg-eyoliz-gold/60",
              className,
            )}
          >
            <span
              className={cn(
                "flex size-full items-center justify-center transition-colors",
                PRODUCT_JEWEL_SHAPE_SM,
                isActive
                  ? "bg-eyoliz-champagne text-eyoliz-gold-dark"
                  : "bg-eyoliz-white text-eyoliz-black/70 group-hover:bg-eyoliz-champagne group-hover:text-eyoliz-black",
              )}
            >
              <User className="size-[18px]" strokeWidth={1.5} />
            </span>
          </button>
          <AuthLoginModal
            open={loginModalOpen}
            onClose={() => setLoginModalOpen(false)}
          />
        </>
      );
    }

    return (
      <>
        <button
          type="button"
          onClick={() => {
            onClick?.();
            setLoginModalOpen(true);
          }}
          aria-label="Login"
          className={cn(
            "flex items-center justify-center gap-2 rounded-full text-eyoliz-black/70 transition-all duration-300 hover:bg-eyoliz-champagne hover:text-eyoliz-black",
            layout === "drawer" && "h-9 px-4",
            layout === "header" && "h-9 gap-2 px-2.5",
            pathname.startsWith("/account") && "bg-eyoliz-champagne text-eyoliz-black",
            className,
          )}
        >
          <User className="size-[18px]" strokeWidth={1.5} />
          <span className="text-sm font-medium">Login</span>
          {layout === "header" ? (
            <ChevronDown className="size-4 text-eyoliz-black/45" strokeWidth={1.5} />
          ) : null}
        </button>
        <AuthLoginModal
          open={loginModalOpen}
          onClose={() => setLoginModalOpen(false)}
        />
      </>
    );
  }

  if (layout === "drawer") {
    return (
      <div className={cn("w-full space-y-3", className)}>
        <div className="rounded-2xl border border-eyoliz-gold/25 bg-eyoliz-champagne/40 px-4 py-3">
          <p className="text-sm font-medium text-eyoliz-black">{user.name}</p>
          <p className="mt-0.5 text-xs text-eyoliz-black/50">
            {formatMobileDisplay(user.mobile)}
          </p>
        </div>
        <MobileAccountLinks
          pathname={pathname}
          onNavigate={onClick}
          onLogout={handleLogout}
        />
      </div>
    );
  }

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <button
        type="button"
        aria-label={`Account menu for ${user.name}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => toggle()}
        className={cn(
          "group transition-all duration-300",
          layout === "header"
            ? "flex h-9 items-center justify-center gap-2 rounded-full px-2.5 text-eyoliz-black/80 hover:bg-eyoliz-champagne"
            : cn(
                "flex size-9 shrink-0 p-px",
                PRODUCT_JEWEL_SHAPE_SM,
                isAccountActive || open
                  ? "bg-eyoliz-gold-dark drop-shadow-[0_3px_8px_rgba(22,22,22,0.35)]"
                  : "bg-eyoliz-gold/55 hover:bg-eyoliz-gold-dark",
              ),
        )}
      >
        {layout === "header" ? (
          <>
            <User className="size-[18px]" strokeWidth={1.5} />
            <span className="max-w-[88px] truncate text-sm font-medium">
              {getUserFirstName(user.name)}
            </span>
            <ChevronDown className="size-4 text-eyoliz-black/45" strokeWidth={1.5} />
          </>
        ) : (
          <span
            className={cn(
              "flex size-full items-center justify-center text-xs font-semibold tracking-wide transition-colors duration-300",
              PRODUCT_JEWEL_SHAPE_SM,
              isAccountActive || open
                ? "bg-eyoliz-champagne text-eyoliz-gold-dark"
                : "bg-eyoliz-champagne/50 text-eyoliz-black group-hover:bg-eyoliz-champagne",
            )}
          >
            {getUserInitials(user.name)}
          </span>
        )}
      </button>

      <HeaderDropdownPanel
        open={open}
        panelTop={panelTop}
        panelRight={panelRight}
        overlayTop={overlayTop}
        panelRef={panelRef}
        onClose={close}
        className="w-56 sm:w-56"
      >
        <AccountMenuContent
          pathname={pathname}
          onNavigate={handleNavigate}
          onLogout={handleLogout}
          userName={user.name}
          userMobile={user.mobile}
        />
      </HeaderDropdownPanel>
    </div>
  );
}
