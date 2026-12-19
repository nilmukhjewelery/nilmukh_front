"use client";

import { Heart } from "lucide-react";
import { useWishlist } from "@/provider/WishlistProvider";
import { cn } from "@/lib/utils";

type WishlistNavLinkProps = {
  className?: string;
  showLabel?: boolean;
};

export function WishlistNavLink({ className, showLabel = false }: WishlistNavLinkProps) {
  const { count, openDrawer } = useWishlist();

  return (
    <button
      type="button"
      onClick={openDrawer}
      aria-label={`Open Wishlist (${count} items)`}
      className={cn(
        "group relative flex items-center justify-center p-2 text-[#161616] transition-colors hover:text-[#8C6830]",
        className,
      )}
    >
      <div className="relative flex items-center justify-center">
        <Heart className="size-5 transition-transform duration-200 group-hover:scale-110" strokeWidth={1.5} />
        {count > 0 && (
          <span className="absolute -top-1.5 -right-2 flex size-4 items-center justify-center rounded-full bg-[#161616] text-[9px] font-semibold text-white">
            {count > 9 ? "9+" : count}
          </span>
        )}
      </div>
      {showLabel && (
        <span className="ml-1.5 text-xs font-medium uppercase tracking-wider">
          Wishlist
        </span>
      )}
    </button>
  );
}
