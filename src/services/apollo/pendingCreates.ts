const pending = new Map<string, Promise<unknown>>();

/** Remembers that a page exists only in this browser until `saved` settles. */
export function trackCreate(id: string, saved: Promise<unknown>) {
  const settled = saved.catch(() => undefined).finally(() => pending.delete(id));
  pending.set(id, settled);
}

/** Resolves once the server has every page a request refers to, so an early rename doesn't hit "page not found". */
export async function waitForCreates(variables: Record<string, unknown> = {}) {
  const input = (variables.input ?? {}) as Record<string, unknown>;
  for (const id of [variables.id, variables.parentId, input.parentId]) await pending.get(id as string);
}
