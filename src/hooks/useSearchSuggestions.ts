import { useQuery } from "@tanstack/react-query";
import { listSearchSuggestionsAPI } from "@/services/api/searchAPI";
import { requireStoreId } from "@/lib/storeConfig";

export const searchKeys = {
  suggestions: (q: string) => ["search", "suggestions", q] as const,
};

export function useSearchSuggestions(
  query: string,
  options?: { enabled?: boolean; limit?: number },
) {
  const storeId = requireStoreId();
  const trimmed = query.trim();
  const enabled = (options?.enabled ?? true) && trimmed.length >= 2;

  return useQuery({
    queryKey: searchKeys.suggestions(trimmed),
    queryFn: () =>
      listSearchSuggestionsAPI(storeId, trimmed, options?.limit ?? 8),
    enabled: enabled && !!storeId,
    staleTime: 30_000,
    placeholderData: (prev) => prev,
  });
}
