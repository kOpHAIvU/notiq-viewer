export const TITLE_MAX_LENGTH = 200;

/** Page titles are one line of at most 200 characters. */
export const toTitle = (text: string) => text.replace(/[\r\n]+/g, ' ').slice(0, TITLE_MAX_LENGTH);

/** Lower-case without diacritics, so "bieu do" finds "Biểu đồ". */
export const normalizeText = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase();
