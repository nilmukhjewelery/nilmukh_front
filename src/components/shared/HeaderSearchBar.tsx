"use client";

import { SearchAutocomplete } from "@/components/shared/SearchAutocomplete";
import { cn } from "@/lib/utils";

type HeaderSearchBarProps = {
  className?: string;
  inputClassName?: string;
};

export function HeaderSearchBar({
  className,
  inputClassName,
}: HeaderSearchBarProps) {
  return (
    <SearchAutocomplete
      className={cn(className)}
      inputClassName={cn(inputClassName)}
    />
  );
}
