const MAX_VISIBLE_ANCESTORS = 3;

/** Past 3 ancestors only the first and the last two stay visible; the rest go behind the ellipsis menu. */
export function collapseAncestors<T>(ancestors: T[]): { first: T[]; hidden: T[]; last: T[] } {
  if (ancestors.length <= MAX_VISIBLE_ANCESTORS) return { first: ancestors, hidden: [], last: [] };
  return { first: ancestors.slice(0, 1), hidden: ancestors.slice(1, -2), last: ancestors.slice(-2) };
}
