const KILOBYTE = 1024;
const MEGABYTE = KILOBYTE * 1024;

/**
 * `2.4 MB`, or `2,4 MB` in Vietnamese. Rounds up, so a file just over a limit never reads as exactly the limit.
 */
export function formatFileSize(bytes: number, language?: string): string {
  const [divisor, unit] = bytes < MEGABYTE ? [KILOBYTE, 'kilobyte'] : [MEGABYTE, 'megabyte'];
  const digits = unit === 'megabyte' ? 10 : 1;
  return new Intl.NumberFormat(language, { style: 'unit', unit, maximumFractionDigits: 1 }).format(
    Math.ceil((bytes / divisor) * digits) / digits,
  );
}
