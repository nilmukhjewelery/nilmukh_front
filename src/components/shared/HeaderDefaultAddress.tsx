"use client";

import { useRouter } from "next/navigation";
import {
  NilmukhPinIcon as MapPin,
} from "@/components/shared/NilmukhIcons";
import { ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { useGetMyAddresses } from "@/hooks/useCustomerAddress";
import {
  formatDefaultAddressSummary,
  getDefaultCustomerAddress,
} from "@/lib/formatCustomerAddress";
import { useAuth } from "@/provider/AuthProvider";
import { cn } from "@/lib/utils";

type HeaderDefaultAddressProps = {
  className?: string;
  layout?: "inline" | "bar";
};

/**
 * Show default delivery address from GET /ecommerce/addresses (shared with cart).
 * Does NOT call /addresses/party/:id — that runs on the addresses page after click.
 */
export function HeaderDefaultAddress({
  className,
  layout = "inline",
}: HeaderDefaultAddressProps) {
  const router = useRouter();
  const { user, hydrated, isAuthenticated } = useAuth();
  const { data: addresses = [], isLoading } = useGetMyAddresses(
    hydrated && isAuthenticated,
  );
  const defaultAddress = getDefaultCustomerAddress(addresses);
  const isBar = layout === "bar";

  const rootClass = cn(
    "group flex items-center gap-2.5 text-left transition-colors",
    isBar
      ? "w-full max-w-none rounded-lg py-0.5 hover:bg-eyoliz-champagne/40"
      : "max-w-[min(100%,360px)] rounded-lg px-1.5 py-1 hover:bg-eyoliz-champagne/50",
    className,
  );

  const contentClass = cn("min-w-0 flex-1 text-left", isBar && "pr-1");

  if (!hydrated) {
    return (
      <div
        className={cn(
          "animate-pulse rounded-lg bg-eyoliz-champagne/45",
          isBar ? "h-10 w-full" : "h-8 w-36",
          className,
        )}
        aria-hidden="true"
      />
    );
  }

  if (!isAuthenticated) {
    return (
      <button
        type="button"
        onClick={() => toast.error("Please login first")}
        className={rootClass}
      >
        <MapPin className="size-5 shrink-0 text-eyoliz-gold-dark" strokeWidth={1.5} />
        <div className={contentClass}>
          <p className="text-[11px] leading-none text-eyoliz-black/45">Delivery</p>
          <p className="mt-1 truncate text-sm font-medium text-eyoliz-black group-hover:text-eyoliz-gold-dark">
            Login to set location
          </p>
        </div>
        <ChevronRight className="size-4 shrink-0 text-eyoliz-black/35" strokeWidth={1.5} />
      </button>
    );
  }

  const title = defaultAddress
    ? `Deliver to ${defaultAddress.full_name || user?.name || "you"}`
    : "Delivery location";
  const summary = isLoading
    ? "Loading address…"
    : defaultAddress
      ? formatDefaultAddressSummary(defaultAddress)
      : "Select delivery address";

  return (
    <button
      type="button"
      onClick={() => router.push("/account/addresses")}
      className={rootClass}
      aria-label="Open delivery addresses"
    >
      <MapPin className="size-5 shrink-0 text-eyoliz-gold-dark" strokeWidth={1.5} />
      <div className={contentClass}>
        <p className="truncate text-[11px] leading-none text-eyoliz-black/45">{title}</p>
        <p className="mt-1 truncate text-sm font-medium text-eyoliz-black group-hover:text-eyoliz-gold-dark">
          {summary}
        </p>
      </div>
      <ChevronRight className="size-4 shrink-0 text-eyoliz-black/35" strokeWidth={1.5} />
    </button>
  );
}
