export const TITLE_MAX_LENGTH = 200;

/** Page titles are one line of at most 200 characters. */
export const toTitle = (text: string) => text.replace(/[\r\n]+/g, ' ').slice(0, TITLE_MAX_LENGTH);

/** Lower-case without diacritics, so "bieu do" finds "Biểu đồ". */
export const normalizeText = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase();

/** Where `query` is in `text`, ignoring case and accents: [start, end], or null. */
export function findMatch(text: string, query: string): [number, number] | null {
  const needle = normalizeText(query.trim());
  if (!needle) return null;

  // Normalizing can change the length, so remember which original character each normalized one came from.
  let normalized = '';
  let offset = 0;
  const offsets: number[] = [];
  for (const char of text) {
    const plain = normalizeText(char);
    normalized += plain;
    offsets.push(...Array.from({ length: plain.length }, () => offset));
    offset += char.length;
  }
  offsets.push(text.length);

  const start = normalized.indexOf(needle);
  return start === -1 ? null : [offsets[start], offsets[start + needle.length]];
}
