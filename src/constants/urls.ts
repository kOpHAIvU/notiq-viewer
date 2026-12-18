function withScheme(url: string): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed;
  return `http://${trimmed}`;
}

const BE_URI = withScheme(import.meta.env.REACT_APP_BE_URI || '');
const GRAPHQL_URI = withScheme(import.meta.env.REACT_APP_GRAPHQL_URI || '');

export const GRAPHQL_API = GRAPHQL_URI;
export const API_BASE = BE_URI;
