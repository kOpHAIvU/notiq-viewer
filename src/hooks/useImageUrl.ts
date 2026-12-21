import { useEffect, useState } from 'react';

import { resolveImageUrl } from '~/services/assetUrls';

type ImageUrl =
  { status: 'loading'; src: null } | { status: 'unavailable'; src: null } | { status: 'ready'; src: string };

/** The URL to load for an image stored in a page. `markBroken`: it didn't load after all. */
export function useImageUrl(url: string): ImageUrl & { markBroken: () => void } {
  const [resolved, setResolved] = useState<{ url: string; src: string | null } | null>(null);

  useEffect(() => {
    let current = true;
    void resolveImageUrl(url)
      .catch(() => null)
      .then((src) => {
        if (current) setResolved({ url, src });
      });
    return () => {
      current = false;
    };
  }, [url]);

  const markBroken = () => setResolved({ url, src: null });

  if (resolved?.url !== url) return { status: 'loading', src: null, markBroken };
  if (!resolved.src) return { status: 'unavailable', src: null, markBroken };
  return { status: 'ready', src: resolved.src, markBroken };
}
