export function buildSearchUrl(query: string): string {
  const trimmed = query.trim();
  if (!trimmed) return "/search";
  return `/search?q=${encodeURIComponent(trimmed)}`;
}
