function withScheme(url: string): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed;
  return `http://${trimmed}`;
}

// Read as `process.env.NEXT_PUBLIC_…` literally: Next.js inlines these at build time only when written out in full.
export const GRAPHQL_API = withScheme(process.env.NEXT_PUBLIC_GRAPHQL_URI ?? '');

export const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? '';
