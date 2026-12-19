"use client";

import { useEffect, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

type HeaderDropdownPanelProps = {
  open: boolean;
  panelTop: number;
  panelRight: number;
  overlayTop: number;
  panelRef: RefObject<HTMLDivElement | null>;
  onClose: () => void;
  children: ReactNode;
  className?: string;
};

export function HeaderDropdownPanel({
  open,
  panelTop,
  panelRight,
  overlayTop,
  panelRef,
  onClose,
  children,
  className,
}: HeaderDropdownPanelProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!open || !mounted) return null;

  return createPortal(
    <>
      <button
        type="button"
        aria-label="Close menu"
        data-header-dropdown-overlay=""
        className="fixed inset-x-0 bottom-0 z-[200] cursor-default bg-eyoliz-black/60"
        style={{ top: overlayTop }}
        onMouseDown={(event) => {
          event.preventDefault();
          onClose();
        }}
      />

      <div
        ref={panelRef}
        className={cn(
          "pointer-events-auto fixed z-[210] overflow-hidden rounded-xl border border-eyoliz-beige/80 bg-eyoliz-white shadow-[0_24px_60px_rgba(17,17,17,0.18)]",
          "w-[min(calc(100vw-2rem),16rem)] sm:w-80",
          className,
        )}
        style={{ top: panelTop, right: panelRight }}
      >
        {children}
      </div>
    </>,
    document.body,
  );
}

/** @deprecated use HeaderDropdownPanel */
export const MobileHeaderDropdownPanel = HeaderDropdownPanel;
