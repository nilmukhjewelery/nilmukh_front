"use client";

import type { CollectionNavItem } from "@/types/ProductCategory";
import {
  NilmukhChevronDownIcon as ChevronDown,
} from "@/components/shared/NilmukhIcons";
import { cn } from "@/lib/utils";

type CollectionNavItemProps = {
  item: CollectionNavItem;
  isActive: boolean;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
};

export function CollectionNavItem({
  item,
  isActive,
  open,
  onOpen,
  onClose,
}: CollectionNavItemProps) {
  const handleToggle = () => {
    if (open) {
      onClose();
      return;
    }
    onOpen();
  };

  return (
    <div className="relative shrink-0" onMouseEnter={onOpen}>
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        aria-current={isActive ? "page" : undefined}
        onClick={handleToggle}
        className={cn(
          "inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors xl:px-4 xl:text-xs",
          open || isActive
            ? "bg-eyoliz-gold-dark text-white"
            : "text-eyoliz-black/70 hover:bg-eyoliz-champagne hover:text-eyoliz-gold-dark",
        )}
      >
        {item.label}
        <ChevronDown
          className={cn(
            "size-3.5 transition-transform duration-200",
            open && "-rotate-180",
          )}
          strokeWidth={1.75}
        />
      </button>
    </div>
  );
}
