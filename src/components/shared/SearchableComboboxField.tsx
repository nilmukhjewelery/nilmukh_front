"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  NilmukhChevronDownIcon as ChevronDown,
  NilmukhSearchIcon as Search,
} from "@/components/shared/NilmukhIcons";
import { createPortal } from "react-dom";
import { Check } from "lucide-react";
import { authFieldClassName } from "@/components/account/AuthFormField";
import { cn } from "@/lib/utils";

export type SearchableComboboxOption = {
  value: string;
  label: string;
};

type SearchableComboboxFieldProps = {
  id?: string;
  label: string;
  placeholder: string;
  value: string;
  options: SearchableComboboxOption[];
  onChange: (value: string) => void;
  disabled?: boolean;
  emptyMessage?: string;
  className?: string;
  error?: string;
  hint?: string;
};

type PanelPosition = {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
  placement: "bottom" | "top";
};

const PANEL_GAP = 6;
const PANEL_MAX_HEIGHT = 208; // max-h-52
const VIEWPORT_PAD = 8;

export function SearchableComboboxField({
  id,
  label,
  placeholder,
  value,
  options,
  onChange,
  disabled = false,
  emptyMessage = "No options found.",
  className,
  error,
  hint,
}: SearchableComboboxFieldProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const listboxId = `${fieldId}-listbox`;
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [mounted, setMounted] = useState(false);
  const [panelPosition, setPanelPosition] = useState<PanelPosition | null>(null);

  const selectedLabel = useMemo(() => {
    if (!value) return placeholder;
    return options.find((option) => option.value === value)?.label ?? value;
  }, [value, options, placeholder]);

  const filteredOptions = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return options;
    return options.filter((option) =>
      option.label.toLowerCase().includes(normalizedQuery),
    );
  }, [options, query]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useLayoutEffect(() => {
    if (!open) {
      setPanelPosition(null);
      return;
    }

    const updatePosition = () => {
      const trigger = triggerRef.current;
      if (!trigger) return;

      const rect = trigger.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom - VIEWPORT_PAD;
      const spaceAbove = rect.top - VIEWPORT_PAD;
      const placement =
        spaceBelow < Math.min(PANEL_MAX_HEIGHT, 160) && spaceAbove > spaceBelow
          ? "top"
          : "bottom";
      const available =
        placement === "bottom" ? spaceBelow - PANEL_GAP : spaceAbove - PANEL_GAP;

      setPanelPosition({
        top:
          placement === "bottom"
            ? rect.bottom + PANEL_GAP
            : rect.top - PANEL_GAP,
        left: rect.left,
        width: rect.width,
        maxHeight: Math.max(120, Math.min(PANEL_MAX_HEIGHT, available)),
        placement,
      });
    };

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open, filteredOptions.length]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (rootRef.current?.contains(target)) return;
      if (panelRef.current?.contains(target)) return;
      setOpen(false);
      setQuery("");
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        setQuery("");
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const handleToggle = () => {
    if (disabled) return;
    setOpen((prev) => {
      if (prev) setQuery("");
      return !prev;
    });
  };

  const handleSelect = (nextValue: string) => {
    onChange(nextValue);
    setOpen(false);
    setQuery("");
  };

  const panel =
    open && mounted && panelPosition
      ? createPortal(
          <div
            ref={panelRef}
            className="fixed z-[220] overflow-hidden rounded-xl border border-eyoliz-gold/80 bg-white shadow-[0_12px_32px_rgba(17,17,17,0.12)]"
            style={{
              top: panelPosition.top,
              left: panelPosition.left,
              width: panelPosition.width,
              transform:
                panelPosition.placement === "top"
                  ? "translateY(-100%)"
                  : undefined,
            }}
          >
            <div className="flex items-center gap-2 border-b border-eyoliz-beige/80 px-3 py-2.5">
              <Search
                className="size-4 shrink-0 text-eyoliz-black/35"
                strokeWidth={1.75}
              />
              <input
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={`Search ${label.toLowerCase()}…`}
                className="min-w-0 flex-1 bg-transparent text-sm text-eyoliz-black outline-none placeholder:text-eyoliz-black/35"
                autoFocus
              />
            </div>

            <ul
              id={listboxId}
              role="listbox"
              className="overflow-y-auto overscroll-y-contain py-1 [-webkit-overflow-scrolling:touch]"
              style={{ maxHeight: panelPosition.maxHeight }}
            >
              {filteredOptions.length > 0 ? (
                filteredOptions.map((option) => {
                  const isSelected = value === option.value;

                  return (
                    <li key={option.value}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => handleSelect(option.value)}
                        className={cn(
                          "flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-sm transition-colors hover:bg-eyoliz-champagne/50",
                          isSelected &&
                            "bg-eyoliz-champagne/35 font-medium text-eyoliz-black",
                        )}
                      >
                        <span className="truncate">{option.label}</span>
                        {isSelected ? (
                          <Check
                            className="size-4 shrink-0 text-eyoliz-gold-dark"
                            strokeWidth={2}
                          />
                        ) : null}
                      </button>
                    </li>
                  );
                })
              ) : (
                <li className="px-3 py-4 text-center text-xs text-eyoliz-black/45">
                  {emptyMessage}
                </li>
              )}
            </ul>
          </div>,
          document.body,
        )
      : null;

  return (
    <div ref={rootRef} className={cn("relative min-w-0", className)}>
      <div className="space-y-2">
        <label
          htmlFor={fieldId}
          className="block text-[10px] font-medium tracking-[0.12em] text-eyoliz-black/65 uppercase"
        >
          {label}
        </label>

        <button
          ref={triggerRef}
          id={fieldId}
          type="button"
          disabled={disabled}
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-haspopup="listbox"
          onClick={handleToggle}
          className={cn(
            authFieldClassName,
            "flex items-center justify-between gap-2 text-left",
            open && "border-eyoliz-gold bg-white",
            disabled && "cursor-not-allowed opacity-55",
            !value && "text-eyoliz-black/35",
          )}
        >
          <span className="min-w-0 truncate">{selectedLabel}</span>
          <ChevronDown
            className={cn(
              "size-4 shrink-0 text-eyoliz-black/40 transition-transform",
              open && "rotate-180",
            )}
            strokeWidth={1.75}
          />
        </button>
      </div>

      {panel}

      {hint && !error ? (
        <p className="mt-2 text-xs text-eyoliz-black/45">{hint}</p>
      ) : null}
      {error ? <p className="mt-2 text-xs text-red-600">{error}</p> : null}
    </div>
  );
}
