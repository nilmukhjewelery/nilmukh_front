"use client";

import { useCallback, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  MOBILE_SEARCH_HISTORY_KEY,
  SearchAutocomplete,
} from "@/components/shared/SearchAutocomplete";

type MobileSearchPanelProps = {
  open: boolean;
  onClose: () => void;
};

function historyHasMobileSearch(): boolean {
  if (typeof window === "undefined") return false;
  const state = window.history.state as Record<string, unknown> | null;
  return Boolean(state?.[MOBILE_SEARCH_HISTORY_KEY]);
}

export function MobileSearchPanel({ open, onClose }: MobileSearchPanelProps) {
  useEffect(() => {
    if (!open) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    if (!historyHasMobileSearch()) {
      const prev = (window.history.state as Record<string, unknown> | null) ?? {};
      window.history.pushState({ ...prev, [MOBILE_SEARCH_HISTORY_KEY]: true }, "");
    }

    const onPopState = () => {
      onClose();
    };
    window.addEventListener("popstate", onPopState);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("popstate", onPopState);
    };
  }, [open, onClose]);

  /** Back arrow / Escape / system back — leave the search overlay via history. */
  const handleBack = useCallback(() => {
    if (historyHasMobileSearch()) {
      window.history.back();
      return;
    }
    onClose();
  }, [onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[210] flex flex-col bg-eyoliz-white lg:hidden">
      <div className="flex min-h-0 flex-1 flex-col px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <SearchAutocomplete
          variant="mobile"
          autoFocus
          showCloseButton
          onClose={handleBack}
          onDismiss={onClose}
          inputClassName="h-11"
          className="min-h-0 flex-1"
        />
      </div>
    </div>,
    document.body,
  );
}
