import { useQuery } from '@apollo/client';
import { useEffect, useState } from 'react';

import { GET_RECENT_PAGES, SEARCH_PAGES } from '~/graphql/queries/page';
import type { PageHit } from '~/interfaces/page.interface';

const SEARCH_DELAY = 150;

/** Pages whose title matches `text` once typing pauses, or the recently opened ones while it's empty. */
export function usePageSearch(text: string) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setQuery(text.trim()), SEARCH_DELAY);
    return () => clearTimeout(timer);
  }, [text]);

  const recent = useQuery<{ recentPages: PageHit[] }>(GET_RECENT_PAGES, {
    skip: Boolean(query),
    fetchPolicy: 'cache-and-network',
  });
  const search = useQuery<{ searchPages: PageHit[] }>(SEARCH_PAGES, {
    variables: { query },
    skip: !query,
    fetchPolicy: 'cache-and-network',
  });
  const { loading, error } = query ? search : recent;

  return {
    /** What `hits` are for; lags behind `text`. */
    query,
    hits: (query ? search.data?.searchPages : recent.data?.recentPages) ?? [],
    loading: loading || query !== text.trim(),
    error,
  };
}
