import { queryOptions } from '@tanstack/react-query';
import type { SearchResult } from '@/lib/types';

export const searchOptions = (query: string) =>
  queryOptions({
    queryKey: ['search', query],
    queryFn: async ({ signal }) => {
      const response = await fetch(`/api/v1/search?q=${encodeURIComponent(query)}`, { signal });
      if (!response.ok) throw new Error(`Searching failed: ${response.status}`);
      return (await response.json()) as SearchResult[];
    },
    staleTime: 60_000,
  });
