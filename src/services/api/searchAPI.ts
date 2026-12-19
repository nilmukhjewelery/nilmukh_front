import httpRequest from "../httpRequest";
import type { SearchSuggestion } from "@/types/Search";

const API_BASE = "/ecommerce/search/suggestions";

export const listSearchSuggestionsAPI = (
  storeId: string,
  q: string,
  limit = 8,
) =>
  httpRequest<SearchSuggestion[]>({
    method: "GET",
    url: API_BASE,
    params: { store_id: storeId, q, limit },
  });
