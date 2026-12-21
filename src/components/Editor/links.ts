const ALLOWED_LINK = /^(https:\/\/|mailto:)\S+$/i;

/** Only `https://` and `mailto:` go into a document, so a pasted `javascript:` link never does. */
export const isAllowedLink = (href: string) => ALLOWED_LINK.test(href);

/** What someone typed as a link, or null if it can't be one. `example.com` means `https://example.com`. */
export function toLink(input: string): string | null {
  const text = input.trim();
  if (isAllowedLink(text)) return text;
  if (/^[^\s@:/]+@[^\s@:/.]+(\.[^\s@:/.]+)+$/.test(text)) return `mailto:${text}`;
  return /^[\w-]+(\.[\w-]+)+([/?#:]\S*)?$/.test(text) ? `https://${text}` : null;
}

const BLOCK_HASH = '#block-';

export const getBlockHash = (blockId: string) => `${BLOCK_HASH}${blockId}`;

export const getBlockIdFromHash = (hash: string) =>
  hash.startsWith(BLOCK_HASH) ? decodeURIComponent(hash.slice(BLOCK_HASH.length)) : null;
