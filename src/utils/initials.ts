/** Up to two initials for an avatar: "Alice Nguyen" → "AN", "bob@example.com" → "B". */
export function getInitials(nameOrEmail?: string | null): string {
  const source = nameOrEmail?.trim();
  if (!source) return '?';

  const words = source.includes('@') ? [source] : source.split(/\s+/);
  return words
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('');
}
