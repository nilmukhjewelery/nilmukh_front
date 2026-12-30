"use client";

import { NilmukhHeartIcon as Heart } from "@/components/shared/NilmukhIcons";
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
        "group relative flex size-9 shrink-0 items-center justify-center rounded-full border border-[#EFE9DF] bg-white text-[#161616] transition-all duration-200 hover:border-[#8C6830]/60 hover:bg-[#FAF7F2] hover:text-[#8C6830]",
        className,
      )}
    >
      <div className="relative flex items-center justify-center">
        <Heart className="size-[18px] transition-transform duration-200 group-hover:scale-105" strokeWidth={1.5} />
        {count > 0 && (
          <span className="absolute -top-2 -right-2.5 flex size-4 items-center justify-center rounded-full bg-[#161616] text-[9px] font-semibold text-white">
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
