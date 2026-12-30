"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  NilmukhChevronDownIcon as ChevronDown,
  NilmukhSearchIcon as Search,
} from "@/components/shared/NilmukhIcons";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export type FilterComboboxOption = {
  value: string;
  label: string;
};

type FilterComboboxProps = {
  id?: string;
  label: string;
  placeholder: string;
  allLabel?: string;
  value: string;
  options: FilterComboboxOption[];
  onChange: (value: string) => void;
  disabled?: boolean;
  emptyMessage?: string;
  className?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function FilterCombobox({
  id,
  label,
  placeholder,
  allLabel = "All",
  value,
  options,
  onChange,
  disabled = false,
  emptyMessage = "No options found.",
  className,
  open: openProp,
  onOpenChange,
}: FilterComboboxProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [openUncontrolled, setOpenUncontrolled] = useState(false);
  const [query, setQuery] = useState("");

  const isControlled = openProp !== undefined;
  const open = isControlled ? openProp : openUncontrolled;

  const setOpen = (nextOpen: boolean) => {
    if (!isControlled) {
      setOpenUncontrolled(nextOpen);
    }
    onOpenChange?.(nextOpen);
    if (!nextOpen) setQuery("");
  };

  const selectedLabel =
    options.find((option) => option.value === value)?.label ?? placeholder;

  const filteredOptions = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return options;
    return options.filter((option) =>
      option.label.toLowerCase().includes(normalizedQuery),
    );
  }, [options, query]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (target && rootRef.current && !rootRef.current.contains(target)) {
        setOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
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
    setOpen(!open);
  };

  const handleSelect = (nextValue: string) => {
    onChange(nextValue);
    setOpen(false);
  };

  return (
    <div
      ref={rootRef}
      className={cn("relative min-w-0", open && "z-20", className)}
    >
      <div className="space-y-1">
        <label
          htmlFor={id}
          className="text-[10px] font-medium tracking-[0.14em] text-eyoliz-black/50 uppercase"
        >
          {label}
        </label>

        <button
          id={id}
          type="button"
          disabled={disabled}
          aria-expanded={open}
          aria-haspopup="listbox"
          onClick={handleToggle}
          className={cn(
            "flex h-9 w-full items-center justify-between gap-2 rounded-lg border bg-eyoliz-white px-2.5 text-left text-[13px] text-eyoliz-black outline-none transition-colors",
            open
              ? "border-eyoliz-gold ring-2 ring-eyoliz-gold/25"
              : "border-eyoliz-beige hover:border-eyoliz-gold/60 focus-visible:border-eyoliz-gold focus-visible:ring-2 focus-visible:ring-eyoliz-gold/25",
            "disabled:cursor-not-allowed disabled:opacity-55",
            !value && "text-eyoliz-black/45",
          )}
        >
          <span className="min-w-0 truncate">{selectedLabel}</span>
          <ChevronDown
            className={cn(
              "size-3.5 shrink-0 text-eyoliz-black/40 transition-transform",
              open && "rotate-180",
            )}
            strokeWidth={1.75}
          />
        </button>
      </div>

      {open ? (
        <div className="mt-1.5 overflow-hidden rounded-lg border border-eyoliz-gold/80 bg-eyoliz-white shadow-[0_8px_20px_rgba(17,17,17,0.08)]">
          <div className="flex items-center gap-2 border-b border-eyoliz-beige/80 px-2.5 py-2">
            <Search className="size-3.5 shrink-0 text-eyoliz-black/35" strokeWidth={1.75} />
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={`Search ${label.toLowerCase()}...`}
              className="min-w-0 flex-1 bg-transparent text-[13px] text-eyoliz-black outline-none placeholder:text-eyoliz-black/35"
              autoFocus
            />
          </div>

          <ul
            role="listbox"
            className="max-h-40 overflow-y-auto overscroll-y-contain py-1 [-webkit-overflow-scrolling:touch]"
          >
            <li>
              <button
                type="button"
                role="option"
                aria-selected={!value}
                onClick={() => handleSelect("")}
                className={cn(
                  "flex w-full items-center justify-between gap-2 px-2.5 py-2 text-left text-[13px] transition-colors hover:bg-eyoliz-champagne/50",
                  !value && "bg-eyoliz-champagne/35 font-medium text-eyoliz-black",
                )}
              >
                <span className="truncate">{allLabel}</span>
                {!value ? (
                  <Check className="size-3.5 shrink-0 text-eyoliz-gold-dark" strokeWidth={2} />
                ) : null}
              </button>
            </li>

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
                        "flex w-full items-center justify-between gap-2 px-2.5 py-2 text-left text-[13px] transition-colors hover:bg-eyoliz-champagne/50",
                        isSelected && "bg-eyoliz-champagne/35 font-medium text-eyoliz-black",
                      )}
                    >
                      <span className="truncate">{option.label}</span>
                      {isSelected ? (
                        <Check
                          className="size-3.5 shrink-0 text-eyoliz-gold-dark"
                          strokeWidth={2}
                        />
                      ) : null}
                    </button>
                  </li>
                );
              })
            ) : (
              <li className="px-2.5 py-3 text-center text-xs text-eyoliz-black/45">
                {emptyMessage}
              </li>
            )}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
