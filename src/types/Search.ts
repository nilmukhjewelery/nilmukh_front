export type SearchSuggestion = {
  id: string;
  slug: string;
  label: string;
  category_name: string | null;
  image: string | null;
  score?: number;
};
